#!/usr/bin/env python3
"""Static 90-URL site generator for WhatGenerationAmI (whatgenerationami.maharashtraboardsolutions.net)."""

import argparse
import hashlib
import html as html_lib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BASE = "https://whatgenerationami.maharashtraboardsolutions.net"
DOMAIN = "whatgenerationami.maharashtraboardsolutions.net"
BRAND_NAME = "WhatGenerationAmI"
CONTACT_EMAIL = "marathijosh143@gmail.com"
ADSENSE_PUB = "pub-9331729140178091"
GSC_META = "oMStCj0zk7dWoqtt4HiTJuTRxqi1zZ3og45bGlebfhA"
LAST_UPDATED_ISO = "2026-12-18"

TEMPLATE_DIR = ROOT.parent / "templates"
if str(TEMPLATE_DIR) not in sys.path:
    sys.path.insert(0, str(TEMPLATE_DIR))
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from translate_template import LANGUAGES  # noqa: E402
from split_content import SPLIT_PAGES  # noqa: E402
from legal_content import LEGAL_PAGES  # noqa: E402

assert len(LANGUAGES) == 72, f"Expected 72 base languages, got {len(LANGUAGES)}"
WC_LANGUAGES = list(LANGUAGES) + [
    ("hi", "hi", "हिन्दी", False),
    ("mr", "mr", "मराठी", False),
]

RTL_CODES = {"ar", "fa", "he", "ur", "ps"}

BRAND_SVG = (
    '<svg class="brand-mark" viewBox="0 0 64 64" width="30" height="30" fill="none" aria-hidden="true">'
    '<rect x="4" y="4" width="56" height="56" rx="15" fill="#1d4ed8"/>'
    '<rect x="13" y="16" width="22" height="7" rx="3.5" fill="#93c5fd"/>'
    '<rect x="18" y="28" width="28" height="7" rx="3.5" fill="#ffffff"/>'
    '<rect x="24" y="40" width="25" height="7" rx="3.5" fill="#fbbf24"/>'
    '<circle cx="49" cy="19.5" r="5" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/>'
    "</svg>"
)


def esc(val):
    return html_lib.escape(str(val or ""), quote=True)


def compute_asset_version():
    h = hashlib.sha256()
    for rel in ("styles.css", "assets/js/gen-engine.js", "assets/js/gen-ui.js"):
        p = ROOT / rel
        if p.exists():
            h.update(p.read_bytes())
    return h.hexdigest()[:8]


ASSET_VER = compute_asset_version()


def write_file(rel_path, content):
    full = ROOT / rel_path
    full.parent.mkdir(parents=True, exist_ok=True)
    full.write_text(content, encoding="utf-8", newline="\n")


def sanity_check_text(obj, context="", is_html=False):
    if isinstance(obj, dict):
        for k, v in obj.items():
            sanity_check_text(v, f"{context}.{k}", is_html)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            sanity_check_text(v, f"{context}[{i}]", is_html)
    elif isinstance(obj, str):
        if "\u2014" in obj or "\u2013" in obj:
            raise ValueError(f"Forbidden em/en-dash in {context}")
        text_only = re.sub(r"<!--[\s\S]*?-->", " ", obj) if is_html else obj
        if is_html:
            text_only = re.sub(r"<script[\s\S]*?</script>", " ", text_only, flags=re.I)
            text_only = re.sub(r"<style[\s\S]*?</style>", " ", text_only, flags=re.I)
            text_only = re.sub(r"<[^>]+>", " ", text_only)
        if "--" in text_only:
            raise ValueError(f"Forbidden double-hyphen in {context}")
        if "Direct Answer:" in obj or "Maharashtra, India" in obj:
            raise ValueError(f"Forbidden phrase in {context}")


def load_json(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    sanity_check_text(data, str(path))
    return data


def lang_options_html(selected_code="en"):
    opts = []
    for code, _, native, _ in WC_LANGUAGES:
        href = "/" if code == "en" else f"/{code}/"
        sel = " selected" if code == selected_code else ""
        opts.append(f'<option value="{href}"{sel}>{esc(native)}</option>')
    return "".join(opts)


def hreflang_block():
    lines = []
    for code, href, _, _ in WC_LANGUAGES:
        u = f"{BASE}/" if code == "en" else f"{BASE}/{code}/"
        lines.append(f'  <link rel="alternate" hreflang="{href}" href="{u}">')
    lines.append(f'  <link rel="alternate" hreflang="x-default" href="{BASE}/">')
    return "\n".join(lines)


def head_common_html(title, desc, canonical_url, is_multilang=False):
    hl = f"\n{hreflang_block()}" if is_multilang else ""
    og_img = f"{BASE}/assets/img/og-image.png"
    return f"""  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="google-site-verification" content="{GSC_META}">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{canonical_url}">{hl}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{BRAND_NAME}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{canonical_url}">
  <meta property="og:image" content="{og_img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  <meta name="twitter:image" content="{og_img}">
  <meta name="theme-color" content="#1d4ed8">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16x16.png">
  <link rel="shortcut icon" href="/favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <script>try{{var t=localStorage.getItem("gen_theme_v1");if(t==="night")document.documentElement.setAttribute("data-theme","night");}}catch(e){{}}</script>
  <link rel="stylesheet" href="/styles.css?v={ASSET_VER}">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-{ADSENSE_PUB}" crossorigin="anonymous"></script>"""


def header_html(active="home", selected_lang="en", t=None, is_tool=True):
    home_href = "/" if selected_lang == "en" else f"/{selected_lang}/"
    start_href = "#tool-shell" if is_tool else "/#tool-shell"
    cls = lambda k: ' class="active" aria-current="page"' if active == k else ""
    return f"""  <header id="site-header" class="site-header">
    <div class="container header-inner">
      <a href="{home_href}" class="brand" aria-label="{esc(t['brand_name'])}">
        {BRAND_SVG}
        <span class="brand-name">{esc(t['brand_name'])}</span>
      </a>
      <nav id="main-nav" class="main-nav" aria-label="Primary navigation">
        <a href="{home_href}"{cls('home')}>{esc(t['nav_home'])}</a>
        <a href="/generation-chart/"{cls('chart')}>{esc(t['nav_chart'])}</a>
        <a href="/generation-quiz/"{cls('quiz')}>{esc(t['nav_quiz'])}</a>
        <a href="/cusp-generations/"{cls('cusp')}>{esc(t['nav_cusp'])}</a>
        <a href="/family-generation-comparator/"{cls('family')}>{esc(t['nav_family'])}</a>
        <a href="/generations-by-birth-year/"{cls('byyear')}>{esc(t['nav_years'])}</a>
        <a href="/gen-beta-years/"{cls('beta')}>{esc(t['nav_beta'])}</a>
        <a href="/gen-alpha-years/"{cls('alpha')}>{esc(t['nav_alpha'])}</a>
        <a href="/gen-z-years/"{cls('genz')}>{esc(t['nav_genz'])}</a>
        <a href="/millennial-years/"{cls('millennial')}>{esc(t['nav_millennial'])}</a>
        <a href="/gen-x-years/"{cls('genx')}>{esc(t['nav_genx'])}</a>
        <a href="/baby-boomers-years/"{cls('boomers')}>{esc(t['nav_boomer'])}</a>
      </nav>
      <div class="header-controls">
        <a id="nav-start-btn" href="{start_href}">{esc(t['start_cta'])}</a>
        <select id="lang-switcher" aria-label="Language">
          {lang_options_html(selected_lang)}
        </select>
        <button id="theme-toggle" type="button" aria-label="Toggle theme" aria-pressed="false">
          <svg id="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" hidden aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>
          <svg id="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </button>
      </div>
    </div>
  </header>"""


def footer_html(t):
    return f"""  <footer id="site-footer" class="site-footer">
    <div class="container footer-inner">
      <p>&copy; 2026 {esc(t['brand_name'])} | {esc(t['footer_dev'])} <a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener"><strong>Akshay Pimple</strong></a> &bull; {esc(t['footer_note'])}</p>
      <div class="footer-links">
        <a href="/about/">{esc(t['nav_about'])}</a>
        <a href="/contact/">{esc(t['nav_contact'])}</a>
        <a href="/privacy-policy/">{esc(t['nav_privacy'])}</a>
        <a href="/disclaimer/">{esc(t['nav_disclaimer'])}</a>
        <a href="/terms/">{esc(t['nav_terms'])}</a>
      </div>
    </div>
  </footer>"""


def i18n_data_html(t):
    payload = {
        "ready_prompt": t["ready_prompt"],
        "sticky_prompt": t["sticky_prompt"],
        "msg_enter_year": t["msg_enter_year"],
        "toast_copied": t["toast_copied"],
        "toast_link_copied": t["toast_link_copied"],
        "toast_copy_err": t["toast_copy_err"],
        "toast_reset": t["toast_reset"],
        "toast_card_saved": t["toast_card_saved"],
        "lbl_ready": t["lbl_ready"],
        "lbl_all_span": t["lbl_all_span"],
        "lbl_age_range": t["lbl_age_range"],
        "lbl_awaiting": t["lbl_awaiting"],
        "lbl_enter_year_short": t["lbl_enter_year_short"],
        "lbl_none_yet": t["lbl_none_yet"],
        "lbl_milestone_prompt": t["lbl_milestone_prompt"],
    }
    raw = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    return f"""  <script id="i18n-data" type="application/json">{raw}</script>
  <script>window.__GEN_I18N=JSON.parse(document.getElementById("i18n-data").textContent);</script>"""


def mobile_sticky_and_toast(t):
    return f"""    <div id="mobile-sticky-bar" aria-live="polite">
      <span id="sticky-info">{esc(t['sticky_prompt'])}</span>
      <button id="sticky-copy-btn" type="button">{esc(t['btn_copy_result'])}</button>
    </div>
    <div id="toast" role="status" aria-live="polite" hidden></div>"""


def gen_studio_shell_html(t, context_pill=None):
    pill_html = ""
    if context_pill:
        pill_html = f'      <div id="cohort-context-pill" class="cohort-context-pill">{esc(context_pill)}</div>\n'

    return f"""    <section id="tool-shell" aria-label="{esc(t['brand_name'])}">
{pill_html}      <div class="studio-input-grid">
        <div class="field-group">
          <label class="field-label" for="gen-year-input">{esc(t['lbl_birth_year'])}</label>
          <input id="gen-year-input" class="studio-input" type="text" inputmode="text" placeholder="{esc(t['year_placeholder'])}" value="" aria-label="{esc(t['lbl_birth_year'])}">
          <small class="field-hint">{esc(t['year_hint'])}</small>
        </div>
        <div class="field-group">
          <span class="field-label">{esc(t['lbl_framework'])}</span>
          <div class="framework-tabs" role="group" aria-label="{esc(t['lbl_framework'])}">
            <button id="btn-fw-pew" class="seg-btn is-active" type="button" data-framework="pew" aria-pressed="true">{esc(t['fw_pew'])}</button>
            <button id="btn-fw-mccrindle" class="seg-btn" type="button" data-framework="mccrindle" aria-pressed="false">{esc(t['fw_mccrindle'])}</button>
            <button id="btn-fw-census" class="seg-btn" type="button" data-framework="census" aria-pressed="false">{esc(t['fw_census'])}</button>
          </div>
        </div>
      </div>
      <div id="gen-error-box" class="field-error" role="alert" hidden></div>

      <div class="pill-row">
        <span class="pill-label">{esc(t['lbl_presets'])}</span>
        <div id="gen-presets" class="pill-group">
          <button class="pill-btn" type="button" data-year-preset="1964">{esc(t['preset_1964'])}</button>
          <button class="pill-btn" type="button" data-year-preset="1972">{esc(t['preset_1972'])}</button>
          <button class="pill-btn" type="button" data-year-preset="1980">{esc(t['preset_1980'])}</button>
          <button class="pill-btn" type="button" data-year-preset="1996">{esc(t['preset_1996'])}</button>
          <button class="pill-btn" type="button" data-year-preset="1997">{esc(t['preset_1997'])}</button>
          <button class="pill-btn" type="button" data-year-preset="2005">{esc(t['preset_2005'])}</button>
          <button class="pill-btn" type="button" data-year-preset="2012">{esc(t['preset_2012'])}</button>
          <button class="pill-btn" type="button" data-year-preset="2025">{esc(t['preset_2025'])}</button>
        </div>
      </div>

      <div class="result-board">
        <div class="kpi-grid">
          <div class="kpi-card is-primary">
            <span class="kpi-label">{esc(t['kpi_primary'])}</span>
            <span id="res-primary-gen" class="kpi-val">{esc(t['lbl_ready'])}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">{esc(t['kpi_span'])}</span>
            <span id="res-span" class="kpi-val">{esc(t['lbl_all_span'])}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">{esc(t['kpi_age_now'])}</span>
            <span id="res-age-now" class="kpi-val">{esc(t['lbl_age_range'])}</span>
          </div>
        </div>

        <div id="res-cusp-banner" class="cusp-banner">
          <span class="cusp-eyebrow">{esc(t['cusp_label'])}</span>
          <span id="res-cusp-badge" class="cusp-badge">{esc(t['lbl_awaiting'])}</span>
          <p id="res-cusp-note" class="cusp-note">{esc(t['ready_prompt'])}</p>
        </div>

        <div class="progress-wrap">
          <div class="progress-head">
            <span>{esc(t['lbl_pos_bar'])}</span>
            <strong id="pos-progress-label">0%</strong>
          </div>
          <div class="progress-track">
            <div id="pos-progress-fill" class="progress-fill"></div>
          </div>
        </div>

        <div class="verdict-grid">
          <div class="verdict-item">
            <span class="verdict-k">{esc(t['lbl_pew_verdict'])}</span>
            <span id="verdict-pew" class="verdict-v">{esc(t['lbl_enter_year_short'])}</span>
          </div>
          <div class="verdict-item">
            <span class="verdict-k">{esc(t['lbl_mc_verdict'])}</span>
            <span id="verdict-mccrindle" class="verdict-v">{esc(t['lbl_enter_year_short'])}</span>
          </div>
          <div class="verdict-item">
            <span class="verdict-k">{esc(t['lbl_cusp_verdict'])}</span>
            <span id="verdict-cusp" class="verdict-v">{esc(t['lbl_none_yet'])}</span>
          </div>
          <div class="verdict-item">
            <span class="verdict-k">{esc(t['lbl_cohort_span'])}</span>
            <span id="verdict-cohort-span" class="verdict-v">{esc(t['lbl_enter_year_short'])}</span>
          </div>
        </div>

        <div class="milestone-strip">
          <strong>{esc(t['lbl_formative_era'])}</strong> <span id="res-milestone-tag">{esc(t['lbl_milestone_prompt'])}</span>
        </div>
      </div>

      <div class="action-bar">
        <div class="action-group">
          <button id="btn-copy-result" class="btn-primary" type="button">{esc(t['btn_copy_result'])}</button>
          <button id="btn-download-card" class="btn-secondary" type="button">{esc(t['btn_download_card'])}</button>
          <button id="btn-share-link" class="btn-ghost" type="button">{esc(t['btn_share_link'])}</button>
        </div>
        <button id="btn-reset-all" class="btn-ghost" type="button">{esc(t['btn_reset'])}</button>
      </div>
    </section>"""


def chart_shell_html():
    return """    <section id="tool-shell" aria-label="Interactive Generation Chart">
      <div class="tool-toolbar">
        <div class="framework-tabs" id="chart-fw-tabs" role="group" aria-label="Research Framework">
          <button class="seg-btn is-active" type="button" data-chart-fw="pew" aria-pressed="true">Pew Research</button>
          <button class="seg-btn" type="button" data-chart-fw="mccrindle" aria-pressed="false">McCrindle</button>
          <button class="seg-btn" type="button" data-chart-fw="census" aria-pressed="false">US Census / Historical</button>
        </div>
        <div class="tool-filter-row">
          <input id="chart-filter-input" class="studio-input" type="text" placeholder="Filter generation, year (e.g. 1997), or cusp..." aria-label="Filter generation chart">
          <button id="btn-chart-csv" class="btn-secondary" type="button">Export CSV</button>
        </div>
      </div>
      <div class="pill-row" style="margin-top:0;margin-bottom:10px;">
        <span id="chart-count-badge" class="cusp-badge">8 cohorts (PEW)</span>
        <span id="chart-selected-summary" class="field-hint" style="margin:0;">Click any generation row below to inspect its defining traits.</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Generation</th>
              <th>Birth Span</th>
              <th>2026 Age Range</th>
              <th>Pew vs McCrindle</th>
              <th>Cusp Overlaps</th>
              <th>Formative Era</th>
            </tr>
          </thead>
          <tbody id="chart-tbody"></tbody>
        </table>
      </div>
    </section>"""


def quiz_shell_html():
    return """    <section id="tool-shell" aria-label="Generation Quiz">
      <div class="quiz-progress-box">
        <div class="progress-head">
          <span>Quiz Completion</span>
          <strong id="quiz-progress-text">0 of 10 answered</strong>
        </div>
        <div class="progress-track">
          <div id="quiz-progress-fill" class="progress-fill"></div>
        </div>
      </div>

      <div id="quiz-questions-list" class="quiz-list"></div>

      <div id="quiz-result-card" class="quiz-result-card" hidden>
        <div class="cusp-eyebrow">Your Cultural Generation Match</div>
        <h2 id="quiz-top-cohort" style="margin:6px 0 4px;">-</h2>
        <span id="quiz-archetype-badge" class="cusp-badge">-</span>
        <div id="quiz-affinity-bars" class="affinity-bars"></div>
        <p id="quiz-explanation" style="margin:0 0 14px;"></p>
        <div class="action-group">
          <button id="btn-quiz-png" class="btn-secondary" type="button">Download PNG Quiz Card</button>
          <button id="btn-quiz-copy" class="btn-primary" type="button">Copy Quiz Result</button>
          <button id="btn-quiz-reset" class="btn-ghost" type="button">Reset Quiz</button>
        </div>
      </div>
    </section>"""


def cusp_shell_html():
    return """    <section id="tool-shell" aria-label="Cusp Generations Analyzer">
      <div class="studio-input-grid">
        <div class="field-group">
          <label class="field-label" for="cusp-year-input">Enter Birth Year or Date (1901 to 2039)</label>
          <input id="cusp-year-input" class="studio-input" type="text" placeholder="e.g. 1980, 1996, or 2012" value="">
          <small class="field-hint">Flags Generation Jones, Xennial, Zillennial, Zalpha, and Pew vs McCrindle splits.</small>
        </div>
        <div class="field-group">
          <span class="field-label">Quick Boundary Split Pills</span>
          <div id="cusp-boundary-pills" class="pill-group">
            <button class="pill-btn" type="button" data-cusp-year="1964">1964 (Gen Jones)</button>
            <button class="pill-btn" type="button" data-cusp-year="1980">1980 (Xennial)</button>
            <button class="pill-btn" type="button" data-cusp-year="1996">1996 (Zillennial)</button>
            <button class="pill-btn" type="button" data-cusp-year="2012">2012 (Zalpha)</button>
            <button class="pill-btn" type="button" data-cusp-year="1958">1958</button>
            <button class="pill-btn" type="button" data-cusp-year="1978">1978</button>
            <button class="pill-btn" type="button" data-cusp-year="1995">1995</button>
            <button class="pill-btn" type="button" data-cusp-year="2011">2011</button>
          </div>
        </div>
      </div>
      <div id="cusp-error-box" class="field-error" role="alert" hidden></div>

      <div class="result-board">
        <div class="kpi-grid">
          <div class="kpi-card is-primary">
            <span class="kpi-label">Micro-Generation Verdict</span>
            <span id="cusp-name-out" class="kpi-val">Enter a birth year</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Cusp / Cohort Span</span>
            <span id="cusp-span-out" class="kpi-val">-</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Pew vs McCrindle Split?</span>
            <span id="cusp-split-out" class="kpi-val">-</span>
          </div>
        </div>

        <div class="cusp-banner">
          <span class="cusp-eyebrow">Cusp Reasoning</span>
          <span id="cusp-verdict-badge" class="cusp-badge">Awaiting Year</span>
          <p id="cusp-reason-out" class="cusp-note">Test boundary years like 1964, 1980, 1996, or 2012 to compare Pew vs McCrindle overlap.</p>
        </div>

        <div class="verdict-grid">
          <div class="verdict-item"><span class="verdict-k">Pew Research</span><span id="cusp-pew-out" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">McCrindle</span><span id="cusp-mc-out" class="verdict-v">-</span></div>
          <div class="verdict-item" style="grid-column:span 2;"><span class="verdict-k">Formative Era &amp; 2026 Age</span><span id="cusp-markers-out" class="verdict-v">-</span></div>
        </div>
      </div>

      <div class="action-bar">
        <button id="btn-cusp-copy" class="btn-primary" type="button">Copy Cusp Report</button>
        <button id="btn-cusp-reset" class="btn-ghost" type="button">Reset</button>
      </div>
    </section>"""


def family_shell_html():
    return """    <section id="tool-shell" aria-label="Family Generation Comparator">
      <div class="tool-toolbar">
        <div id="family-fw-tabs" class="framework-tabs" role="group" aria-label="Research Framework">
          <button class="seg-btn is-active" type="button" data-family-fw="pew" aria-pressed="true">Pew Research</button>
          <button class="seg-btn" type="button" data-family-fw="mccrindle" aria-pressed="false">McCrindle</button>
          <button class="seg-btn" type="button" data-family-fw="census" aria-pressed="false">US Census</button>
        </div>
        <div id="family-presets" class="pill-group">
          <button class="pill-btn" type="button" data-family-preset="3gen">3-Gen Family</button>
          <button class="pill-btn" type="button" data-family-preset="4gen">4-Gen Reunion</button>
          <button class="pill-btn" type="button" data-family-preset="workplace">Workplace Team</button>
          <button class="pill-btn" type="button" data-family-preset="siblings">Sibling Cusp Check</button>
        </div>
      </div>

      <div id="family-rows-list" class="family-rows"></div>
      <div id="family-error-box" class="field-error" role="alert" hidden></div>

      <div class="action-bar">
        <div class="action-group">
          <button id="btn-family-add" class="btn-secondary" type="button">+ Add Person (Max 8)</button>
          <button id="btn-family-compare" class="btn-primary" type="button">Compare Group</button>
          <button id="btn-family-copy" class="btn-ghost" type="button">Copy Family Summary</button>
        </div>
        <button id="btn-family-reset" class="btn-ghost" type="button">Reset</button>
      </div>

      <div class="result-board">
        <div class="cusp-banner is-cusp" style="margin-top:0;">
          <span class="cusp-eyebrow">Cross-Generation Verdict</span>
          <p id="family-verdict-banner" class="cusp-note" style="font-weight:700;">-</p>
        </div>
        <div class="kpi-grid" style="margin-top:12px;">
          <div class="kpi-card is-primary"><span class="kpi-label">Eldest to Youngest Span</span><span id="family-max-gap" class="kpi-val">-</span></div>
          <div class="kpi-card"><span class="kpi-label">Smallest Adjacent Gap</span><span id="family-min-gap" class="kpi-val">-</span></div>
          <div class="kpi-card"><span class="kpi-label">Generations Represented</span><span id="family-cross-count" class="kpi-val">-</span></div>
        </div>
        <div id="family-timeline-grid" class="family-timeline-grid"></div>
        <div class="table-wrap" style="margin-top:14px;">
          <table>
            <thead>
              <tr><th>Older Member</th><th>Younger Member</th><th>Age Gap</th><th>Cohort Pairing</th></tr>
            </thead>
            <tbody id="family-gaps-tbody"></tbody>
          </table>
        </div>
      </div>
    </section>"""


def byyear_shell_html():
    return """    <section id="tool-shell" aria-label="Generations by Birth Year 1920 to 2026">
      <div class="tool-toolbar">
        <div class="tool-filter-row">
          <input id="byyear-search-input" class="studio-input" type="text" placeholder="Search birth year (e.g. 1996, 2025) or cohort..." aria-label="Search birth year table">
          <select id="byyear-cohort-filter" class="studio-select" style="max-width:210px;" aria-label="Filter by cohort">
            <option value="all">All Cohorts (1920 to 2026)</option>
            <option value="genbeta">Gen Beta (2025 to 2026)</option>
            <option value="genalpha">Gen Alpha (2010 to 2024)</option>
            <option value="genz">Gen Z (1995 to 2012)</option>
            <option value="millennial">Millennials (1980 to 1996)</option>
            <option value="genx">Gen X (1965 to 1980)</option>
            <option value="boomer">Baby Boomers (1946 to 1964)</option>
            <option value="silent">Silent (1928 to 1945)</option>
            <option value="greatest">Greatest (1920 to 1927)</option>
          </select>
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.86rem;font-weight:700;cursor:pointer;">
          <input id="byyear-split-only" type="checkbox"> Split Years Only (6)
        </label>
      </div>

      <div id="byyear-inspector-card" class="byyear-inspector-card">
        <div class="action-bar" style="margin-top:0;margin-bottom:10px;">
          <div>
            <span class="cusp-eyebrow">Selected Single-Year Profile</span>
            <h2 id="byyear-ins-year" style="margin:2px 0 0;">Birth Year 1997</h2>
          </div>
          <button id="btn-byyear-copy" class="btn-primary" type="button">Copy Selected Year Summary</button>
        </div>
        <div class="verdict-grid">
          <div class="verdict-item"><span class="verdict-k">2026 Age Range</span><span id="byyear-ins-age" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">Pew Research</span><span id="byyear-ins-pew" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">McCrindle</span><span id="byyear-ins-mc" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">US Census</span><span id="byyear-ins-census" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">Cusp / Split Tag</span><span id="byyear-ins-cusp" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">Cohort Position</span><span id="byyear-ins-progress" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">Nearest Boundary</span><span id="byyear-ins-boundary" class="verdict-v">-</span></div>
          <div class="verdict-item"><span class="verdict-k">Cultural Context</span><span id="byyear-ins-milestone" class="verdict-v">-</span></div>
        </div>
      </div>

      <div class="pill-row" style="margin-top:0;margin-bottom:10px;">
        <span id="byyear-count-badge" class="cusp-badge">107 of 107 birth years (1920 to 2026)</span>
        <span class="field-hint" style="margin:0;">Click any row below to inspect its full generational distance breakdown.</span>
      </div>

      <div class="table-wrap" style="max-height:520px;overflow-y:auto;">
        <table>
          <thead>
            <tr><th>Birth Year</th><th>2026 Age</th><th>Pew Research</th><th>McCrindle</th><th>Cusp / Split Status</th></tr>
          </thead>
          <tbody id="byyear-tbody"></tbody>
        </table>
      </div>
    </section>"""


def quick_howto_html(h2, s1t, s1p, s2t, s2p, s3t, s3p):
    return f"""    <section class="howto-section">
      <h2>{esc(h2)}</h2>
      <div class="howto-grid">
        <div class="howto-step"><h3>{esc(s1t)}</h3><p>{esc(s1p)}</p></div>
        <div class="howto-step"><h3>{esc(s2t)}</h3><p>{esc(s2p)}</p></div>
        <div class="howto-step"><h3>{esc(s3t)}</h3><p>{esc(s3p)}</p></div>
      </div>
    </section>"""


def tool_graph_jsonld(page_url, title, desc, faqs, steps, crumbs):
    graph = [
        {
            "@type": "WebApplication",
            "name": title,
            "url": page_url,
            "description": desc,
            "applicationCategory": "ReferenceApplication",
            "operatingSystem": "Any",
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
            "featureList": [
                "Instant generation lookup from 1901 to 2039 across Pew Research, McCrindle, and US Census",
                "Named micro-generation cusp detection for Generation Jones, Xennials, Zillennials, and Zalphas",
                "Generation Alpha (2013 to 2024) and Generation Beta (2025 to 2039) support",
                "10-question cultural generation quiz, 2-to-8 person family comparator, and 1920 to 2026 single-year inspector",
                "100% client-side HTML5 canvas PNG generation card and CSV export",
            ],
        },
        {
            "@type": "HowTo",
            "name": title,
            "step": [
                {"@type": "HowToStep", "position": i + 1, "name": s_title, "text": s_text}
                for i, (s_title, s_text) in enumerate(steps)
            ],
        },
        {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": name, "item": url}
                for i, (name, url) in enumerate(crumbs)
            ],
        },
        {
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": q,
                    "acceptedAnswer": {"@type": "Answer", "text": a},
                }
                for q, a in faqs
            ],
        },
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")


def faq_section_html(h2, faqs):
    items = "\n".join(
        f'      <details class="faq-item"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>'
        for q, a in faqs
    )
    return f"""    <section class="faq-section">
      <h2>{esc(h2)}</h2>
{items}
    </section>"""


def split_cards_html(t):
    cards = [
        ("/generation-chart/", t["nav_chart"], t["card_chart_p"]),
        ("/generation-quiz/", t["nav_quiz"], t["card_quiz_p"]),
        ("/cusp-generations/", t["nav_cusp"], t["card_cusp_p"]),
        ("/family-generation-comparator/", t["nav_family"], t["card_family_p"]),
        ("/generations-by-birth-year/", t["nav_years"], t["card_years_p"]),
        ("/gen-beta-years/", t["nav_beta"], t["card_beta_p"]),
        ("/gen-alpha-years/", t["nav_alpha"], t["card_alpha_p"]),
        ("/gen-z-years/", t["nav_genz"], t["card_genz_p"]),
        ("/millennial-years/", t["nav_millennial"], t["card_millennial_p"]),
        ("/gen-x-years/", t["nav_genx"], t["card_genx_p"]),
        ("/baby-boomers-years/", t["nav_boomer"], t["card_boomer_p"]),
    ]
    html_cards = []
    for href, heading, desc in cards:
        html_cards.append(
            f"""      <a class="split-card" href="{href}">
        <div><h3>{esc(heading)}</h3><p>{esc(desc)}</p></div>
        <span class="split-card-cta">{esc(t['card_open'])} &rarr;</span>
      </a>"""
        )
    return "    <section class=\"split-cards-grid\">\n" + "\n".join(html_cards) + "\n    </section>"


def render_home_or_locale(code, dir_attr, t):
    page_url = f"{BASE}/" if code == "en" else f"{BASE}/{code}/"
    faqs = [(t[f"q{i}"], t[f"a{i}"]) for i in range(1, 11)]
    steps = [(t["step1_t"], t["step1_p"]), (t["step2_t"], t["step2_p"]), (t["step3_t"], t["step3_p"])]
    crumbs = [(t["brand_name"], page_url)]
    schema_json = tool_graph_jsonld(page_url, t["title"], t["description"], faqs, steps, crumbs)

    table_rows = []
    for i in range(1, 9):
        table_rows.append(
            f"            <tr><td><strong>{esc(t[f'tbl_g{i}_n'])}</strong></td>"
            f"<td>{esc(t[f'tbl_g{i}_p'])}</td>"
            f"<td>{esc(t[f'tbl_g{i}_m'])}</td>"
            f"<td>{esc(t[f'tbl_g{i}_a'])}</td>"
            f"<td>{esc(t[f'tbl_g{i}_t'])}</td></tr>"
        )

    return f"""<!DOCTYPE html>
<html lang="{code}" dir="{dir_attr}" data-theme="day">
<head>
{head_common_html(t['title'], t['description'], page_url, is_multilang=True)}
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
{header_html(active='home', selected_lang=code, t=t, is_tool=True)}
  <main id="main-content" class="container" data-page-mode="studio">
    <section class="hero-section">
      <div class="hero-top">
        <h1>{esc(t['h1'])}</h1>
        <p class="hero-sub">{esc(t['subtitle'])}</p>
      </div>
{gen_studio_shell_html(t)}
    </section>

{quick_howto_html(t['howto_h2'], t['step1_t'], t['step1_p'], t['step2_t'], t['step2_p'], t['step3_t'], t['step3_p'])}

    <section class="trust-grid">
      <div class="trust-card"><h3>{esc(t['trust1_t'])}</h3><p>{esc(t['trust1_p'])}</p></div>
      <div class="trust-card"><h3>{esc(t['trust2_t'])}</h3><p>{esc(t['trust2_p'])}</p></div>
      <div class="trust-card"><h3>{esc(t['trust3_t'])}</h3><p>{esc(t['trust3_p'])}</p></div>
    </section>

{split_cards_html(t)}

    <article class="article-wrap">
      <p>{esc(t['intro_p'])}</p>

      <h2>{esc(t['art_s1_h2'])}</h2>
      <p>{esc(t['art_s1_p1'])}</p>
      <p>{esc(t['art_s1_p2'])}</p>

      <h2>{esc(t['art_s2_h2'])}</h2>
      <p>{esc(t['art_s2_p1'])}</p>
      <p>{esc(t['art_s2_p2'])}</p>

      <h2>{esc(t['art_s3_h2'])}</h2>
      <p>{esc(t['art_s3_p1'])}</p>
      <p>{esc(t['art_s3_p2'])}</p>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{esc(t['tbl_h_gen'])}</th>
              <th>{esc(t['tbl_h_pew'])}</th>
              <th>{esc(t['tbl_h_mc'])}</th>
              <th>{esc(t['tbl_h_age'])}</th>
              <th>{esc(t['tbl_h_tech'])}</th>
            </tr>
          </thead>
          <tbody>
{chr(10).join(table_rows)}
          </tbody>
        </table>
      </div>

      <h2>{esc(t['art_s4_h2'])}</h2>
      <p>{esc(t['art_s4_p1'])}</p>
      <p>{esc(t['art_s4_p2'])}</p>

      <h2>{esc(t['art_s5_h2'])}</h2>
      <p>{esc(t['art_s5_p1'])}</p>
      <p>{esc(t['art_s5_p2'])}</p>
    </article>

{faq_section_html(t['faq_h2'], faqs)}
{mobile_sticky_and_toast(t)}
  </main>
{footer_html(t)}
{i18n_data_html(t)}
  <script src="/assets/js/gen-engine.js?v={ASSET_VER}" defer></script>
  <script src="/assets/js/gen-ui.js?v={ASSET_VER}" defer></script>
  <script>if("serviceWorker"in navigator){{window.addEventListener("load",function(){{navigator.serviceWorker.register("/sw.js").catch(function(){{}});}});}}</script>
</body>
</html>
"""


def render_split_page(spec, en_t):
    slug = spec["slug"]
    page_mode = spec["page_mode"]
    page_url = f"{BASE}/{slug}/"
    steps = [
        (spec["step1_t"], spec["step1_p"]),
        (spec["step2_t"], spec["step2_p"]),
        (spec["step3_t"], spec["step3_p"]),
    ]
    crumbs = [(BRAND_NAME, f"{BASE}/"), (spec["h1"], page_url)]
    schema_json = tool_graph_jsonld(page_url, spec["title"], spec["description"], spec["faqs"], steps, crumbs)

    if page_mode == "chart":
        shell = chart_shell_html()
    elif page_mode == "quiz":
        shell = quiz_shell_html()
    elif page_mode == "cusp":
        shell = cusp_shell_html()
    elif page_mode == "family":
        shell = family_shell_html()
    elif page_mode == "byyear":
        shell = byyear_shell_html()
    else:
        shell = gen_studio_shell_html(en_t, context_pill=spec.get("context_pill"))

    sections_html = []
    for sec in spec["sections"]:
        sections_html.append(f'      <h2>{esc(sec["h2"])}</h2>')
        for p in sec["paragraphs"]:
            sections_html.append(f"      <p>{esc(p)}</p>")
        if "table" in sec:
            tbl = sec["table"]
            ths = "".join(f"<th>{esc(h)}</th>" for h in tbl["headers"])
            trs = "\n".join(
                "            <tr>" + "".join(f"<td>{esc(c)}</td>" for c in row) + "</tr>"
                for row in tbl["rows"]
            )
            sections_html.append(
                f'      <div class="table-wrap">\n        <table>\n          <thead><tr>{ths}</tr></thead>\n          <tbody>\n{trs}\n          </tbody>\n        </table>\n      </div>'
            )

    return f"""<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="day">
<head>
{head_common_html(spec['title'], spec['description'], page_url, is_multilang=False)}
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
{header_html(active=page_mode, selected_lang='en', t=en_t, is_tool=True)}
  <main id="main-content" class="container" data-page-mode="{page_mode}">
    <section class="hero-section">
      <div class="hero-top">
        <h1>{esc(spec['h1'])}</h1>
        <p class="hero-sub">{esc(spec['subtitle'])}</p>
      </div>
{shell}
    </section>

{quick_howto_html(spec['howto_h2'], spec['step1_t'], spec['step1_p'], spec['step2_t'], spec['step2_p'], spec['step3_t'], spec['step3_p'])}

    <article class="article-wrap">
      <p>{esc(spec['intro_p'])}</p>
{chr(10).join(sections_html)}
    </article>

{faq_section_html(spec.get('faq_h2') or f"Frequently Asked Questions: {en_t[spec['nav_key']]}", spec['faqs'])}
{mobile_sticky_and_toast(en_t)}
  </main>
{footer_html(en_t)}
{i18n_data_html(en_t)}
  <script src="/assets/js/gen-engine.js?v={ASSET_VER}" defer></script>
  <script src="/assets/js/gen-ui.js?v={ASSET_VER}" defer></script>
  <script>if("serviceWorker"in navigator){{window.addEventListener("load",function(){{navigator.serviceWorker.register("/sw.js").catch(function(){{}});}});}}</script>
</body>
</html>
"""


def render_legal_page(spec, en_t):
    slug = spec["slug"]
    page_url = f"{BASE}/{slug}/"
    graph = []
    if slug == "about":
        graph.append({
            "@type": "AboutPage",
            "name": spec["title"],
            "url": page_url,
            "dateModified": LAST_UPDATED_ISO,
        })
        graph.append({
            "@type": "Person",
            "name": "Akshay Pimple",
            "url": "https://akshaypimple8805.github.io/",
            "sameAs": ["https://github.com/akshaypimple8805", "https://akshaypimple8805.github.io/"],
            "jobTitle": "Independent Software Engineer",
        })
        graph.append({
            "@type": "Organization",
            "name": BRAND_NAME,
            "url": f"{BASE}/",
            "logo": f"{BASE}/assets/img/icon-512.png",
        })
    else:
        graph.append({
            "@type": "WebPage",
            "name": spec["title"],
            "url": page_url,
            "dateModified": LAST_UPDATED_ISO,
        })
    graph.append({
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": BRAND_NAME, "item": f"{BASE}/"},
            {"@type": "ListItem", "position": 2, "name": spec["title"], "item": page_url},
        ],
    })
    schema_json = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")

    contact_script = ""
    if slug == "contact":
        contact_script = f"""  <script>
    (function(){{
      var copyBtn=document.getElementById("btn-copy-email");
      var copyStat=document.getElementById("copy-email-status");
      if(copyBtn){{
        copyBtn.addEventListener("click",function(){{
          if(navigator.clipboard&&navigator.clipboard.writeText){{
            navigator.clipboard.writeText("{CONTACT_EMAIL}").then(function(){{
              if(copyStat)copyStat.textContent="Copied {CONTACT_EMAIL} to clipboard.";
            }});
          }}
        }});
      }}
      var form=document.getElementById("contact-form");
      var stat=document.getElementById("cf-status");
      if(form){{
        form.addEventListener("submit",function(e){{
          e.preventDefault();
          var n=(document.getElementById("cf-name").value||"").trim();
          var tp=(document.getElementById("cf-topic").value||"Feedback").trim();
          var m=(document.getElementById("cf-msg").value||"").trim();
          var subj=encodeURIComponent("[WhatGenerationAmI] "+tp+" from "+n);
          var body=encodeURIComponent("Name: "+n+"\\nTopic: "+tp+"\\n\\n"+m);
          if(stat)stat.textContent="Opening your email client to send to {CONTACT_EMAIL}...";
          window.location.href="mailto:{CONTACT_EMAIL}?subject="+subj+"&body="+body;
        }});
      }}
    }})();
  </script>"""

    return f"""<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="day">
<head>
{head_common_html(spec['title'], spec['description'], page_url, is_multilang=False)}
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
{header_html(active=slug, selected_lang='en', t=en_t, is_tool=False)}
  <main id="main-content" class="container legal-main" data-page-mode="legal">
{spec['body']}
  </main>
{footer_html(en_t)}
{contact_script}
  <script src="/assets/js/gen-engine.js?v={ASSET_VER}" defer></script>
  <script src="/assets/js/gen-ui.js?v={ASSET_VER}" defer></script>
  <script>if("serviceWorker"in navigator){{window.addEventListener("load",function(){{navigator.serviceWorker.register("/sw.js").catch(function(){{}});}});}}</script>
</body>
</html>
"""


def render_sw_js():
    return f"""const CACHE_NAME = "wgacalc-{ASSET_VER}";
const PRECACHE = [
  "/",
  "/styles.css?v={ASSET_VER}",
  "/assets/js/gen-engine.js?v={ASSET_VER}",
  "/assets/js/gen-ui.js?v={ASSET_VER}",
  "/manifest.webmanifest"
];

self.addEventListener("install", (event) => {{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
}});

self.addEventListener("activate", (event) => {{
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
}});

self.addEventListener("fetch", (event) => {{
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isVersionedAsset =
    url.search.includes("v=") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname.endsWith(".webmanifest");

  if (isVersionedAsset && event.request.mode !== "navigate") {{
    event.respondWith(
      caches.match(event.request).then((cached) => {{
        if (cached) return cached;
        return fetch(event.request).then((res) => {{
          if (res && res.status === 200) {{
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }}
          return res;
        }});
      }})
    );
    return;
  }}

  event.respondWith(
    fetch(event.request)
      .then((res) => {{
        if (res && res.status === 200) {{
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }}
        return res;
      }})
      .catch(() => caches.match(event.request))
  );
}});
"""


def render_root_infra(urls):
    write_file("CNAME", f"{DOMAIN}\n")
    write_file("ads.txt", f"google.com, {ADSENSE_PUB}, DIRECT, f08c47fec0942fa0\n")
    write_file(
        "robots.txt",
        "\n".join([
            "User-agent: *",
            "Allow: /",
            "",
            "User-agent: GPTBot",
            "Allow: /",
            "",
            "User-agent: OAI-SearchBot",
            "Allow: /",
            "",
            "User-agent: ChatGPT-User",
            "Allow: /",
            "",
            "User-agent: PerplexityBot",
            "Allow: /",
            "",
            "User-agent: ClaudeBot",
            "Allow: /",
            "",
            "User-agent: Google-Extended",
            "Allow: /",
            "",
            "User-agent: Applebot-Extended",
            "Allow: /",
            "",
            f"Sitemap: {BASE}/sitemap.xml",
            "",
        ]),
    )
    write_file(
        "llms.txt",
        f"""# {BRAND_NAME} ({BASE}/)

> 100% client-side birth-year generation calculator (1901 to 2039), Pew Research vs McCrindle vs US Census framework switcher, named micro-generation cusp detector, cultural mindset quiz, family comparator, and 74-language portal.

## Core Tools & Cohort References
- [What Generation Am I Calculator]({BASE}/): Birth-year lookup (1901 to 2039), 2026 age brackets, Pew vs McCrindle vs Census comparison, Generation Jones/Xennial/Zillennial/Zalpha cusp detection, and PNG Generation Card export.
- [Generation Chart]({BASE}/generation-chart/): Filterable 1901 to 2039 timeline matrix with Pew vs McCrindle comparison and CSV download.
- [Generation Quiz]({BASE}/generation-quiz/): 10-question cultural mindset quiz with weighted affinity bars and PNG Quiz Card export.
- [Cusp Generations Calculator]({BASE}/cusp-generations/): Dedicated analyzer for Generation Jones (1954 to 1965), Xennials (1977 to 1983), Zillennials (1993 to 1998), and Zalphas (2010 to 2013).
- [Family & Team Generation Comparator]({BASE}/family-generation-comparator/): Compare 2 to 8 birth years sorted eldest to youngest with adjacent age gaps and cross-generation insights.
- [Generations by Birth Year (1920 to 2026)]({BASE}/generations-by-birth-year/): Searchable 107-year single-year table with boundary distance inspector.
- [Gen Beta Years (2025 to 2039)]({BASE}/gen-beta-years/): Birth years, 2026 ages, and AI-era milestones for Generation Beta.
- [Gen Alpha Years]({BASE}/gen-alpha-years/): 2013 to 2024 (Pew alignment) vs 2010 to 2024 (McCrindle), Zalpha cusp, and 2026 ages.
- [Gen Z Years (1997 to 2012)]({BASE}/gen-z-years/): Exact birth years, 14 to 29 age span in 2026, Zillennials, and cutoff facts.
- [Millennial Years (1981 to 1996)]({BASE}/millennial-years/): Elder Millennials, 30 to 45 age span in 2026, Xennials, and Zillennials.
- [Gen X Years (1965 to 1980)]({BASE}/gen-x-years/): Latchkey Generation timeline, 46 to 61 age span in 2026, and cusp intersections.
- [Baby Boomers, Silent & Greatest Generations]({BASE}/baby-boomers-years/): 1946 to 1964 Boomers, 1928 to 1945 Silent, 1901 to 1927 Greatest, and Generation Jones.

## Trust & Legal
- Creator: Akshay Pimple (https://akshaypimple8805.github.io/)
- Contact: {CONTACT_EMAIL}
- Privacy: Zero server uploads; all birth-year calculations, quiz scores, and PNG canvas renders stay inside local browser memory.
""",
    )
    write_file("sw.js", render_sw_js())

    sm_entries = []
    for u in urls:
        prio = "1.0" if u == f"{BASE}/" else ("0.9" if any(s in u for s in SPLIT_PAGES) else ("0.4" if any(s in u for s in LEGAL_PAGES) else "0.8"))
        sm_entries.append(f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{LAST_UPDATED_ISO}</lastmod>\n    <priority>{prio}</priority>\n  </url>")
    write_file(
        "sitemap.xml",
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sm_entries)
        + "\n</urlset>\n",
    )


def main():
    parser = argparse.ArgumentParser(description="Build WhatGenerationAmI static site")
    parser.add_argument("--en-only", action="store_true", help="Skip non-English lang/*.json folders even if present")
    args = parser.parse_args()

    en_data = load_json(ROOT / "lang" / "en.json")
    built_urls = []

    home_html = render_home_or_locale("en", "ltr", en_data)
    sanity_check_text(home_html, "index.html", is_html=True)
    write_file("index.html", home_html)
    built_urls.append(f"{BASE}/")

    rendered_locales = 1
    if not args.en_only:
        for code, _, _, is_rtl in WC_LANGUAGES:
            if code == "en":
                continue
            lp = ROOT / "lang" / f"{code}.json"
            if not lp.exists():
                continue
            ldata = load_json(lp)
            merged = dict(en_data)
            merged.update({k: v for k, v in ldata.items() if isinstance(v, str) and v.strip()})
            if any(k not in ldata for k in en_data):
                continue
            dir_attr = "rtl" if (is_rtl or code in RTL_CODES) else "ltr"
            lhtml = render_home_or_locale(code, dir_attr, merged)
            sanity_check_text(lhtml, f"{code}/index.html", is_html=True)
            write_file(f"{code}/index.html", lhtml)
            built_urls.append(f"{BASE}/{code}/")
            rendered_locales += 1

    for slug, spec in SPLIT_PAGES.items():
        shtml = render_split_page(spec, en_data)
        sanity_check_text(shtml, f"{slug}/index.html", is_html=True)
        write_file(f"{slug}/index.html", shtml)
        built_urls.append(f"{BASE}/{slug}/")

    for slug, spec in LEGAL_PAGES.items():
        lhtml = render_legal_page(spec, en_data)
        sanity_check_text(lhtml, f"{slug}/index.html", is_html=True)
        write_file(f"{slug}/index.html", lhtml)
        built_urls.append(f"{BASE}/{slug}/")

    render_root_infra(built_urls)
    print(f"BUILD_SUCCESS locales={rendered_locales} splits={len(SPLIT_PAGES)} legals={len(LEGAL_PAGES)} total_urls={len(built_urls)} asset_ver={ASSET_VER}")


if __name__ == "__main__":
    main()
