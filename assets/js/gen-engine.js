(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GenCalcEngine = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN_BIRTH_YEAR = 1901;
  var MAX_BIRTH_YEAR = 2039;
  var TWO_DIGIT_PIVOT = 26;

  var FRAMEWORK_META = {
    pew: {
      id: 'pew',
      label: 'Pew Research',
      shortLabel: 'Pew',
      description: 'Pew Research Center standard cohorts (1901-2012) paired with 2013-2024 Gen Alpha and 2025-2039 Gen Beta conventions.'
    },
    mccrindle: {
      id: 'mccrindle',
      label: 'McCrindle Research',
      shortLabel: 'McCrindle',
      description: 'McCrindle symmetrical 15-year cohorts from Gen X (1965-1979) through Gen Alpha (2010-2024) and Gen Beta (2025-2039).'
    },
    census: {
      id: 'census',
      label: 'US Census / Historical',
      shortLabel: 'US Census',
      description: 'US Census Baby Boom baseline (1946-1964) with Homelanders / Gen Z (1997-2012) and Post-Z / Alpha (2013-2024).'
    }
  };

  var COHORT_BASE = {
    greatest: {
      id: 'greatest',
      name: 'Greatest Generation',
      shortName: 'Greatest',
      altName: 'G.I. Generation',
      description: 'Shaped by the Great Depression and World War II, known for civic duty and resilience.',
      traits: ['Civic Duty', 'Frugality', 'Institution Builders']
    },
    silent: {
      id: 'silent',
      name: 'Silent Generation',
      shortName: 'Silent',
      altName: 'Traditionalists',
      description: 'Grew up during the post-war boom and early Cold War, valued steady careers and pragmatism.',
      traits: ['Pragmatism', 'Loyalty', 'Measured Caution']
    },
    boomer: {
      id: 'boomer',
      name: 'Baby Boomers',
      shortName: 'Boomers',
      altName: 'Post-War Boomers',
      description: 'Born during the post-WWII birth spike, came of age through television, rock, and economic expansion.',
      traits: ['Optimism', 'Career Focus', 'Suburban Growth']
    },
    genx: {
      id: 'genx',
      name: 'Generation X',
      shortName: 'Gen X',
      altName: 'Latchkey Generation',
      description: 'Raised between analog childhoods and the first personal computers, known for independence and skepticism.',
      traits: ['Self-Reliance', 'Resourcefulness', 'Dry Humor']
    },
    millennial: {
      id: 'millennial',
      name: 'Millennials',
      shortName: 'Millennials',
      altName: 'Gen Y',
      description: 'Bridged dial-up internet and social media, balancing higher education with economic pivots.',
      traits: ['Digital Bridge', 'Collaboration', 'Purpose-Driven']
    },
    genz: {
      id: 'genz',
      name: 'Generation Z',
      shortName: 'Gen Z',
      altName: 'Zoomers',
      description: 'First smartphone-native generation, shaped by mobile video, remote learning, and fast cultural shifts.',
      traits: ['Mobile-Native', 'Visual Fluency', 'Pragmatic Creativity']
    },
    genalpha: {
      id: 'genalpha',
      name: 'Generation Alpha',
      shortName: 'Gen Alpha',
      altName: 'Screen-Native Alpha',
      description: 'Born into tablets, voice assistants, and streaming ecosystems from early childhood.',
      traits: ['Touchscreen Fluency', 'Interactive Learning', 'Globalized Media']
    },
    genbeta: {
      id: 'genbeta',
      name: 'Generation Beta',
      shortName: 'Gen Beta',
      altName: 'AI-Era Beta',
      description: 'Emerging 2025-2039 cohort growing up with ambient AI, robotics, and sustainable energy transitions.',
      traits: ['AI-Native', 'Automated Worlds', 'Climate Adaptation']
    }
  };

  var FRAMEWORK_RANGES = {
    pew: [
      { id: 'greatest', startYear: 1901, endYear: 1927 },
      { id: 'silent', startYear: 1928, endYear: 1945 },
      { id: 'boomer', startYear: 1946, endYear: 1964 },
      { id: 'genx', startYear: 1965, endYear: 1980 },
      { id: 'millennial', startYear: 1981, endYear: 1996, altName: 'Millennials / Gen Y' },
      { id: 'genz', startYear: 1997, endYear: 2012 },
      { id: 'genalpha', startYear: 2013, endYear: 2024 },
      { id: 'genbeta', startYear: 2025, endYear: 2039 }
    ],
    mccrindle: [
      { id: 'greatest', startYear: 1901, endYear: 1927 },
      { id: 'silent', startYear: 1928, endYear: 1945 },
      { id: 'boomer', startYear: 1946, endYear: 1964 },
      { id: 'genx', startYear: 1965, endYear: 1979 },
      { id: 'millennial', startYear: 1980, endYear: 1994 },
      { id: 'genz', startYear: 1995, endYear: 2009 },
      { id: 'genalpha', startYear: 2010, endYear: 2024 },
      { id: 'genbeta', startYear: 2025, endYear: 2039 }
    ],
    census: [
      { id: 'greatest', startYear: 1901, endYear: 1927, altName: 'Historical Pre-Boomer' },
      { id: 'silent', startYear: 1928, endYear: 1945, altName: 'Historical Pre-Boomer' },
      { id: 'boomer', startYear: 1946, endYear: 1964 },
      { id: 'genx', startYear: 1965, endYear: 1980 },
      { id: 'millennial', startYear: 1981, endYear: 1996 },
      { id: 'genz', startYear: 1997, endYear: 2012, name: 'Homelanders / Gen Z', shortName: 'Homelanders', altName: 'Gen Z' },
      { id: 'genalpha', startYear: 2013, endYear: 2024, name: 'Post-Z / Alpha', shortName: 'Post-Z / Alpha', altName: 'Gen Alpha' },
      { id: 'genbeta', startYear: 2025, endYear: 2039, name: 'Gen Beta', shortName: 'Gen Beta', altName: 'Post-Alpha' }
    ]
  };

  var FUTURE_COHORT = {
    id: 'future',
    name: 'Future Generation',
    shortName: 'Future (2040+)',
    altName: 'Post-Beta',
    startYear: 2040,
    endYear: null,
    spanLabel: '2040+',
    description: 'Projected births in 2040 and beyond following Generation Beta.'
  };

  var CUSP_DEFINITIONS = [
    {
      id: 'jones',
      name: 'Generation Jones',
      shortName: 'Gen Jones',
      startYear: 1954,
      endYear: 1965,
      betweenCohorts: ['Baby Boomers', 'Generation X'],
      summary: 'Late Boomer and early Gen X micro-generation that missed peak 1960s idealism and faced 1970s stagflation.'
    },
    {
      id: 'xennial',
      name: 'Xennial',
      shortName: 'Xennial',
      startYear: 1977,
      endYear: 1983,
      betweenCohorts: ['Generation X', 'Millennials'],
      summary: 'Analog childhood meets young-adult internet: raised on VHS tapes and landlines before adopting college email.'
    },
    {
      id: 'zillennial',
      name: 'Zillennial',
      shortName: 'Zillennial',
      startYear: 1993,
      endYear: 1998,
      betweenCohorts: ['Millennials', 'Generation Z'],
      summary: 'Remembers flip phones, early YouTube, and pre-smartphone childhoods while adopting social platforms early.'
    },
    {
      id: 'zalpha',
      name: 'Zalpha',
      shortName: 'Zalpha',
      startYear: 2010,
      endYear: 2013,
      betweenCohorts: ['Generation Z', 'Generation Alpha'],
      summary: 'Raised with iPads and streaming from early childhood while sharing late-Gen Z teen culture.'
    }
  ];

  var QUIZ_COHORT_ORDER = ['boomer', 'genx', 'millennial', 'genz', 'genalpha'];

  var QUIZ_COHORT_META = {
    boomer: {
      id: 'boomer',
      name: 'Baby Boomers',
      shortName: 'Boomers',
      typicalYears: '1946-1964',
      badge: 'Vinyl & Broadcast Pioneer',
      summary: 'You gravitate toward tangible media, structured communication, and in-person community milestones.'
    },
    genx: {
      id: 'genx',
      name: 'Generation X',
      shortName: 'Gen X',
      typicalYears: '1965-1980',
      badge: 'Independent Analog-Digital Strategist',
      summary: 'You blend self-reliant pragmatism with comfort across both offline classics and modern tools.'
    },
    millennial: {
      id: 'millennial',
      name: 'Millennials',
      shortName: 'Millennials',
      typicalYears: '1981-1996',
      badge: 'Web-Bridge Collaborator',
      summary: 'You pair early-internet nostalgia with collaborative digital fluency and purposeful habits.'
    },
    genz: {
      id: 'genz',
      name: 'Generation Z',
      shortName: 'Gen Z',
      typicalYears: '1997-2012',
      badge: 'Mobile-First Visual Creator',
      summary: 'You move effortlessly through fast-paced mobile culture, visual storytelling, and practical digital shortcuts.'
    },
    genalpha: {
      id: 'genalpha',
      name: 'Generation Alpha',
      shortName: 'Gen Alpha',
      typicalYears: '2013-2024',
      badge: 'Touch-and-AI Native Explorer',
      summary: 'You favor instant interactive feedback, voice/AI assistance, and seamless cross-screen play.'
    }
  };

  var QUIZ_QUESTIONS = [
    {
      id: 'q1',
      prompt: 'Which childhood music format feels closest to your earliest memories?',
      options: {
        boomer: 'Vinyl LPs and AM radio countdowns',
        genx: 'Mixtapes recorded off FM radio on cassettes',
        millennial: 'Burned CDs, Winamp, and early iPods',
        genz: 'YouTube playlists and Spotify recommendations',
        genalpha: 'Smart speaker voice requests and gaming soundtracks'
      }
    },
    {
      id: 'q2',
      prompt: 'How do you prefer to reach someone for a quick non-urgent question?',
      options: {
        boomer: 'A direct phone call or in-person chat',
        genx: 'A brief email or concise phone call',
        millennial: 'A text message with clear context and a reaction emoji',
        genz: 'A quick DM, voice note, or meme reply',
        genalpha: 'In-app party chat or audio ping while multitasking'
      }
    },
    {
      id: 'q3',
      prompt: 'What kind of screen setup felt normal when you first used the internet or computing?',
      options: {
        boomer: 'Typewriters first, desktop PCs at work later',
        genx: 'Command prompts, floppy disks, or early family PCs',
        millennial: 'Dial-up modem tones and a shared family desktop',
        genz: 'Always-on Wi-Fi, laptops, and an early smartphone',
        genalpha: 'Tablets and touchscreens before learning to type'
      }
    },
    {
      id: 'q4',
      prompt: 'Where do you usually check breaking news or learn a new skill?',
      options: {
        boomer: 'Morning newspapers, print magazines, or evening TV news',
        genx: 'Long-form articles, radio, and trusted news portals',
        millennial: 'Podcasts, newsletters, and Reddit or YouTube deep dives',
        genz: 'Short-form video explainers and creator threads',
        genalpha: 'Interactive clips, AI summaries, and visual tutorials'
      }
    },
    {
      id: 'q5',
      prompt: 'Which after-school or weekend hangout matches your style best?',
      options: {
        boomer: 'Neighborhood block hangs until the porch lights came on',
        genx: 'Riding bikes unattended, arcades, or mall food courts',
        millennial: 'LAN parties, AIM chats, and renting Friday-night DVDs',
        genz: 'Discord servers, coffee runs, and sharing TikTok edits',
        genalpha: 'Co-op sandbox worlds like Roblox or Minecraft with friends'
      }
    },
    {
      id: 'q6',
      prompt: 'How do you save and organize photos or memories?',
      options: {
        boomer: 'Printed photo albums and framed prints',
        genx: 'Shoeboxes of 35mm prints plus desktop folders',
        millennial: 'Cloud albums, Instagram grids, and curated throwback folders',
        genz: 'Unfiltered camera-roll dumps and private close-friends stories',
        genalpha: 'Auto-synced live clips, filters, and AR stickers'
      }
    },
    {
      id: 'q7',
      prompt: 'When a household gadget stops working, what is your first move?',
      options: {
        boomer: 'Check the paper manual or call a local repair shop',
        genx: 'Troubleshoot it myself with tools and patience',
        millennial: 'Search a specific forum thread or YouTube repair video',
        genz: 'Look up a 45-second visual fix or ask a group chat',
        genalpha: 'Ask an AI assistant or tap the built-in reset prompt'
      }
    },
    {
      id: 'q8',
      prompt: 'Which punctuation or tone feels most natural in casual messages?',
      options: {
        boomer: 'Full sentences with standard periods and sign-offs',
        genx: 'Short direct lines without extra fluff',
        millennial: 'Exclamation marks and smiley emojis to sound friendly',
        genz: 'Lowercase phrasing and dry irony with zero periods',
        genalpha: 'Expressive stickers, reactions, and rapid shorthand'
      }
    },
    {
      id: 'q9',
      prompt: 'How do you prefer to watch a brand-new series or movie?',
      options: {
        boomer: 'Weekly broadcast schedule or cinema matinees',
        genx: 'On-demand rental or bingeing one good series at night',
        millennial: 'Full-season streaming marathons on a laptop or TV',
        genz: 'Watching at 1.5x speed or alongside second-screen commentary',
        genalpha: 'Short episodic clips, creator streams, and interactive premieres'
      }
    },
    {
      id: 'q10',
      prompt: 'Which workplace or learning rhythm sounds most appealing?',
      options: {
        boomer: 'Clear hierarchy, steady tenure, and face-to-face meetings',
        genx: 'Leave me clear goals and autonomy to deliver them',
        millennial: 'Flexible hybrid collaboration with growth feedback',
        genz: 'Async tools, transparent boundaries, and multi-hyphenate projects',
        genalpha: 'AI-assisted creative labs and instant visual prototyping'
      }
    }
  ];

  var MONTH_MAP = {
    jan: 1, january: 1,
    feb: 2, february: 2,
    mar: 3, march: 3,
    apr: 4, april: 4,
    may: 5,
    jun: 6, june: 6,
    jul: 7, july: 7,
    aug: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    oct: 10, october: 10,
    nov: 11, november: 11,
    dec: 12, december: 12
  };

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function pad4(n) {
    var s = String(n);
    while (s.length < 4) {
      s = '0' + s;
    }
    return s;
  }

  function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }

  function daysInMonth(year, month) {
    var lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return lengths[month - 1];
  }

  function isValidCalendarDate(year, month, day) {
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
      return false;
    }
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > daysInMonth(year, month)) return false;
    return true;
  }

  function formatIso(year, month, day) {
    return pad4(year) + '-' + pad2(month) + '-' + pad2(day);
  }

  function normalizeNowYear(nowYear) {
    if (nowYear === undefined || nowYear === null || nowYear === '') {
      return new Date().getFullYear();
    }
    var n = Number(nowYear);
    if (!Number.isInteger(n) || n < 1900 || n > 2150) {
      return new Date().getFullYear();
    }
    return n;
  }

  function normalizeFramework(framework) {
    if (framework === undefined || framework === null || framework === '') {
      return { ok: true, id: 'pew' };
    }
    var raw = String(framework).trim().toLowerCase();
    if (raw === 'pew' || raw === 'pew-research' || raw === 'pew_research') {
      return { ok: true, id: 'pew' };
    }
    if (raw === 'mccrindle' || raw === 'mc-crindle') {
      return { ok: true, id: 'mccrindle' };
    }
    if (raw === 'census' || raw === 'us-census' || raw === 'us_census' || raw === 'historical') {
      return { ok: true, id: 'census' };
    }
    return {
      ok: false,
      error: 'Unsupported framework "' + String(framework) + '". Choose pew, mccrindle, or census.'
    };
  }

  function buildCohortEntry(frameworkId, rangeSpec) {
    var base = COHORT_BASE[rangeSpec.id];
    var name = rangeSpec.name || base.name;
    var shortName = rangeSpec.shortName || base.shortName;
    var altName = rangeSpec.altName || base.altName;
    var spanLabel = rangeSpec.startYear + '-' + rangeSpec.endYear;
    var length = rangeSpec.endYear - rangeSpec.startYear + 1;
    return {
      framework: frameworkId,
      frameworkLabel: FRAMEWORK_META[frameworkId].label,
      id: rangeSpec.id,
      name: name,
      shortName: shortName,
      altName: altName,
      startYear: rangeSpec.startYear,
      endYear: rangeSpec.endYear,
      spanLabel: spanLabel,
      cohortLength: length,
      description: base.description,
      traits: base.traits.slice()
    };
  }

  function getCohortForYear(year, frameworkId) {
    var list = FRAMEWORK_RANGES[frameworkId];
    for (var i = 0; i < list.length; i += 1) {
      if (year >= list[i].startYear && year <= list[i].endYear) {
        return buildCohortEntry(frameworkId, list[i]);
      }
    }
    return null;
  }

  function formatYearCount(n) {
    return n === 1 ? '1 year' : n + ' years';
  }

  function formatAgeSpan(cohort, nowYear) {
    var minAge = nowYear - cohort.endYear;
    var maxAge = nowYear - cohort.startYear;
    if (maxAge < 0) {
      return {
        minAge: minAge,
        maxAge: maxAge,
        status: 'upcoming',
        label: 'Not yet born in ' + nowYear + ' (begins ' + cohort.startYear + ')'
      };
    }
    if (minAge < 0) {
      var maxText = maxAge === 0 ? 'Under 1 year old' : ('Up to ' + formatYearCount(maxAge) + ' old');
      var upcomingStart = nowYear + 1;
      var upcomingText = upcomingStart <= cohort.endYear
        ? ('; ' + upcomingStart + '-' + cohort.endYear + ' upcoming')
        : '';
      return {
        minAge: minAge,
        maxAge: maxAge,
        status: 'active',
        label: maxText + ' (' + cohort.startYear + '-' + nowYear + ' births' + upcomingText + ')'
      };
    }
    if (minAge === maxAge) {
      return {
        minAge: minAge,
        maxAge: maxAge,
        status: 'born',
        label: formatYearCount(minAge) + ' old'
      };
    }
    return {
      minAge: minAge,
      maxAge: maxAge,
      status: 'born',
      label: minAge + ' to ' + maxAge + ' years old'
    };
  }

  function formatLiveAge(year, nowYear) {
    var delta = nowYear - year;
    if (delta < 0) {
      var until = year - nowYear;
      return {
        isUnborn: true,
        turningAge: null,
        youngerAge: null,
        olderAge: null,
        yearsUntilBirth: until,
        ageRangeLabel: 'Not yet born in ' + nowYear + ' (expected in ' + formatYearCount(until) + ', ' + year + ')',
        unbornNote: 'Upcoming ' + year + ' birth year (' + formatYearCount(until) + ' after ' + nowYear + ').'
      };
    }
    if (delta === 0) {
      return {
        isUnborn: false,
        turningAge: 0,
        youngerAge: 0,
        olderAge: 0,
        yearsUntilBirth: 0,
        ageRangeLabel: '0 years old (born in ' + year + ')',
        unbornNote: null
      };
    }
    if (delta === 1) {
      return {
        isUnborn: false,
        turningAge: 1,
        youngerAge: 0,
        olderAge: 1,
        yearsUntilBirth: 0,
        ageRangeLabel: '0 or 1 year old',
        unbornNote: null
      };
    }
    return {
      isUnborn: false,
      turningAge: delta,
      youngerAge: delta - 1,
      olderAge: delta,
      yearsUntilBirth: 0,
      ageRangeLabel: (delta - 1) + ' or ' + delta + ' years old',
      unbornNote: null
    };
  }

  function expandTwoDigitYear(twoDigit) {
    if (twoDigit >= 0 && twoDigit <= TWO_DIGIT_PIVOT) {
      return 2000 + twoDigit;
    }
    return 1900 + twoDigit;
  }

  function validateBirthYearRange(year, meta, nowYear) {
    if (!Number.isInteger(year)) {
      return { ok: false, code: 'INVALID_YEAR', error: 'Birth year must be a whole number.' };
    }
    if (year < MIN_BIRTH_YEAR || year > MAX_BIRTH_YEAR) {
      return {
        ok: false,
        code: 'OUT_OF_RANGE',
        year: year,
        error: 'Birth year ' + year + ' is outside the supported ' + MIN_BIRTH_YEAR + '-' + MAX_BIRTH_YEAR + ' range.'
      };
    }
    return {
      ok: true,
      year: year,
      inputFormat: meta.inputFormat,
      wasTwoDigitExpanded: Boolean(meta.wasTwoDigitExpanded),
      heuristicRule: meta.wasTwoDigitExpanded ? '00-26 -> 2000-2026, 27-99 -> 1927-1999' : null,
      heuristicNote: meta.heuristicNote || null,
      month: meta.month || null,
      day: meta.day || null,
      isoDate: meta.isoDate || null,
      isUnborn: year > nowYear,
      nowYear: nowYear
    };
  }

  function parseBirthYearInput(input, nowYear) {
    var currentYear = normalizeNowYear(nowYear);

    if (input === null || input === undefined) {
      return { ok: false, code: 'EMPTY', error: 'Please enter a birth year or birth date.' };
    }

    if (typeof input === 'number') {
      if (!Number.isFinite(input) || !Number.isInteger(input)) {
        return { ok: false, code: 'INVALID_NUMBER', error: 'Enter a valid whole birth year (1901-2039).' };
      }
      if (input >= 10 && input <= 99) {
        var expandedNum = expandTwoDigitYear(input);
        return validateBirthYearRange(expandedNum, {
          inputFormat: 'two-digit',
          wasTwoDigitExpanded: true,
          heuristicNote: 'Expanded 2-digit year ' + input + ' to ' + expandedNum + ' (00-26 -> 20xx, 27-99 -> 19xx).'
        }, currentYear);
      }
      if (input >= 0 && input < 10) {
        return {
          ok: false,
          code: 'AMBIGUOUS_SHORT_YEAR',
          error: 'Single-digit year "' + input + '" is ambiguous. Enter a 4-digit year (e.g. 2005) or 2-digit shorthand (e.g. 05).'
        };
      }
      return validateBirthYearRange(input, {
        inputFormat: 'four-digit',
        wasTwoDigitExpanded: false
      }, currentYear);
    }

    var raw = String(input).trim();
    if (!raw) {
      return { ok: false, code: 'EMPTY', error: 'Please enter a birth year or birth date.' };
    }

    // 4-digit year: e.g. "1997"
    if (/^\d{4}$/.test(raw)) {
      return validateBirthYearRange(Number(raw), {
        inputFormat: 'four-digit',
        wasTwoDigitExpanded: false
      }, currentYear);
    }

    // Strictly unambiguous 2-digit shorthand: "00".."99"
    if (/^\d{2}$/.test(raw)) {
      var two = Number(raw);
      var expanded = expandTwoDigitYear(two);
      return validateBirthYearRange(expanded, {
        inputFormat: 'two-digit',
        wasTwoDigitExpanded: true,
        heuristicNote: 'Expanded 2-digit year "' + raw + '" to ' + expanded + ' (00-26 -> 20xx, 27-99 -> 19xx).'
      }, currentYear);
    }

    // ISO full date: YYYY-MM-DD or YYYY/MM/DD
    var isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(raw);
    if (isoMatch) {
      var iy = Number(isoMatch[1]);
      var im = Number(isoMatch[2]);
      var id = Number(isoMatch[3]);
      if (!isValidCalendarDate(iy, im, id)) {
        return { ok: false, code: 'INVALID_DATE', error: 'Invalid calendar date "' + raw + '".' };
      }
      return validateBirthYearRange(iy, {
        inputFormat: 'iso-date',
        wasTwoDigitExpanded: false,
        month: im,
        day: id,
        isoDate: formatIso(iy, im, id)
      }, currentYear);
    }

    // DD/MM/YYYY, MM/DD/YYYY, DD-MM-YYYY, or MM-DD-YYYY
    var dmyMdyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
    if (dmyMdyMatch) {
      var p1 = Number(dmyMdyMatch[1]);
      var p2 = Number(dmyMdyMatch[2]);
      var dy = Number(dmyMdyMatch[3]);
      var validDmy = isValidCalendarDate(dy, p2, p1);
      var validMdy = isValidCalendarDate(dy, p1, p2);
      if (!validDmy && !validMdy) {
        return { ok: false, code: 'INVALID_DATE', error: 'Invalid calendar date "' + raw + '".' };
      }
      var formatName = 'slash-date';
      var resolvedMonth = null;
      var resolvedDay = null;
      var resolvedIso = null;
      if (validDmy && !validMdy) {
        formatName = 'dmy-date';
        resolvedMonth = p2;
        resolvedDay = p1;
        resolvedIso = formatIso(dy, p2, p1);
      } else if (validMdy && !validDmy) {
        formatName = 'mdy-date';
        resolvedMonth = p1;
        resolvedDay = p2;
        resolvedIso = formatIso(dy, p1, p2);
      } else if (p1 === p2) {
        formatName = 'slash-date';
        resolvedMonth = p1;
        resolvedDay = p2;
        resolvedIso = formatIso(dy, p1, p2);
      }
      return validateBirthYearRange(dy, {
        inputFormat: formatName,
        wasTwoDigitExpanded: false,
        month: resolvedMonth,
        day: resolvedDay,
        isoDate: resolvedIso
      }, currentYear);
    }

    // Named month formats: "15 Aug 1995" or "Aug 15, 1995"
    var dMonY = /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s+(\d{4})$/.exec(raw);
    if (dMonY) {
      var monNumA = MONTH_MAP[dMonY[2].toLowerCase()];
      var dayA = Number(dMonY[1]);
      var yearA = Number(dMonY[3]);
      if (!monNumA || !isValidCalendarDate(yearA, monNumA, dayA)) {
        return { ok: false, code: 'INVALID_DATE', error: 'Invalid calendar date "' + raw + '".' };
      }
      return validateBirthYearRange(yearA, {
        inputFormat: 'named-date',
        wasTwoDigitExpanded: false,
        month: monNumA,
        day: dayA,
        isoDate: formatIso(yearA, monNumA, dayA)
      }, currentYear);
    }

    var monDY = /^([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/.exec(raw);
    if (monDY) {
      var monNumB = MONTH_MAP[monDY[1].toLowerCase()];
      var dayB = Number(monDY[2]);
      var yearB = Number(monDY[3]);
      if (!monNumB || !isValidCalendarDate(yearB, monNumB, dayB)) {
        return { ok: false, code: 'INVALID_DATE', error: 'Invalid calendar date "' + raw + '".' };
      }
      return validateBirthYearRange(yearB, {
        inputFormat: 'named-date',
        wasTwoDigitExpanded: false,
        month: monNumB,
        day: dayB,
        isoDate: formatIso(yearB, monNumB, dayB)
      }, currentYear);
    }

    return {
      ok: false,
      code: 'INVALID_FORMAT',
      error: 'Could not parse "' + raw + '". Enter a 4-digit year (1901-2039), full date (YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY), or 2-digit shorthand.'
    };
  }

  function detectCusp(yearInput) {
    var parsed = parseBirthYearInput(yearInput);
    if (!parsed.ok) {
      return {
        ok: false,
        error: parsed.error,
        isCusp: false,
        isBoundarySplit: false
      };
    }

    var year = parsed.year;
    var pewCohort = getCohortForYear(year, 'pew');
    var mccrindleCohort = getCohortForYear(year, 'mccrindle');
    var isBoundarySplit = pewCohort.id !== mccrindleCohort.id;

    var matched = null;
    for (var i = 0; i < CUSP_DEFINITIONS.length; i += 1) {
      if (year >= CUSP_DEFINITIONS[i].startYear && year <= CUSP_DEFINITIONS[i].endYear) {
        matched = CUSP_DEFINITIONS[i];
        break;
      }
    }

    var splitNote = isBoundarySplit
      ? ('Pew places ' + year + ' in ' + pewCohort.name + ' (' + pewCohort.spanLabel + '), while McCrindle places ' + year + ' in ' + mccrindleCohort.name + ' (' + mccrindleCohort.spanLabel + ').')
      : ('Pew and McCrindle agree on ' + year + ' (' + pewCohort.name + ').');

    if (matched) {
      var spanLabel = matched.startYear + '-' + matched.endYear;
      return {
        ok: true,
        year: year,
        isCusp: true,
        isBoundarySplit: isBoundarySplit,
        id: matched.id,
        name: matched.name,
        shortName: matched.shortName,
        startYear: matched.startYear,
        endYear: matched.endYear,
        spanLabel: spanLabel,
        label: matched.name + ' (' + spanLabel + ')',
        betweenCohorts: matched.betweenCohorts.slice(),
        pewCohortId: pewCohort.id,
        pewCohortName: pewCohort.name,
        mccrindleCohortId: mccrindleCohort.id,
        mccrindleCohortName: mccrindleCohort.name,
        summary: matched.summary,
        splitNote: splitNote,
        reason: matched.summary + ' ' + splitNote
      };
    }

    return {
      ok: true,
      year: year,
      isCusp: false,
      isBoundarySplit: isBoundarySplit,
      id: null,
      name: null,
      shortName: null,
      startYear: null,
      endYear: null,
      spanLabel: null,
      label: 'Core Cohort (Non-Cusp)',
      betweenCohorts: [],
      pewCohortId: pewCohort.id,
      pewCohortName: pewCohort.name,
      mccrindleCohortId: mccrindleCohort.id,
      mccrindleCohortName: mccrindleCohort.name,
      summary: 'Solidly inside ' + pewCohort.name + ' without a micro-generation overlap.',
      splitNote: splitNote,
      reason: 'Born inside the core of ' + pewCohort.name + '. ' + splitNote
    };
  }

  function getCulturalMarkers(year, cohortId) {
    var childhoodDecadeNum = Math.floor((year + 7) / 10) * 10;
    var teenDecadeNum = Math.floor((year + 15) / 10) * 10;
    var childhoodDecade = childhoodDecadeNum + 's';
    var teenDecade = teenDecadeNum + 's';
    var comingOfAgeYear = year + 18;
    var milestoneTag;
    var techEra;

    if (year <= 1927) {
      techEra = 'Radio & Print Era';
      milestoneTag = childhoodDecade + ' Childhood / ' + teenDecade + ' Coming of Age (Radio, Print & Victory Gardens)';
    } else if (year <= 1945) {
      techEra = 'Radio & Early Television';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Radio Broadcasts, Vinyl 45s & Post-War Towns)';
    } else if (year <= 1953) {
      techEra = 'Broadcast TV & Vinyl LPs';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Network TV, Vinyl Records & Drive-Ins)';
    } else if (year <= 1964) {
      techEra = 'Color TV & Stereo Hi-Fi';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Color TV, Cassette Decks & Classic Rock)';
    } else if (year <= 1976) {
      techEra = 'Cable TV, Arcade & 8-Bit PCs';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (MTV, Walkmans, VHS & Early Arcade Consoles)';
    } else if (year <= 1983) {
      techEra = 'Analog Childhood, Dial-Up Teen';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Analog Toys, Dial-Up Modems & Mixtape-to-CD Shift)';
    } else if (year <= 1992) {
      techEra = 'Home PCs, AIM & Early Social Web';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Saturday Cartoons, Dial-Up Web & Early YouTube)';
    } else if (year <= 1998) {
      techEra = 'Flip Phones to First Smartphones';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Pre-Smartphone Playgrounds, Flip Phones & Streaming)';
    } else if (year <= 2009) {
      techEra = 'Mobile Apps & High-Speed Streaming';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Always-On Wi-Fi, Smartphones & Creator Video)';
    } else if (year <= 2013) {
      techEra = 'Touchscreens & Short-Form Video';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Early iPads, Streaming & Short-Form Video)';
    } else if (year <= 2024) {
      techEra = 'Tablets, Voice Assistants & Cloud Play';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (Touchscreen Native, Voice AI & Sandbox Worlds)';
    } else {
      techEra = 'Ambient AI & Smart Environments';
      milestoneTag = childhoodDecade + ' Kid / ' + teenDecade + ' Teen (AI-Native Childhood & Connected Smart Systems)';
    }

    return {
      cohortId: cohortId,
      childhoodDecade: childhoodDecade,
      teenDecade: teenDecade,
      comingOfAgeYear: comingOfAgeYear,
      techEra: techEra,
      milestoneTag: milestoneTag
    };
  }

  function computeCohortProgress(year, cohort) {
    var yearInCohort = year - cohort.startYear + 1;
    var cohortLength = cohort.cohortLength;
    var percentThrough = Math.round((yearInCohort / cohortLength) * 100);
    if (percentThrough < 0) percentThrough = 0;
    if (percentThrough > 100) percentThrough = 100;

    var phase;
    if (percentThrough <= 34) {
      phase = 'Early';
    } else if (percentThrough <= 67) {
      phase = 'Core';
    } else {
      phase = 'Late';
    }

    return {
      yearInCohort: yearInCohort,
      cohortLength: cohortLength,
      percentThrough: percentThrough,
      phase: phase,
      cohortPositionLabel: 'Year ' + yearInCohort + ' of ' + cohortLength + ' (' + phase + ' ' + cohort.shortName + ')'
    };
  }

  function lookupGeneration(input, framework, nowYear) {
    var currentYear = normalizeNowYear(nowYear);
    var fw = normalizeFramework(framework);
    if (!fw.ok) {
      return { ok: false, error: fw.error };
    }

    var parsed = parseBirthYearInput(input, currentYear);
    if (!parsed.ok) {
      return {
        ok: false,
        code: parsed.code,
        error: parsed.error
      };
    }

    var year = parsed.year;
    var pew = getCohortForYear(year, 'pew');
    var mccrindle = getCohortForYear(year, 'mccrindle');
    var census = getCohortForYear(year, 'census');
    var primary = fw.id === 'pew' ? pew : (fw.id === 'mccrindle' ? mccrindle : census);

    var liveAge = formatLiveAge(year, currentYear);
    var ageSpanNow = formatAgeSpan(primary, currentYear);
    var progress = computeCohortProgress(year, primary);
    var cusp = detectCusp(year);
    var markers = getCulturalMarkers(year, primary.id);

    var frameworkAgreement = (pew.id === mccrindle.id && pew.id === census.id);

    return {
      ok: true,
      year: year,
      nowYear: currentYear,
      framework: fw.id,
      frameworkLabel: FRAMEWORK_META[fw.id].label,
      parsedInput: parsed,
      cohort: primary,
      id: primary.id,
      name: primary.name,
      shortName: primary.shortName,
      altName: primary.altName,
      startYear: primary.startYear,
      endYear: primary.endYear,
      spanLabel: primary.spanLabel,
      verdicts: {
        pew: pew,
        mccrindle: mccrindle,
        census: census
      },
      frameworkAgreement: frameworkAgreement,
      pewVsMccrindleMatch: pew.id === mccrindle.id,
      isUnborn: liveAge.isUnborn,
      turningAge: liveAge.turningAge,
      youngerAge: liveAge.youngerAge,
      olderAge: liveAge.olderAge,
      yearsUntilBirth: liveAge.yearsUntilBirth,
      ageRangeLabel: liveAge.ageRangeLabel,
      unbornNote: liveAge.unbornNote,
      ageSpanNow: ageSpanNow,
      yearInCohort: progress.yearInCohort,
      cohortLength: progress.cohortLength,
      percentThrough: progress.percentThrough,
      cohortPhase: progress.phase,
      cohortPositionLabel: progress.cohortPositionLabel,
      cusp: cusp,
      milestoneTag: markers.milestoneTag,
      culturalMarkers: markers
    };
  }

  function getOverlappingCusps(startYear, endYear) {
    var list = [];
    for (var i = 0; i < CUSP_DEFINITIONS.length; i += 1) {
      var c = CUSP_DEFINITIONS[i];
      if (c.startYear <= endYear && c.endYear >= startYear) {
        list.push(c.name + ' (' + c.startYear + '-' + c.endYear + ')');
      }
    }
    return list;
  }

  function buildGenerationChartRows(framework, nowYear) {
    var fw = normalizeFramework(framework);
    if (!fw.ok) {
      return [];
    }
    var currentYear = normalizeNowYear(nowYear);
    var list = FRAMEWORK_RANGES[fw.id];
    var rows = [];

    for (var i = 0; i < list.length; i += 1) {
      var spec = list[i];
      var cohort = buildCohortEntry(fw.id, spec);
      var pewMatch = FRAMEWORK_RANGES.pew[i];
      var mcMatch = FRAMEWORK_RANGES.mccrindle[i];
      var censusMatch = FRAMEWORK_RANGES.census[i];
      var ageSpanNow = formatAgeSpan(cohort, currentYear);
      var midpointYear = Math.round((cohort.startYear + cohort.endYear) / 2);
      var markers = getCulturalMarkers(midpointYear, cohort.id);

      rows.push({
        index: i + 1,
        framework: fw.id,
        frameworkLabel: FRAMEWORK_META[fw.id].label,
        id: cohort.id,
        name: cohort.name,
        shortName: cohort.shortName,
        altName: cohort.altName,
        startYear: cohort.startYear,
        endYear: cohort.endYear,
        spanLabel: cohort.spanLabel,
        cohortLength: cohort.cohortLength,
        nowYear: currentYear,
        ageSpanNow: ageSpanNow,
        ageRangeLabel: ageSpanNow.label,
        cuspOverlap: getOverlappingCusps(cohort.startYear, cohort.endYear),
        description: cohort.description,
        traits: cohort.traits,
        milestoneTag: markers.milestoneTag,
        pewSpan: pewMatch.startYear + '-' + pewMatch.endYear,
        mccrindleSpan: mcMatch.startYear + '-' + mcMatch.endYear,
        censusSpan: censusMatch.startYear + '-' + censusMatch.endYear
      });
    }

    return rows;
  }

  function parseFamilyEntry(entry, index) {
    var fallbackLabel = 'Person ' + (index + 1);
    if (entry === null || entry === undefined) {
      return { ok: false, index: index, label: fallbackLabel, raw: entry, error: 'Empty entry.' };
    }

    if (typeof entry === 'number') {
      return { ok: true, index: index, label: fallbackLabel, yearInput: entry, raw: entry };
    }

    if (typeof entry === 'string') {
      var trimmed = entry.trim();
      if (!trimmed) {
        return { ok: false, index: index, label: fallbackLabel, raw: entry, error: 'Empty string entry.' };
      }
      var colonMatch = /^([^:]{1,40}):\s*(.+)$/.exec(trimmed);
      if (colonMatch) {
        return {
          ok: true,
          index: index,
          label: colonMatch[1].trim() || fallbackLabel,
          yearInput: colonMatch[2].trim(),
          raw: entry
        };
      }
      return { ok: true, index: index, label: fallbackLabel, yearInput: trimmed, raw: entry };
    }

    if (typeof entry === 'object') {
      var label = entry.label || entry.name || entry.person || fallbackLabel;
      var yearInput = entry.year !== undefined ? entry.year : (entry.birthYear !== undefined ? entry.birthYear : entry.input);
      return {
        ok: true,
        index: index,
        label: String(label).trim() || fallbackLabel,
        yearInput: yearInput,
        raw: entry
      };
    }

    return { ok: false, index: index, label: fallbackLabel, raw: entry, error: 'Unsupported entry type.' };
  }

  function formatCohortJoinList(names) {
    if (names.length === 0) return '';
    if (names.length === 1) return names[0];
    if (names.length === 2) return names[0] + ' & ' + names[1];
    return names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1];
  }

  function compareFamilyGenerations(entries, framework, nowYear) {
    var fw = normalizeFramework(framework);
    if (!fw.ok) {
      return { ok: false, error: fw.error };
    }
    if (!Array.isArray(entries)) {
      return { ok: false, error: 'Entries must be an array of { label, year } objects or strings.' };
    }

    var currentYear = normalizeNowYear(nowYear);
    var validMembers = [];
    var invalidEntries = [];

    for (var i = 0; i < entries.length; i += 1) {
      var extracted = parseFamilyEntry(entries[i], i);
      if (!extracted.ok) {
        invalidEntries.push({
          index: i,
          label: extracted.label,
          raw: extracted.raw,
          error: extracted.error
        });
        continue;
      }

      var result = lookupGeneration(extracted.yearInput, fw.id, currentYear);
      if (!result.ok) {
        invalidEntries.push({
          index: i,
          label: extracted.label,
          raw: extracted.raw,
          error: result.error
        });
        continue;
      }

      validMembers.push({
        inputOrder: i,
        label: extracted.label,
        year: result.year,
        isUnborn: result.isUnborn,
        turningAge: result.turningAge,
        ageRangeLabel: result.ageRangeLabel,
        cohortId: result.id,
        cohortName: result.name,
        cohortShortName: result.shortName,
        spanLabel: result.spanLabel,
        cusp: result.cusp
      });
    }

    if (validMembers.length === 0) {
      return {
        ok: false,
        framework: fw.id,
        nowYear: currentYear,
        validCount: 0,
        skippedCount: invalidEntries.length,
        invalidEntries: invalidEntries,
        error: 'No valid birth years found to compare.'
      };
    }

    // Sort eldest first (lowest birth year first), preserving inputOrder on ties
    validMembers.sort(function (a, b) {
      if (a.year !== b.year) return a.year - b.year;
      return a.inputOrder - b.inputOrder;
    });

    var eldestYear = validMembers[0].year;
    var youngestYear = validMembers[validMembers.length - 1].year;
    var maxAgeGapYears = youngestYear - eldestYear;
    var adjacentGaps = [];
    var minAgeGapYears = validMembers.length > 1 ? Infinity : 0;

    for (var j = 0; j < validMembers.length; j += 1) {
      var m = validMembers[j];
      m.rank = j + 1;
      m.gapFromEldestYears = m.year - eldestYear;
      m.gapFromPreviousYears = j === 0 ? 0 : (m.year - validMembers[j - 1].year);

      if (j > 0) {
        var prev = validMembers[j - 1];
        var gap = m.year - prev.year;
        if (gap < minAgeGapYears) minAgeGapYears = gap;
        adjacentGaps.push({
          olderLabel: prev.label,
          olderYear: prev.year,
          olderCohort: prev.cohortShortName,
          youngerLabel: m.label,
          youngerYear: m.year,
          youngerCohort: m.cohortShortName,
          yearsApart: gap,
          sameCohort: prev.cohortId === m.cohortId
        });
      }
    }

    if (!Number.isFinite(minAgeGapYears)) {
      minAgeGapYears = 0;
    }

    // Deduplicate cohorts in eldest-to-youngest order
    var cohortMap = {};
    var uniqueCohorts = [];
    for (var k = 0; k < validMembers.length; k += 1) {
      var member = validMembers[k];
      if (!cohortMap[member.cohortId]) {
        cohortMap[member.cohortId] = {
          id: member.cohortId,
          name: member.cohortName,
          shortName: member.cohortShortName,
          spanLabel: member.spanLabel,
          count: 0,
          labels: []
        };
        uniqueCohorts.push(cohortMap[member.cohortId]);
      }
      cohortMap[member.cohortId].count += 1;
      cohortMap[member.cohortId].labels.push(member.label);
    }

    var uniqueCohortCount = uniqueCohorts.length;
    var shortNames = uniqueCohorts.map(function (c) { return c.shortName; });
    var pairingSummary = formatCohortJoinList(shortNames);
    var genWord = uniqueCohortCount === 1 ? '1 generation' : (uniqueCohortCount + ' generations');
    var spanText = formatYearCount(maxAgeGapYears) + ' span';
    var pairingInsight;

    if (validMembers.length === 1) {
      pairingInsight = 'Single entry: ' + validMembers[0].label + ' (' + validMembers[0].cohortShortName + ', ' + validMembers[0].year + '). Add another birth year to compare gaps.';
    } else if (uniqueCohortCount === 1) {
      pairingInsight = 'Same-generation group: ' + pairingSummary + ' (' + genWord + ', ' + spanText + ').';
    } else {
      pairingInsight = pairingSummary + ' (' + genWord + ' represented, ' + spanText + ').';
    }

    return {
      ok: true,
      framework: fw.id,
      frameworkLabel: FRAMEWORK_META[fw.id].label,
      nowYear: currentYear,
      validCount: validMembers.length,
      skippedCount: invalidEntries.length,
      invalidEntries: invalidEntries,
      members: validMembers,
      eldest: validMembers[0],
      youngest: validMembers[validMembers.length - 1],
      maxAgeGapYears: maxAgeGapYears,
      minAgeGapYears: minAgeGapYears,
      adjacentGaps: adjacentGaps,
      uniqueCohorts: uniqueCohorts,
      uniqueCohortCount: uniqueCohortCount,
      crossGenCount: uniqueCohortCount,
      isMultiGenerational: uniqueCohortCount > 1,
      pairingSummary: pairingSummary,
      pairingInsight: pairingInsight
    };
  }

  function normalizeQuizChoice(rawChoice) {
    if (rawChoice === null || rawChoice === undefined || rawChoice === '') {
      return null;
    }
    if (typeof rawChoice === 'number' && Number.isInteger(rawChoice)) {
      if (rawChoice >= 0 && rawChoice < QUIZ_COHORT_ORDER.length) {
        return QUIZ_COHORT_ORDER[rawChoice];
      }
      return null;
    }
    var val = String(rawChoice).trim().toLowerCase();
    if (!val) return null;

    var letterMap = { a: 'boomer', b: 'genx', c: 'millennial', d: 'genz', e: 'genalpha' };
    if (letterMap[val]) return letterMap[val];

    if (/^[0-4]$/.test(val)) {
      return QUIZ_COHORT_ORDER[Number(val)];
    }
    if (val === 'boomer' || val === 'boomers' || val === 'baby_boomer' || val === 'baby-boomer') return 'boomer';
    if (val === 'genx' || val === 'gen_x' || val === 'gen-x' || val === 'x') return 'genx';
    if (val === 'millennial' || val === 'millennials' || val === 'geny' || val === 'gen_y' || val === 'gen-y') return 'millennial';
    if (val === 'genz' || val === 'gen_z' || val === 'gen-z' || val === 'z' || val === 'zoomer') return 'genz';
    if (val === 'genalpha' || val === 'gen_alpha' || val === 'gen-alpha' || val === 'alpha') return 'genalpha';

    return null;
  }

  function scoreGenerationQuiz(answers) {
    if (!answers || (typeof answers !== 'object' && !Array.isArray(answers))) {
      return {
        ok: false,
        error: 'Provide quiz answers as an array or a q1-q10 map.'
      };
    }

    var scores = {
      boomer: 0,
      genx: 0,
      millennial: 0,
      genz: 0,
      genalpha: 0
    };
    var directSelections = {
      boomer: 0,
      genx: 0,
      millennial: 0,
      genz: 0,
      genalpha: 0
    };

    var answeredCount = 0;
    var invalidAnswers = [];

    for (var i = 0; i < QUIZ_QUESTIONS.length; i += 1) {
      var q = QUIZ_QUESTIONS[i];
      var raw = Array.isArray(answers)
        ? answers[i]
        : (answers[q.id] !== undefined ? answers[q.id] : answers[i]);

      if (raw === undefined || raw === null || raw === '') {
        continue;
      }

      var cohortId = normalizeQuizChoice(raw);
      if (!cohortId) {
        invalidAnswers.push({ questionId: q.id, raw: raw });
        continue;
      }

      answeredCount += 1;
      directSelections[cohortId] += 1;
      scores[cohortId] += 3;

      var idx = QUIZ_COHORT_ORDER.indexOf(cohortId);
      if (idx > 0) {
        scores[QUIZ_COHORT_ORDER[idx - 1]] += 1;
      }
      if (idx < QUIZ_COHORT_ORDER.length - 1) {
        scores[QUIZ_COHORT_ORDER[idx + 1]] += 1;
      }
    }

    if (answeredCount === 0) {
      return {
        ok: false,
        answeredCount: 0,
        totalQuestions: QUIZ_QUESTIONS.length,
        invalidAnswers: invalidAnswers,
        error: 'At least one valid quiz answer is required to calculate a generation profile.'
      };
    }

    var totalPoints = 0;
    for (var cIdx = 0; cIdx < QUIZ_COHORT_ORDER.length; cIdx += 1) {
      totalPoints += scores[QUIZ_COHORT_ORDER[cIdx]];
    }

    var tiePriority = { millennial: 5, genz: 4, genx: 3, boomer: 2, genalpha: 1 };
    var ranked = QUIZ_COHORT_ORDER.map(function (id) {
      var meta = QUIZ_COHORT_META[id];
      var rawScore = scores[id];
      var pct = totalPoints > 0 ? Math.round((rawScore / totalPoints) * 100) : 0;
      return {
        id: id,
        name: meta.name,
        shortName: meta.shortName,
        typicalYears: meta.typicalYears,
        score: rawScore,
        directCount: directSelections[id],
        percentage: pct
      };
    });

    ranked.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.directCount !== a.directCount) return b.directCount - a.directCount;
      return tiePriority[b.id] - tiePriority[a.id];
    });

    // Adjust rounding drift on top entry so percentages sum cleanly to 100
    var pctSum = 0;
    for (var p = 0; p < ranked.length; p += 1) {
      pctSum += ranked[p].percentage;
    }
    if (pctSum !== 100 && ranked.length > 0) {
      ranked[0].percentage += (100 - pctSum);
    }

    var percentages = {};
    for (var r = 0; r < ranked.length; r += 1) {
      percentages[ranked[r].id] = ranked[r].percentage;
    }

    var top = ranked[0];
    var runnerUp = ranked[1];
    var topMeta = QUIZ_COHORT_META[top.id];
    var closeBlend = (top.score - runnerUp.score) <= 2 && runnerUp.score > 0;
    var cuspFlavor = null;

    if (closeBlend) {
      var pairKey = [top.id, runnerUp.id].sort().join('+');
      if (pairKey === 'boomer+genx') cuspFlavor = 'Generation Jones crossover';
      else if (pairKey === 'genx+millennial') cuspFlavor = 'Xennial crossover';
      else if (pairKey === 'genz+millennial') cuspFlavor = 'Zillennial crossover';
      else if (pairKey === 'genalpha+genz') cuspFlavor = 'Zalpha crossover';
    }

    var archetypeBadge = cuspFlavor
      ? (topMeta.badge + ' (' + cuspFlavor + ')')
      : topMeta.badge;

    var explanation = 'Based on ' + answeredCount + ' of ' + QUIZ_QUESTIONS.length + ' cultural signals, your habits align strongest with ' +
      top.name + ' (' + top.typicalYears + ') at ' + top.percentage + '% affinity. ' +
      topMeta.summary + ' Runner-up match: ' + runnerUp.name + ' (' + runnerUp.percentage + '%).';

    return {
      ok: true,
      answeredCount: answeredCount,
      totalQuestions: QUIZ_QUESTIONS.length,
      isComplete: answeredCount === QUIZ_QUESTIONS.length,
      invalidAnswers: invalidAnswers,
      scores: scores,
      percentages: percentages,
      ranked: ranked,
      topCohort: top,
      runnerUp: runnerUp,
      cuspFlavor: cuspFlavor,
      archetypeBadge: archetypeBadge,
      explanation: explanation
    };
  }

  function computeNeighborDistancesForFramework(year, frameworkId) {
    var list = FRAMEWORK_RANGES[frameworkId];
    var idx = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (year >= list[i].startYear && year <= list[i].endYear) {
        idx = i;
        break;
      }
    }
    var current = buildCohortEntry(frameworkId, list[idx]);
    var prev = idx > 0 ? buildCohortEntry(frameworkId, list[idx - 1]) : null;
    var next = idx < list.length - 1 ? buildCohortEntry(frameworkId, list[idx + 1]) : null;

    var yearsFromCohortStart = year - current.startYear;
    var yearsToCohortEnd = current.endYear - year;
    var yearsSincePreviousCohortEnd = prev ? (year - prev.endYear) : null;
    var yearsUntilNextCohortStart = next ? (next.startYear - year) : null;

    var nearestBoundary = null;
    if (prev && next) {
      if (yearsSincePreviousCohortEnd <= yearsUntilNextCohortStart) {
        nearestBoundary = {
          direction: 'previous',
          boundaryCohort: prev.name,
          boundaryShortName: prev.shortName,
          boundaryYear: prev.endYear,
          distanceYears: yearsSincePreviousCohortEnd
        };
      } else {
        nearestBoundary = {
          direction: 'next',
          boundaryCohort: next.name,
          boundaryShortName: next.shortName,
          boundaryYear: next.startYear,
          distanceYears: yearsUntilNextCohortStart
        };
      }
    } else if (prev) {
      nearestBoundary = {
        direction: 'previous',
        boundaryCohort: prev.name,
        boundaryShortName: prev.shortName,
        boundaryYear: prev.endYear,
        distanceYears: yearsSincePreviousCohortEnd
      };
    } else if (next) {
      nearestBoundary = {
        direction: 'next',
        boundaryCohort: next.name,
        boundaryShortName: next.shortName,
        boundaryYear: next.startYear,
        distanceYears: yearsUntilNextCohortStart
      };
    }

    return {
      framework: frameworkId,
      cohortId: current.id,
      cohortName: current.name,
      yearsFromCohortStart: yearsFromCohortStart,
      yearsToCohortEnd: yearsToCohortEnd,
      previousCohort: prev ? { id: prev.id, name: prev.name, shortName: prev.shortName, endYear: prev.endYear } : null,
      nextCohort: next ? { id: next.id, name: next.name, shortName: next.shortName, startYear: next.startYear } : null,
      yearsSincePreviousCohortEnd: yearsSincePreviousCohortEnd,
      yearsUntilNextCohortStart: yearsUntilNextCohortStart,
      nearestBoundary: nearestBoundary
    };
  }

  function inspectSingleBirthYear(yearInput, nowYear) {
    var currentYear = normalizeNowYear(nowYear);
    var parsed = parseBirthYearInput(yearInput, currentYear);
    if (!parsed.ok) {
      return {
        ok: false,
        code: parsed.code,
        error: parsed.error
      };
    }

    var year = parsed.year;
    var pew = getCohortForYear(year, 'pew');
    var mccrindle = getCohortForYear(year, 'mccrindle');
    var census = getCohortForYear(year, 'census');
    var liveAge = formatLiveAge(year, currentYear);
    var cusp = detectCusp(year);
    var markers = getCulturalMarkers(year, pew.id);

    var pewDistances = computeCohortProgress(year, pew);
    var pewNeighbors = computeNeighborDistancesForFramework(year, 'pew');
    var mccrindleNeighbors = computeNeighborDistancesForFramework(year, 'mccrindle');

    var cuspTag;
    if (cusp.isCusp && cusp.isBoundarySplit) {
      cuspTag = cusp.label + ' (Pew: ' + pew.shortName + ' vs McCrindle: ' + mccrindle.shortName + ')';
    } else if (cusp.isCusp) {
      cuspTag = cusp.label;
    } else if (cusp.isBoundarySplit) {
      cuspTag = 'Split: Pew ' + pew.shortName + ' / McCrindle ' + mccrindle.shortName;
    } else {
      cuspTag = 'None';
    }

    return {
      ok: true,
      year: year,
      nowYear: currentYear,
      inLookupTableRange: year >= 1920 && year <= 2026,
      isUnborn: liveAge.isUnborn,
      turningAge: liveAge.turningAge,
      youngerAge: liveAge.youngerAge,
      olderAge: liveAge.olderAge,
      ageRangeLabel: liveAge.ageRangeLabel,
      pew: pew,
      mccrindle: mccrindle,
      census: census,
      isBoundarySplit: cusp.isBoundarySplit,
      cusp: cusp,
      cuspTag: cuspTag,
      yearInCohort: pewDistances.yearInCohort,
      cohortLength: pewDistances.cohortLength,
      percentThrough: pewDistances.percentThrough,
      neighborDistances: pewNeighbors,
      mccrindleNeighborDistances: mccrindleNeighbors,
      milestoneTag: markers.milestoneTag,
      comingOfAgeYear: markers.comingOfAgeYear
    };
  }

  function buildSingleYearTable(startYear, endYear, nowYear) {
    var fromY = Number.isInteger(startYear) ? startYear : 1920;
    var toY = Number.isInteger(endYear) ? endYear : 2026;
    var currentYear = normalizeNowYear(nowYear);
    if (fromY < MIN_BIRTH_YEAR) fromY = MIN_BIRTH_YEAR;
    if (toY > MAX_BIRTH_YEAR) toY = MAX_BIRTH_YEAR;
    if (fromY > toY) return [];

    var rows = [];
    for (var y = toY; y >= fromY; y -= 1) {
      rows.push(inspectSingleBirthYear(y, currentYear));
    }
    return rows;
  }

  function getQuizQuestions() {
    return QUIZ_QUESTIONS.map(function (q) {
      return {
        id: q.id,
        prompt: q.prompt,
        options: Object.assign({}, q.options)
      };
    });
  }

  function getFrameworks() {
    return {
      pew: Object.assign({}, FRAMEWORK_META.pew),
      mccrindle: Object.assign({}, FRAMEWORK_META.mccrindle),
      census: Object.assign({}, FRAMEWORK_META.census)
    };
  }

  return {
    MIN_BIRTH_YEAR: MIN_BIRTH_YEAR,
    MAX_BIRTH_YEAR: MAX_BIRTH_YEAR,
    TWO_DIGIT_PIVOT: TWO_DIGIT_PIVOT,
    FUTURE_COHORT: FUTURE_COHORT,
    parseBirthYearInput: parseBirthYearInput,
    detectCusp: detectCusp,
    lookupGeneration: lookupGeneration,
    buildGenerationChartRows: buildGenerationChartRows,
    compareFamilyGenerations: compareFamilyGenerations,
    scoreGenerationQuiz: scoreGenerationQuiz,
    inspectSingleBirthYear: inspectSingleBirthYear,
    buildSingleYearTable: buildSingleYearTable,
    getQuizQuestions: getQuizQuestions,
    getFrameworks: getFrameworks
  };
}));
