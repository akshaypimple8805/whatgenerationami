import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GenCalcEngine from '../assets/js/gen-engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const enginePath = path.resolve(__dirname, '../assets/js/gen-engine.js');

function assertNoForbiddenDashes(value, context = 'output') {
  if (typeof value === 'string') {
    assert.ok(!value.includes('\u2014'), `Found em-dash in ${context}: ${value}`);
    assert.ok(!value.includes('\u2013'), `Found en-dash in ${context}: ${value}`);
    assert.ok(!value.includes('--'), `Found double hyphen in ${context}: ${value}`);
  } else if (Array.isArray(value)) {
    for (const item of value) assertNoForbiddenDashes(item, context);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) assertNoForbiddenDashes(v, context);
  }
}

test('UMD export works in browser window global as well as Node CJS and source is ASCII-safe', () => {
  const code = fs.readFileSync(enginePath, 'utf8');
  assertNoForbiddenDashes(code, 'gen-engine.js source');

  const sandbox = { globalThis: {} };
  sandbox.window = sandbox.globalThis;
  vm.runInNewContext(code, sandbox);

  assert.equal(typeof sandbox.globalThis.GenCalcEngine.lookupGeneration, 'function');
  assert.equal(typeof sandbox.globalThis.GenCalcEngine.scoreGenerationQuiz, 'function');
  assert.equal(typeof GenCalcEngine.lookupGeneration, 'function');
  assert.equal(typeof GenCalcEngine.inspectSingleBirthYear, 'function');
});

test('parseBirthYearInput supports 4-digit years, full dates, 2-digit heuristic, and 1901-2039 bounds', () => {
  const y1997 = GenCalcEngine.parseBirthYearInput('1997', 2026);
  assert.equal(y1997.ok, true);
  assert.equal(y1997.year, 1997);
  assert.equal(y1997.inputFormat, 'four-digit');
  assert.equal(y1997.wasTwoDigitExpanded, false);

  const iso = GenCalcEngine.parseBirthYearInput('1997-05-14', 2026);
  assert.equal(iso.ok, true);
  assert.equal(iso.year, 1997);
  assert.equal(iso.month, 5);
  assert.equal(iso.day, 14);
  assert.equal(iso.isoDate, '1997-05-14');

  const dmy = GenCalcEngine.parseBirthYearInput('23/08/1980', 2026);
  assert.equal(dmy.ok, true);
  assert.equal(dmy.year, 1980);
  assert.equal(dmy.isoDate, '1980-08-23');

  const mdy = GenCalcEngine.parseBirthYearInput('08/23/1980', 2026);
  assert.equal(mdy.ok, true);
  assert.equal(mdy.year, 1980);
  assert.equal(mdy.isoDate, '1980-08-23');

  const ambiguousSlash = GenCalcEngine.parseBirthYearInput('05/06/2012', 2026);
  assert.equal(ambiguousSlash.ok, true);
  assert.equal(ambiguousSlash.year, 2012);

  // Strict unambiguous 2-digit heuristic: 00..26 -> 20xx, 27..99 -> 19xx
  const td80 = GenCalcEngine.parseBirthYearInput(80, 2026);
  assert.equal(td80.ok, true);
  assert.equal(td80.year, 1980);
  assert.equal(td80.wasTwoDigitExpanded, true);
  assert.match(td80.heuristicRule, /00-26/);

  const td00 = GenCalcEngine.parseBirthYearInput('00', 2026);
  assert.equal(td00.ok, true);
  assert.equal(td00.year, 2000);
  assert.equal(td00.wasTwoDigitExpanded, true);

  const td26 = GenCalcEngine.parseBirthYearInput('26', 2026);
  assert.equal(td26.ok, true);
  assert.equal(td26.year, 2026);

  const td27 = GenCalcEngine.parseBirthYearInput('27', 2026);
  assert.equal(td27.ok, true);
  assert.equal(td27.year, 1927);

  const td99 = GenCalcEngine.parseBirthYearInput('99', 2026);
  assert.equal(td99.ok, true);
  assert.equal(td99.year, 1999);

  // Single-digit rejected as ambiguous
  assert.equal(GenCalcEngine.parseBirthYearInput(5, 2026).ok, false);
  assert.equal(GenCalcEngine.parseBirthYearInput('5', 2026).ok, false);

  // Bounds 1901..2039
  assert.equal(GenCalcEngine.parseBirthYearInput(1901, 2026).ok, true);
  assert.equal(GenCalcEngine.parseBirthYearInput(2039, 2026).ok, true);
  assert.equal(GenCalcEngine.parseBirthYearInput(2039, 2026).isUnborn, true);
  assert.equal(GenCalcEngine.parseBirthYearInput(1900, 2026).ok, false);
  assert.equal(GenCalcEngine.parseBirthYearInput(2040, 2026).ok, false);

  // Invalid calendar dates rejected
  assert.equal(GenCalcEngine.parseBirthYearInput('1997-02-29', 2026).ok, false);
  assert.equal(GenCalcEngine.parseBirthYearInput('31/02/2000', 2026).ok, false);
  assert.equal(GenCalcEngine.parseBirthYearInput('', 2026).ok, false);

  assertNoForbiddenDashes([y1997, iso, dmy, mdy, td80, td00, td26, td27, td99]);
});

test('detectCusp detects all 4 named micro-generations and exact Pew vs McCrindle boundary splits', () => {
  const jones1964 = GenCalcEngine.detectCusp(1964);
  assert.equal(jones1964.ok, true);
  assert.equal(jones1964.isCusp, true);
  assert.equal(jones1964.name, 'Generation Jones');
  assert.equal(jones1964.spanLabel, '1954-1965');
  assert.equal(jones1964.isBoundarySplit, false);

  const xennial1980 = GenCalcEngine.detectCusp(1980);
  assert.equal(xennial1980.isCusp, true);
  assert.equal(xennial1980.name, 'Xennial');
  assert.equal(xennial1980.spanLabel, '1977-1983');
  assert.equal(xennial1980.isBoundarySplit, true);
  assert.equal(xennial1980.pewCohortName, 'Generation X');
  assert.equal(xennial1980.mccrindleCohortName, 'Millennials');

  const zillennial1996 = GenCalcEngine.detectCusp(1996);
  assert.equal(zillennial1996.isCusp, true);
  assert.equal(zillennial1996.name, 'Zillennial');
  assert.equal(zillennial1996.spanLabel, '1993-1998');
  assert.equal(zillennial1996.isBoundarySplit, true);

  const zillennial1997 = GenCalcEngine.detectCusp(1997);
  assert.equal(zillennial1997.isCusp, true);
  assert.equal(zillennial1997.name, 'Zillennial');
  assert.equal(zillennial1997.isBoundarySplit, false);

  const zalpha2011 = GenCalcEngine.detectCusp(2011);
  assert.equal(zalpha2011.isCusp, true);
  assert.equal(zalpha2011.name, 'Zalpha');
  assert.equal(zalpha2011.spanLabel, '2010-2013');
  assert.equal(zalpha2011.isBoundarySplit, true);

  const zalpha2012 = GenCalcEngine.detectCusp(2012);
  assert.equal(zalpha2012.isCusp, true);
  assert.equal(zalpha2012.name, 'Zalpha');
  assert.equal(zalpha2012.isBoundarySplit, true);

  const zalpha2013 = GenCalcEngine.detectCusp(2013);
  assert.equal(zalpha2013.isCusp, true);
  assert.equal(zalpha2013.name, 'Zalpha');
  assert.equal(zalpha2013.isBoundarySplit, false);

  const core1972 = GenCalcEngine.detectCusp(1972);
  assert.equal(core1972.isCusp, false);
  assert.equal(core1972.isBoundarySplit, false);

  // Exhaustive check across 1901..2039 for exact split years
  const expectedSplits = new Set([1980, 1995, 1996, 2010, 2011, 2012]);
  for (let yr = 1901; yr <= 2039; yr += 1) {
    const c = GenCalcEngine.detectCusp(yr);
    assert.equal(c.ok, true, `Failed for ${yr}`);
    assert.equal(c.isBoundarySplit, expectedSplits.has(yr), `Unexpected split flag for ${yr}`);
    assertNoForbiddenDashes(c, `detectCusp(${yr})`);
  }
});

test('lookupGeneration handles edge cases across Pew, McCrindle, Census, and unborn Gen Beta', () => {
  // 1964: Baby Boomer + Generation Jones
  const y1964 = GenCalcEngine.lookupGeneration(1964, 'pew', 2026);
  assert.equal(y1964.ok, true);
  assert.equal(y1964.id, 'boomer');
  assert.equal(y1964.turningAge, 62);
  assert.equal(y1964.ageRangeLabel, '61 or 62 years old');
  assert.equal(y1964.yearInCohort, 19);
  assert.equal(y1964.cohortLength, 19);
  assert.equal(y1964.percentThrough, 100);
  assert.equal(y1964.cusp.name, 'Generation Jones');

  // 1980: Xennial + Pew/McCrindle split
  const y1980Pew = GenCalcEngine.lookupGeneration('1980-03-10', 'pew', 2026);
  assert.equal(y1980Pew.ok, true);
  assert.equal(y1980Pew.id, 'genx');
  assert.equal(y1980Pew.verdicts.pew.id, 'genx');
  assert.equal(y1980Pew.verdicts.mccrindle.id, 'millennial');
  assert.equal(y1980Pew.pewVsMccrindleMatch, false);
  assert.equal(y1980Pew.cusp.name, 'Xennial');
  assert.equal(y1980Pew.cusp.isBoundarySplit, true);
  assert.equal(y1980Pew.turningAge, 46);
  assert.equal(y1980Pew.ageRangeLabel, '45 or 46 years old');

  const y1980Mc = GenCalcEngine.lookupGeneration(1980, 'mccrindle', 2026);
  assert.equal(y1980Mc.id, 'millennial');
  assert.equal(y1980Mc.yearInCohort, 1);
  assert.equal(y1980Mc.cohortLength, 15);

  // 1996 & 1997: Zillennial + Census Homelanders
  const y1996 = GenCalcEngine.lookupGeneration(1996, 'pew', 2026);
  assert.equal(y1996.verdicts.pew.id, 'millennial');
  assert.equal(y1996.verdicts.mccrindle.id, 'genz');
  assert.equal(y1996.cusp.name, 'Zillennial');

  const y1997Census = GenCalcEngine.lookupGeneration(1997, 'census', 2026);
  assert.equal(y1997Census.id, 'genz');
  assert.equal(y1997Census.name, 'Homelanders / Gen Z');
  assert.equal(y1997Census.yearInCohort, 1);
  assert.equal(y1997Census.cusp.name, 'Zillennial');

  // 2011 & 2012: Zalpha + Pew/McCrindle split
  const y2011 = GenCalcEngine.lookupGeneration(2011, 'pew', 2026);
  assert.equal(y2011.verdicts.pew.id, 'genz');
  assert.equal(y2011.verdicts.mccrindle.id, 'genalpha');
  assert.equal(y2011.cusp.name, 'Zalpha');

  const y2012 = GenCalcEngine.lookupGeneration(2012, 'pew', 2026);
  assert.equal(y2012.verdicts.pew.id, 'genz');
  assert.equal(y2012.verdicts.mccrindle.id, 'genalpha');
  assert.equal(y2012.yearInCohort, 16);
  assert.equal(y2012.percentThrough, 100);

  // 2025 & 2026: Gen Beta born
  const y2025 = GenCalcEngine.lookupGeneration(2025, 'pew', 2026);
  assert.equal(y2025.id, 'genbeta');
  assert.equal(y2025.isUnborn, false);
  assert.equal(y2025.turningAge, 1);
  assert.equal(y2025.ageRangeLabel, '0 or 1 year old');

  const y2026 = GenCalcEngine.lookupGeneration(2026, 'pew', 2026);
  assert.equal(y2026.id, 'genbeta');
  assert.equal(y2026.isUnborn, false);
  assert.equal(y2026.turningAge, 0);

  // 2030: Unborn Gen Beta
  const y2030 = GenCalcEngine.lookupGeneration(2030, 'pew', 2026);
  assert.equal(y2030.ok, true);
  assert.equal(y2030.id, 'genbeta');
  assert.equal(y2030.isUnborn, true);
  assert.equal(y2030.turningAge, null);
  assert.equal(y2030.yearsUntilBirth, 4);
  assert.match(y2030.ageRangeLabel, /Not yet born in 2026/);
  assert.ok(y2030.unbornNote.includes('2030'));
  assert.ok(y2030.milestoneTag.length > 10);

  // Invalid framework
  assert.equal(GenCalcEngine.lookupGeneration(1990, 'unknown_fw', 2026).ok, false);

  assertNoForbiddenDashes([y1964, y1980Pew, y1980Mc, y1996, y1997Census, y2011, y2012, y2025, y2026, y2030]);
});

test('buildGenerationChartRows returns all 8 contiguous cohorts from 1901 to 2039 for every framework', () => {
  for (const fw of ['pew', 'mccrindle', 'census']) {
    const rows = GenCalcEngine.buildGenerationChartRows(fw, 2026);
    assert.equal(rows.length, 8);
    assert.equal(rows[0].startYear, 1901);
    assert.equal(rows[7].endYear, 2039);

    for (let i = 1; i < rows.length; i += 1) {
      assert.equal(rows[i].startYear, rows[i - 1].endYear + 1, `Gap in ${fw} at row ${i}`);
    }
    assertNoForbiddenDashes(rows, `chart rows (${fw})`);
  }

  const censusRows = GenCalcEngine.buildGenerationChartRows('census', 2026);
  assert.equal(censusRows[5].name, 'Homelanders / Gen Z');
  assert.equal(censusRows[6].name, 'Post-Z / Alpha');
  assert.equal(GenCalcEngine.buildGenerationChartRows('bad', 2026).length, 0);
});

test('compareFamilyGenerations handles mixed entries, skips invalid cleanly, and calculates gaps and pairings', () => {
  const family = GenCalcEngine.compareFamilyGenerations([
    { label: 'Child', year: 2018 },
    { label: 'Mom', year: '1988-04-12' },
    'Grandpa: 1948',
    'invalid-entry',
    { label: 'Out of range', year: 1850 }
  ], 'pew', 2026);

  assert.equal(family.ok, true);
  assert.equal(family.validCount, 3);
  assert.equal(family.skippedCount, 2);
  assert.equal(family.invalidEntries.length, 2);
  assert.equal(family.eldest.label, 'Grandpa');
  assert.equal(family.eldest.year, 1948);
  assert.equal(family.youngest.label, 'Child');
  assert.equal(family.youngest.year, 2018);
  assert.equal(family.maxAgeGapYears, 70);
  assert.equal(family.minAgeGapYears, 30);
  assert.equal(family.uniqueCohortCount, 3);
  assert.equal(family.crossGenCount, 3);
  assert.equal(family.isMultiGenerational, true);
  assert.match(family.pairingSummary, /Boomers, Millennials & Gen Alpha/);
  assert.match(family.pairingInsight, /3 generations represented/);

  const twoGen = GenCalcEngine.compareFamilyGenerations([
    { label: 'Parent', year: 1986 },
    { label: 'Kid', year: 2016 }
  ], 'pew', 2026);
  assert.equal(twoGen.uniqueCohortCount, 2);
  assert.equal(twoGen.maxAgeGapYears, 30);
  assert.match(twoGen.pairingSummary, /Millennials & Gen Alpha/);

  const sameGen = GenCalcEngine.compareFamilyGenerations(['1985', '1990'], 'pew', 2026);
  assert.equal(sameGen.uniqueCohortCount, 1);
  assert.equal(sameGen.isMultiGenerational, false);
  assert.match(sameGen.pairingInsight, /Same-generation group/);

  const allInvalid = GenCalcEngine.compareFamilyGenerations(['bad', 1800], 'pew', 2026);
  assert.equal(allInvalid.ok, false);
  assert.equal(allInvalid.skippedCount, 2);

  assertNoForbiddenDashes([family, twoGen, sameGen, allInvalid]);
});

test('scoreGenerationQuiz deterministically scores 10-question cultural rubric across all 5 cohorts', () => {
  const questions = GenCalcEngine.getQuizQuestions();
  assert.equal(questions.length, 10);

  const cohortIds = ['boomer', 'genx', 'millennial', 'genz', 'genalpha'];
  for (const id of cohortIds) {
    const allSame = Array(10).fill(id);
    const res = GenCalcEngine.scoreGenerationQuiz(allSame);
    assert.equal(res.ok, true);
    assert.equal(res.answeredCount, 10);
    assert.equal(res.isComplete, true);
    assert.equal(res.topCohort.id, id);
    assert.equal(res.ranked.length, 5);
    assert.ok(res.archetypeBadge.length > 5);
    assert.ok(res.explanation.length > 20);
    const pctSum = Object.values(res.percentages).reduce((a, b) => a + b, 0);
    assert.equal(pctSum, 100);
    assertNoForbiddenDashes(res, `quiz(${id})`);
  }

  // Object map with mixed indices/letters -> Xennial blend (5 genx + 5 millennial)
  const mixedObj = {
    q1: 'genx', q2: 'millennial', q3: 'b', q4: 'c', q5: 1,
    q6: 2, q7: 'genx', q8: 'millennial', q9: 'genx', q10: 'millennial'
  };
  const blended = GenCalcEngine.scoreGenerationQuiz(mixedObj);
  assert.equal(blended.ok, true);
  assert.equal(blended.isComplete, true);
  assert.equal(blended.cuspFlavor, 'Xennial crossover');
  assertNoForbiddenDashes(blended, 'quiz(blended)');

  assert.equal(GenCalcEngine.scoreGenerationQuiz([]).ok, false);
  assert.equal(GenCalcEngine.scoreGenerationQuiz({}).ok, false);
});

test('inspectSingleBirthYear and buildSingleYearTable deliver complete 1920-2026 lookup profiles', () => {
  const profile1980 = GenCalcEngine.inspectSingleBirthYear(1980, 2026);
  assert.equal(profile1980.ok, true);
  assert.equal(profile1980.inLookupTableRange, true);
  assert.equal(profile1980.turningAge, 46);
  assert.equal(profile1980.ageRangeLabel, '45 or 46 years old');
  assert.equal(profile1980.pew.id, 'genx');
  assert.equal(profile1980.mccrindle.id, 'millennial');
  assert.equal(profile1980.isBoundarySplit, true);
  assert.equal(profile1980.cusp.name, 'Xennial');
  assert.equal(profile1980.neighborDistances.yearsFromCohortStart, 15);
  assert.equal(profile1980.neighborDistances.yearsToCohortEnd, 0);
  assert.equal(profile1980.neighborDistances.yearsUntilNextCohortStart, 1);
  assert.equal(profile1980.neighborDistances.nearestBoundary.boundaryCohort, 'Millennials');

  const profile1920 = GenCalcEngine.inspectSingleBirthYear(1920, 2026);
  assert.equal(profile1920.ok, true);
  assert.equal(profile1920.pew.id, 'greatest');
  assert.equal(profile1920.neighborDistances.previousCohort, null);
  assert.equal(profile1920.neighborDistances.yearsUntilNextCohortStart, 8);

  const table = GenCalcEngine.buildSingleYearTable(1920, 2026, 2026);
  assert.equal(table.length, 107);
  assert.equal(table[0].year, 2026);
  assert.equal(table[table.length - 1].year, 1920);

  assertNoForbiddenDashes([
    profile1980,
    profile1920,
    table,
    GenCalcEngine.getQuizQuestions(),
    GenCalcEngine.getFrameworks(),
    GenCalcEngine.FUTURE_COHORT
  ]);
});
