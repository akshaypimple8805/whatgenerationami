#!/usr/bin/env python3
"""Bespoke domain-specific legal and EEAT pages for WhatGenerationAmI."""

ABOUT_HTML = """
<section class="wga-legal-hero">
  <h1>About WhatGenerationAmI</h1>
  <p><strong>WhatGenerationAmI</strong> (<code>whatgenerationami.maharashtraboardsolutions.net</code>) is an independent, 100% client-side demographic generation lookup, cusp analyzer, cultural mindset quiz, and family comparator built by <a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener">Akshay Pimple</a>. Every birth-year calculation, Pew versus McCrindle framework check, and PNG share card render executes locally in your browser without sending personal dates to external servers.</p>
  <p><strong>Creator:</strong> <a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener">Akshay Pimple</a> | <a href="https://github.com/akshaypimple8805" target="_blank" rel="noopener">GitHub</a> &middot; <strong>Support Email:</strong> <a href="mailto:marathijosh143@gmail.com">marathijosh143@gmail.com</a> &middot; <strong>Last updated:</strong> December 18, 2026</p>
</section>

<section class="wga-matrix-grid">
  <div class="wga-matrix-card">
    <h2>1. Side-by-Side Research Transparency</h2>
    <p>Many generation lookup pages publish contradictory birth-year ranges between headings and tables without explaining why 1980, 1995, 1996, or 2010 to 2012 shift cohorts. WhatGenerationAmI separates Pew Research, McCrindle Research, and US Census conventions cleanly on every lookup so users see exact institute boundaries immediately.</p>
  </div>
  <div class="wga-matrix-card">
    <h2>2. Named Micro-Generation Cusp Engine</h2>
    <p>Standard generation charts miss edge cohorts entirely. Our deterministic engine flags Generation Jones (1954 to 1965), Xennials (1977 to 1983), Zillennials (1993 to 1998), and Zalphas (2010 to 2013) alongside exact distance in years to neighboring cohorts.</p>
  </div>
  <div class="wga-matrix-card">
    <h2>3. Updated Through Gen Alpha &amp; Gen Beta</h2>
    <p>Our timeline covers 1901 through 2039 in full, tracking Greatest Generation, Silent Generation, Baby Boomers, Generation X, Millennials, Generation Z, Generation Alpha (2013 to 2024 Pew / 2010 to 2024 McCrindle), and Generation Beta (2025 to 2039).</p>
  </div>
  <div class="wga-matrix-card">
    <h2>4. Automated Verification &amp; Local Privacy</h2>
    <p>Core functions in <code>assets/js/gen-engine.js</code> pass automated Node.js unit test suites covering date parsing, 2-digit shorthand rules, cusp detection, family sorting, and quiz normalization. The project remains free via non-intrusive Google AdSense placements (<code>pub-9331729140178091</code>).</p>
  </div>
</section>

<section class="wga-panel">
  <h2>Pew Research vs McCrindle vs US Census Methodology Matrix</h2>
  <p>Each demographic framework serves a distinct analytical purpose. Compare how our engine implements all three standards across the 1901 to 2039 span below:</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Framework Standard</th><th>Core Cohort Cutoffs</th><th>Where It Differs &amp; Why</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Pew Research (Default)</strong></td><td>Greatest (1901 to 1927), Silent (1928 to 1945), Boomers (1946 to 1964), Gen X (1965 to 1980), Millennials (1981 to 1996), Gen Z (1997 to 2012), paired with Gen Alpha (2013 to 2024) &amp; Gen Beta (2025 to 2039)</td><td>Uses historical turning points such as post-war birth rates, 9/11 memory, and smartphone adoption; preserves 16-year blocks for Gen X, Millennials, and Gen Z.</td></tr>
        <tr><td><strong>McCrindle Research</strong></td><td>Gen X (1965 to 1979), Millennials (1980 to 1994), Gen Z (1995 to 2009), Gen Alpha (2010 to 2024), Gen Beta (2025 to 2039)</td><td>Uses symmetrical 15-year digital blocks beginning in 1965; shifts only six split years (1980, 1995, 1996, 2010, 2011, 2012) relative to Pew.</td></tr>
        <tr><td><strong>US Census / Historical</strong></td><td>Official Baby Boom (1946 to 1964), historical pre-Boomer baselines, Homelanders / Gen Z (1997 to 2012), Post-Z / Alpha (2013 to 2024)</td><td>Anchors strictly to demographic fertility registries for Baby Boomers while labeling post-1996 cohorts conservatively as Homelanders and Post-Z.</td></tr>
      </tbody>
    </table>
  </div>
</section>
"""

CONTACT_HTML = """
<section class="wga-legal-hero">
  <h1>Contact WhatGenerationAmI</h1>
  <p>Have a question about a generation boundary, a suggestion for our cusp or quiz tools, a translation improvement across any of our 74 languages, or a layout bug to report? Reach out directly at <a href="mailto:marathijosh143@gmail.com">marathijosh143@gmail.com</a>. We review inquiries from global visitors and reply within <strong>24 to 48 hours</strong>.</p>
  <p><strong>Last updated:</strong> December 18, 2026</p>
</section>

<div class="wga-contact-layout">
  <section class="wga-panel">
    <h2>Send Feedback or Report an Issue</h2>
    <form id="contact-form" class="contact-form">
      <div>
        <label class="field-label" for="cf-name">Your Name</label>
        <input id="cf-name" class="studio-input" type="text" required placeholder="Jordan Taylor">
      </div>
      <div>
        <label class="field-label" for="cf-topic">Topic</label>
        <select id="cf-topic" class="studio-select">
          <option value="Cohort or Cusp Question">Generation Cutoff / Cusp Question</option>
          <option value="Tool Feedback">Quiz, Chart, or Family Comparator Feedback</option>
          <option value="Translation Improvement">Language Translation Suggestion</option>
          <option value="Bug Report">Browser or Mobile Display Bug</option>
        </select>
      </div>
      <div>
        <label class="field-label" for="cf-msg">Message (Do not include sensitive personal records)</label>
        <textarea id="cf-msg" class="studio-input" required placeholder="Share the page URL, birth year tested (e.g. 1996), framework selected, and device details..."></textarea>
      </div>
      <button type="submit" class="btn-primary">Open Email Draft</button>
      <p id="cf-status" aria-live="polite" class="wga-status-note"></p>
    </form>
  </section>

  <section class="wga-panel">
    <h2>Helpful Details for Quick Support</h2>
    <p>Including the details below helps us verify and resolve any feedback promptly:</p>
    <ul>
      <li><strong>Tool URL:</strong> Main Calculator, Generation Chart, Quiz, Cusps, Family Comparator, By Birth Year, or Cohort Page.</li>
      <li><strong>Sample Year &amp; Framework:</strong> Example non-personal year such as <code>1980</code>, <code>1996</code>, or <code>2025</code> and whether Pew, McCrindle, or US Census was selected.</li>
      <li><strong>Language Version:</strong> English or the two-letter language folder you were viewing.</li>
      <li><strong>Browser &amp; Screen Size:</strong> Desktop Chrome, Safari iOS, Android Chrome, or Edge.</li>
    </ul>
    <p><strong>Direct Support Email:</strong> <a href="mailto:marathijosh143@gmail.com">marathijosh143@gmail.com</a></p>
    <button id="btn-copy-email" class="btn-secondary" type="button">Copy Support Email</button>
    <p id="copy-email-status" aria-live="polite" class="wga-status-ok"></p>
  </section>
</div>
"""

PRIVACY_HTML = """
<section class="wga-legal-hero">
  <h1>Privacy Policy for WhatGenerationAmI</h1>
  <p>WhatGenerationAmI (<code>whatgenerationami.maharashtraboardsolutions.net</code>) runs generation lookups, family comparisons, cultural quiz scoring, and PNG card rendering 100% locally in your browser. We do not collect, transmit, or store entered birth years or family lists on application servers. <strong>Last updated:</strong> December 18, 2026.</p>
</section>

<section class="wga-privacy-grid">
  <div class="wga-privacy-tile">
    <h2>GDPR / EEA &amp; UK Visitors</h2>
    <p>Visitors in the EEA and UK have full rights to control advertising cookies and consent settings at any time. Because entered birth years never leave your browser tab, no server-side birth-year profile exists to request or delete.</p>
  </div>
  <div class="wga-privacy-tile">
    <h2>CCPA / CPRA (California)</h2>
    <p>California visitors have the right to know how cookies operate and to opt out of personalized advertising. WhatGenerationAmI never sells personal birth dates, family comparator inputs, or quiz selections.</p>
  </div>
  <div class="wga-privacy-tile">
    <h2>COPPA Children's Privacy</h2>
    <p>WhatGenerationAmI is an informational demographic reference utility not directed to children under age 13 and does not knowingly collect personal information from children under 13. Guardians may email <a href="mailto:marathijosh143@gmail.com">marathijosh143@gmail.com</a>.</p>
  </div>
</section>

<section class="wga-panel">
  <h2>Local Processing &amp; Browser Storage Overview</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Feature or Data Item</th><th>Where Processed</th><th>Retention &amp; Network Policy</th></tr>
      </thead>
      <tbody>
        <tr><td>Birth Years, Family Lists &amp; Quiz Choices</td><td>In-memory JavaScript inside active browser tab</td><td>Zero network upload; cleared when you click Reset or close the tab</td></tr>
        <tr><td>PNG Generation &amp; Quiz Cards</td><td>Local HTML5 <code>&lt;canvas&gt;</code> rendering in device memory</td><td>Created offline in browser RAM; saved only to your local downloads</td></tr>
        <tr><td>Shareable Query Links (<code>?year=</code>)</td><td>Optional URL query string copied only if you click Copy Share Link</td><td>Nothing recorded on servers unless you choose to share the link</td></tr>
        <tr><td>Day / Night Theme Preference</td><td>Browser <code>localStorage</code> (<code>gen_theme_v1</code>)</td><td>Remembers light or dark display mode locally on your device</td></tr>
        <tr><td>Advertising Cookies</td><td>Google AdSense (<code>pub-9331729140178091</code>)</td><td>Governed by Google Partner Sites and Ad Settings policies linked below</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="wga-panel">
  <h2>Google AdSense &amp; Partner Advertising Controls</h2>
  <p>To keep all calculators, charts, and 74-language pages free without subscriptions, WhatGenerationAmI displays advertisements served by Google AdSense (Publisher ID <code>pub-9331729140178091</code>). Google and third-party vendors may use cookies to serve ads based on prior visits to this site or other sites across the web.</p>
  <p>You can manage or opt out of personalized advertising anytime via <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ad Settings</a>, and review how Google processes data on sites using its advertising services at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">Google Partner Sites Privacy Policy</a>.</p>
</section>
"""

DISCLAIMER_HTML = """
<section class="wga-legal-hero">
  <h1>Disclaimer</h1>
  <p><strong>Last updated:</strong> December 18, 2026</p>
  <div class="wga-scope-banner">
    <p><strong>Informational Scope:</strong> WhatGenerationAmI provides demographic cohort lookups, cusp detectors, cultural quizzes, and age-span references strictly for educational, editorial, and general informational purposes. Generational boundaries are sociological conventions rather than legal or official identity classifications.</p>
  </div>
</section>

<section class="wga-panel">
  <h2>Framework Boundaries &amp; Non-Affiliation Statement</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Subject Area</th><th>What WhatGenerationAmI Provides</th><th>Important Context &amp; Limits</th></tr>
      </thead>
      <tbody>
        <tr><td>Pew vs McCrindle vs Census Ranges</td><td>Side-by-side cohort years (1901 to 2039) reflecting published research conventions</td><td>Institutes occasionally revise post-2012 labels; cite the specific framework when publishing research</td></tr>
        <tr><td>Micro-Generation Cusps</td><td>Detects Generation Jones, Xennial, Zillennial, and Zalpha overlap spans</td><td>Cusp terms reflect cultural sociology rather than formal government census categories</td></tr>
        <tr><td>10-Question Generation Quiz</td><td>Deterministic cultural affinity rubric across 5 living cohorts</td><td>Reflects lifestyle and media habits for entertainment and discussion, not clinical assessment</td></tr>
        <tr><td>Gen Beta Projections (2025 to 2039)</td><td>Reflects widely adopted post-Alpha 2025 starting convention</td><td>Future years (2027 to 2039) are projected demographic spans subject to future consensus</td></tr>
        <tr><td>Non-Affiliation Clause</td><td>Independent web utility by Akshay Pimple</td><td>Not affiliated with, sponsored by, or endorsed by Pew Research Center, McCrindle Research, the US Census Bureau, or Google</td></tr>
      </tbody>
    </table>
  </div>
</section>
"""

TERMS_HTML = """
<section class="wga-legal-hero">
  <h1>Terms &amp; Conditions</h1>
  <p>By accessing or using <strong>WhatGenerationAmI</strong> (<code>whatgenerationami.maharashtraboardsolutions.net</code>), you agree to the usage terms below. <strong>Last updated:</strong> December 18, 2026.</p>
</section>

<div class="wga-terms-split">
  <section class="wga-terms-box is-allowed">
    <h2>Permitted Use</h2>
    <ul>
      <li>Use all generation calculators, cusp analyzers, charts, quizzes, and family comparators freely for personal, classroom, journalism, or workplace research.</li>
      <li>Download PNG generation cards, quiz cards, and CSV chart exports without watermarks or registration barriers.</li>
      <li>Link directly to any tool or cohort page from educational resources, presentations, or articles.</li>
    </ul>
  </section>
  <section class="wga-terms-box is-restricted">
    <h2>Prohibited Use</h2>
    <ul>
      <li>Do not run automated scraping bots, denial-of-service traffic, or deceptive iframe mirrors around WhatGenerationAmI pages.</li>
      <li>Do not republish our bespoke editorial copy, datasets, or 74-language translations as competing clone websites.</li>
      <li>Do not misrepresent this independent demographic utility as an official Pew Research, McCrindle, or government census portal.</li>
    </ul>
  </section>
</div>

<section class="wga-panel">
  <h2>Data Ownership, Liability &amp; Governing Law</h2>
  <p><strong>Client-Side Data Ownership:</strong> Birth years, family labels, and quiz choices stay inside your device memory. We claim zero ownership over your downloaded PNG cards or CSV exports.</p>
  <p><strong>Limitation of Liability:</strong> To the maximum extent permitted by applicable law, WhatGenerationAmI and its creator (<a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener">Akshay Pimple</a>) are not liable for any indirect, incidental, or consequential damages arising from reliance on generational classifications or projections.</p>
  <p><strong>Governing Law:</strong> These Terms &amp; Conditions are governed by and construed under the <strong>laws of India</strong>, without regard to conflict-of-law principles. Direct questions to <a href="mailto:marathijosh143@gmail.com">marathijosh143@gmail.com</a>.</p>
</section>
"""

LEGAL_PAGES = {
    "about": {
        "slug": "about",
        "title": "About WhatGenerationAmI: Frameworks, Cusp Engine & Privacy",
        "description": "Learn how WhatGenerationAmI compares Pew Research, McCrindle, and US Census generation boundaries from 1901 to 2039 with 100% client-side privacy.",
        "body": ABOUT_HTML,
    },
    "contact": {
        "slug": "contact",
        "title": "Contact WhatGenerationAmI: Support & Feedback",
        "description": "Contact WhatGenerationAmI support at marathijosh143@gmail.com for generation boundary questions, translation improvements, or bug reports.",
        "body": CONTACT_HTML,
    },
    "privacy-policy": {
        "slug": "privacy-policy",
        "title": "Privacy Policy | WhatGenerationAmI Client-Side Studio",
        "description": "Read WhatGenerationAmI's privacy policy covering zero-upload birth-year processing, localStorage theme preference, Google AdSense, GDPR, CCPA, and COPPA.",
        "body": PRIVACY_HTML,
    },
    "disclaimer": {
        "slug": "disclaimer",
        "title": "Disclaimer | WhatGenerationAmI Accuracy & Non-Affiliation",
        "description": "Read the WhatGenerationAmI disclaimer covering Pew Research, McCrindle, and US Census demographic conventions, quiz scope, and non-affiliation.",
        "body": DISCLAIMER_HTML,
    },
    "terms": {
        "slug": "terms",
        "title": "Terms & Conditions | WhatGenerationAmI Online Studio",
        "description": "Review permitted use, client-side data ownership, limitation of liability, and governing law for WhatGenerationAmI.",
        "body": TERMS_HTML,
    },
}
