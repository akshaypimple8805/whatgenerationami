/* WhatGenerationAmI Studio UI Controller (Zero-CDN Pure Vanilla JS) */
(function () {
  "use strict";

  var THEME_KEY = "gen_theme_v1";
  var NOW_YEAR = 2026;

  function getI18n() {
    if (window.__GEN_I18N && typeof window.__GEN_I18N === "object") {
      return window.__GEN_I18N;
    }
    var el = document.getElementById("i18n-data");
    if (el && el.textContent) {
      try {
        return JSON.parse(el.textContent);
      } catch (e) {
        return {};
      }
    }
    return {};
  }

  var I18N = getI18n();
  function tr(key, fallback) {
    return (I18N && typeof I18N[key] === "string" && I18N[key]) ? I18N[key] : fallback;
  }

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = String(val);
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var toastTimer = null;
  function showToast(msg, isError) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-error", !!isError);
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 3200);
  }

  function copyText(text, okMsg) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(okMsg || tr("toast_copied", "Generation summary copied to clipboard."));
      }).catch(function () {
        showToast(tr("toast_copy_err", "Clipboard permission blocked by browser."), true);
      });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(okMsg || tr("toast_copied", "Generation summary copied to clipboard."));
      } catch (e) {
        showToast(tr("toast_copy_err", "Clipboard permission blocked by browser."), true);
      }
      document.body.removeChild(ta);
    }
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  /* Shared Header: Theme, Start Spotlight, Language Switcher */
  function applyTheme(theme) {
    var isNight = theme === "night";
    document.documentElement.setAttribute("data-theme", isNight ? "night" : "day");
    var sun = document.getElementById("icon-sun");
    var moon = document.getElementById("icon-moon");
    var btn = document.getElementById("theme-toggle");
    if (sun) sun.toggleAttribute("hidden", !isNight);
    if (moon) moon.toggleAttribute("hidden", isNight);
    if (btn) btn.setAttribute("aria-pressed", isNight ? "true" : "false");
  }

  function getFirstInteractiveInput() {
    var mainEl = document.getElementById("main-content");
    var mode = (mainEl && mainEl.getAttribute("data-page-mode")) || "studio";
    var map = {
      chart: "chart-filter-input",
      quiz: "quiz-first-opt",
      cusp: "cusp-year-input",
      family: "family-first-year",
      byyear: "byyear-search-input"
    };
    var id = map[mode] || "gen-year-input";
    return document.getElementById(id) || document.querySelector("#tool-shell input, #tool-shell button");
  }

  function pulseHighlight(el) {
    if (!el) return;
    el.classList.remove("tool-spotlight");
    void el.offsetWidth;
    el.classList.add("tool-spotlight");
    setTimeout(function () {
      el.classList.remove("tool-spotlight");
    }, 1100);
  }

  function landOnResult(targetEl, extraHighlightEl) {
    if (!targetEl) return;
    var header = document.getElementById("site-header");
    var offset = (header ? header.offsetHeight : 76) + 12;
    var top = Math.max(0, targetEl.getBoundingClientRect().top + window.pageYOffset - offset);
    try {
      window.scrollTo({ top: top, behavior: "smooth" });
    } catch (e) {
      window.scrollTo(0, top);
    }
    pulseHighlight(targetEl);
    if (extraHighlightEl && extraHighlightEl !== targetEl) {
      pulseHighlight(extraHighlightEl);
    }
  }

  function focusToolWorkspace() {
    var shell = document.getElementById("tool-shell");
    if (!shell) return false;
    try {
      shell.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      shell.scrollIntoView();
    }
    pulseHighlight(shell);

    var target = getFirstInteractiveInput();
    if (target && typeof target.focus === "function") {
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        target.focus();
      }
    }
    return true;
  }

  function initSharedHeader() {
    var saved = "day";
    try {
      saved = localStorage.getItem(THEME_KEY) || "day";
    } catch (e) {
      saved = "day";
    }
    applyTheme(saved);

    var themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
        var next = cur === "night" ? "day" : "night";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
      });
    }

    var langSel = document.getElementById("lang-switcher");
    if (langSel) {
      langSel.addEventListener("change", function () {
        if (langSel.value) {
          window.location.href = langSel.value;
        }
      });
    }

    var startBtn = document.getElementById("nav-start-btn");
    if (startBtn) {
      startBtn.addEventListener("click", function (e) {
        var shell = document.getElementById("tool-shell");
        if (shell) {
          e.preventDefault();
          focusToolWorkspace();
        }
      });
    }

    if (window.location.hash === "#tool-shell" && document.getElementById("tool-shell")) {
      setTimeout(function () {
        focusToolWorkspace();
      }, 120);
    }
  }

  function updateStickyBar(text, copyPayload) {
    var info = document.getElementById("sticky-info");
    if (info) info.textContent = text;
    var btn = document.getElementById("sticky-copy-btn");
    if (btn) {
      btn.onclick = function () {
        if (!copyPayload) {
          showToast(tr("msg_enter_year", "Enter a valid birth year between 1901 and 2039 first."), true);
          return;
        }
        copyText(copyPayload);
      };
    }
  }

  /* Canvas PNG Helpers */
  function drawEditorialCardBase(ctx, w, h, subtitle) {
    ctx.fillStyle = "#fcfaf5";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 0, w, 12);

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#ddd6c8";
    ctx.lineWidth = 2;
    roundRect(ctx, 40, 40, w - 80, h - 80, 22, true, true);

    ctx.fillStyle = "#1d4ed8";
    roundRect(ctx, 74, 74, 46, 46, 12, true, false);
    ctx.fillStyle = "#93c5fd";
    roundRect(ctx, 82, 84, 18, 6, 3, true, false);
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 86, 94, 24, 6, 3, true, false);
    ctx.fillStyle = "#fbbf24";
    roundRect(ctx, 92, 104, 20, 6, 3, true, false);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 26px Segoe UI, Arial, sans-serif";
    ctx.fillText("WhatGenerationAmI", 134, 104);

    ctx.fillStyle = "#475569";
    ctx.font = "600 17px Segoe UI, Arial, sans-serif";
    ctx.fillText(subtitle, 74, 148);
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = String(text || "").split(/\s+/);
    var line = "";
    var curY = y;
    for (var i = 0; i < words.length; i += 1) {
      var testLine = line ? (line + " " + words[i]) : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
    }
    return curY;
  }

  function downloadGenerationPngCard(res) {
    var canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 560;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawEditorialCardBase(ctx, 1000, 560, "Birth Year & Demographic Cohort Card (" + res.frameworkLabel + ")");

    ctx.fillStyle = "#dbeafe";
    roundRect(ctx, 740, 74, 186, 40, 20, true, false);
    ctx.fillStyle = "#1e3a8a";
    ctx.font = "bold 18px Segoe UI, Arial, sans-serif";
    ctx.fillText("Born " + res.year, 790, 100);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 46px Segoe UI, Arial, sans-serif";
    ctx.fillText(res.name, 74, 222);

    ctx.fillStyle = "#d97706";
    ctx.font = "bold 24px Segoe UI, Arial, sans-serif";
    var cuspText = res.cusp.isCusp ? ("Micro-Generation: " + res.cusp.label) : ("Cohort Span: " + res.spanLabel);
    ctx.fillText(cuspText, 74, 264);

    var boxes = [
      { k: "BIRTH SPAN", v: res.spanLabel },
      { k: "AGE IN 2026", v: res.ageRangeLabel },
      { k: "POSITION", v: res.cohortPositionLabel }
    ];
    for (var i = 0; i < boxes.length; i += 1) {
      var bx = 74 + i * 290;
      ctx.fillStyle = "#f3f0e8";
      ctx.strokeStyle = "#ddd6c8";
      roundRect(ctx, bx, 298, 272, 106, 14, true, true);
      ctx.fillStyle = "#475569";
      ctx.font = "bold 14px Segoe UI, Arial, sans-serif";
      ctx.fillText(boxes[i].k, bx + 16, 328);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 18px Segoe UI, Arial, sans-serif";
      wrapCanvasText(ctx, boxes[i].v, bx + 16, 360, 240, 24);
    }

    ctx.fillStyle = "#475569";
    ctx.font = "600 17px Segoe UI, Arial, sans-serif";
    wrapCanvasText(ctx, "Pew: " + res.verdicts.pew.name + " | McCrindle: " + res.verdicts.mccrindle.name + " | " + res.milestoneTag, 74, 444, 850, 24);

    ctx.fillStyle = "#1d4ed8";
    ctx.font = "bold 16px Segoe UI, Arial, sans-serif";
    ctx.fillText("whatgenerationami.maharashtraboardsolutions.net", 74, 496);

    var a = document.createElement("a");
    a.download = "generation-card-" + res.year + ".png";
    a.href = canvas.toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(tr("toast_card_saved", "Shareable PNG generation card downloaded."));
  }

  function downloadQuizPngCard(quizRes) {
    var canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 560;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawEditorialCardBase(ctx, 1000, 560, "Cultural Mindset & Generation Quiz Profile");

    ctx.fillStyle = "#fef3c7";
    roundRect(ctx, 680, 74, 246, 40, 20, true, false);
    ctx.fillStyle = "#b45309";
    ctx.font = "bold 17px Segoe UI, Arial, sans-serif";
    ctx.fillText(quizRes.topCohort.percentage + "% Top Match", 742, 100);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 44px Segoe UI, Arial, sans-serif";
    ctx.fillText(quizRes.topCohort.name + " (" + quizRes.topCohort.typicalYears + ")", 74, 218);

    ctx.fillStyle = "#1d4ed8";
    ctx.font = "bold 22px Segoe UI, Arial, sans-serif";
    ctx.fillText(quizRes.archetypeBadge, 74, 258);

    var y = 304;
    for (var i = 0; i < quizRes.ranked.length; i += 1) {
      var item = quizRes.ranked[i];
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 16px Segoe UI, Arial, sans-serif";
      ctx.fillText(item.shortName, 74, y);

      ctx.fillStyle = "#ebe6da";
      roundRect(ctx, 210, y - 14, 610, 16, 8, true, false);

      ctx.fillStyle = i === 0 ? "#d97706" : "#1d4ed8";
      var barW = Math.max(8, Math.round((item.percentage / 100) * 610));
      roundRect(ctx, 210, y - 14, barW, 16, 8, true, false);

      ctx.fillStyle = "#475569";
      ctx.font = "bold 16px Segoe UI, Arial, sans-serif";
      ctx.fillText(item.percentage + "%", 840, y);
      y += 34;
    }

    ctx.fillStyle = "#1d4ed8";
    ctx.font = "bold 16px Segoe UI, Arial, sans-serif";
    ctx.fillText("whatgenerationami.maharashtraboardsolutions.net/generation-quiz/", 74, 496);

    var a = document.createElement("a");
    a.download = "generation-quiz-" + quizRes.topCohort.id + ".png";
    a.href = canvas.toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(tr("toast_card_saved", "Shareable PNG generation card downloaded."));
  }

  /* Mode 1: Studio + Cohort Deep-Dive Pages */
  function initStudioMode() {
    var Engine = window.GenCalcEngine;
    if (!Engine) return;

    var yearInput = document.getElementById("gen-year-input");
    var errBox = document.getElementById("gen-error-box");
    var fwButtons = document.querySelectorAll("[data-framework]");
    var presetButtons = document.querySelectorAll("[data-year-preset]");
    var copyBtn = document.getElementById("btn-copy-result");
    var cardBtn = document.getElementById("btn-download-card");
    var shareBtn = document.getElementById("btn-share-link");
    var resetBtn = document.getElementById("btn-reset-all");
    var resultBoard = document.querySelector("#tool-shell .result-board");

    var currentFw = "pew";
    var lastResult = null;

    function buildSummary(res) {
      return (
        "Born " + res.year + ": " + res.name + " (" + res.spanLabel + ", " + res.frameworkLabel + "). " +
        "2026 Age: " + res.ageRangeLabel + ". " +
        "Cusp: " + (res.cusp.isCusp ? res.cusp.label : "Core Cohort") + ". " +
        "Pew: " + res.verdicts.pew.name + " | McCrindle: " + res.verdicts.mccrindle.name + "."
      );
    }

    function setActiveFramework(fw) {
      currentFw = fw;
      for (var i = 0; i < fwButtons.length; i += 1) {
        var isSel = fwButtons[i].getAttribute("data-framework") === fw;
        fwButtons[i].classList.toggle("is-active", isSel);
        fwButtons[i].setAttribute("aria-pressed", isSel ? "true" : "false");
      }
    }

    function resetBoard(showResetToast) {
      lastResult = null;
      if (yearInput) yearInput.value = "";
      if (errBox) {
        errBox.hidden = true;
        errBox.textContent = "";
      }
      for (var i = 0; i < presetButtons.length; i += 1) {
        presetButtons[i].classList.remove("is-active");
      }
      setText("res-primary-gen", tr("lbl_ready", "Ready"));
      setText("res-span", tr("lbl_all_span", "1901 to 2039"));
      setText("res-age-now", tr("lbl_age_range", "0 to 125"));
      setText("res-cusp-badge", tr("lbl_awaiting", "Awaiting Year"));
      setText("res-cusp-note", tr("ready_prompt", "Enter any birth year above or tap a quick boundary pill to see your generation."));
      var banner = document.getElementById("res-cusp-banner");
      if (banner) banner.classList.remove("is-cusp");
      setText("pos-progress-label", "0%");
      var fill = document.getElementById("pos-progress-fill");
      if (fill) fill.style.width = "0%";
      setText("verdict-pew", tr("lbl_enter_year_short", "Enter birth year"));
      setText("verdict-mccrindle", tr("lbl_enter_year_short", "Enter birth year"));
      setText("verdict-cusp", tr("lbl_none_yet", "None yet"));
      setText("verdict-cohort-span", tr("lbl_enter_year_short", "Enter birth year"));
      setText("res-milestone-tag", tr("lbl_milestone_prompt", "Enter any birth year (1901 to 2039) to reveal childhood decade & cultural era."));
      updateStickyBar(tr("sticky_prompt", "Enter birth year above"), null);
      if (showResetToast) showToast(tr("toast_reset", "Calculator cleared."));
    }

    function renderLookup() {
      var raw = yearInput ? yearInput.value.trim() : "";
      if (!raw) {
        resetBoard(false);
        return;
      }
      var res = Engine.lookupGeneration(raw, currentFw, NOW_YEAR);
      if (!res.ok) {
        lastResult = null;
        if (errBox) {
          errBox.textContent = res.error;
          errBox.hidden = false;
        }
        updateStickyBar(tr("sticky_prompt", "Enter birth year above"), null);
        return;
      }

      if (errBox) {
        errBox.hidden = true;
        errBox.textContent = "";
      }
      lastResult = res;

      setText("res-primary-gen", res.name);
      setText("res-span", res.spanLabel);
      setText("res-age-now", res.ageRangeLabel);

      var banner = document.getElementById("res-cusp-banner");
      if (res.cusp.isCusp) {
        if (banner) banner.classList.add("is-cusp");
        setText("res-cusp-badge", res.cusp.label);
        setText("res-cusp-note", res.cusp.reason);
      } else {
        if (banner) banner.classList.remove("is-cusp");
        setText("res-cusp-badge", "Core " + res.shortName);
        setText("res-cusp-note", res.cusp.reason);
      }

      setText("pos-progress-label", res.cohortPositionLabel + " (" + res.percentThrough + "%)");
      var fill = document.getElementById("pos-progress-fill");
      if (fill) fill.style.width = res.percentThrough + "%";

      setText("verdict-pew", res.verdicts.pew.name + " (" + res.verdicts.pew.spanLabel + ")");
      setText("verdict-mccrindle", res.verdicts.mccrindle.name + " (" + res.verdicts.mccrindle.spanLabel + ")");
      setText("verdict-cusp", res.cusp.isCusp ? res.cusp.label : "Core Cohort (Non-Cusp)");
      setText("verdict-cohort-span", res.ageSpanNow.label);
      setText("res-milestone-tag", res.milestoneTag + " | Tech Era: " + res.culturalMarkers.techEra);

      for (var i = 0; i < presetButtons.length; i += 1) {
        var pv = presetButtons[i].getAttribute("data-year-preset");
        presetButtons[i].classList.toggle("is-active", String(res.year) === pv);
      }

      updateStickyBar(res.year + ": " + res.shortName + " (" + res.spanLabel + ")", buildSummary(res));
    }

    if (yearInput) {
      yearInput.addEventListener("input", renderLookup);
      yearInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          renderLookup();
          landOnResult(resultBoard);
        }
      });
    }

    for (var i = 0; i < fwButtons.length; i += 1) {
      fwButtons[i].addEventListener("click", function () {
        var fw = this.getAttribute("data-framework");
        setActiveFramework(fw);
        renderLookup();
        var verdictId = fw === "pew" ? "verdict-pew" : (fw === "mccrindle" ? "verdict-mccrindle" : "");
        var verdictEl = verdictId ? document.getElementById(verdictId) : null;
        var verdictCard = verdictEl ? verdictEl.parentElement : null;
        landOnResult(resultBoard, verdictCard);
        if (!lastResult) {
          showToast(tr("ready_prompt", "Enter any birth year above or tap a quick boundary pill to see your generation."));
        }
      });
    }

    for (var j = 0; j < presetButtons.length; j += 1) {
      presetButtons[j].addEventListener("click", function () {
        var yr = this.getAttribute("data-year-preset");
        if (yearInput) yearInput.value = yr;
        renderLookup();
        landOnResult(resultBoard);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!lastResult) {
          showToast(tr("msg_enter_year", "Enter a valid birth year between 1901 and 2039 first."), true);
          return;
        }
        copyText(buildSummary(lastResult));
      });
    }

    if (cardBtn) {
      cardBtn.addEventListener("click", function () {
        if (!lastResult) {
          showToast(tr("msg_enter_year", "Enter a valid birth year between 1901 and 2039 first."), true);
          return;
        }
        downloadGenerationPngCard(lastResult);
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        if (!lastResult) {
          showToast(tr("msg_enter_year", "Enter a valid birth year between 1901 and 2039 first."), true);
          return;
        }
        var shareUrl = window.location.origin + window.location.pathname + "?year=" + encodeURIComponent(String(lastResult.year)) + "&fw=" + encodeURIComponent(currentFw);
        try {
          window.history.replaceState(null, "", shareUrl);
        } catch (e) {}
        copyText(shareUrl, tr("toast_link_copied", "Shareable generation link copied."));
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (window.location.search) {
          try {
            window.history.replaceState(null, "", window.location.pathname);
          } catch (e) {}
        }
        resetBoard(true);
      });
    }

    /* Check URL ?year= and ?fw= parameters without prefilling cohort pages by default */
    var params = new URLSearchParams(window.location.search);
    var qFw = params.get("fw");
    if (qFw === "pew" || qFw === "mccrindle" || qFw === "census") {
      setActiveFramework(qFw);
    } else {
      setActiveFramework("pew");
    }
    var qYear = params.get("year");
    if (qYear && yearInput) {
      yearInput.value = qYear;
      renderLookup();
    } else {
      resetBoard(false);
    }
  }

  /* Mode 2: Generation Chart (/generation-chart/) */
  function initChartMode() {
    var Engine = window.GenCalcEngine;
    if (!Engine) return;

    var fwTabs = document.querySelectorAll("[data-chart-fw]");
    var filterInput = document.getElementById("chart-filter-input");
    var csvBtn = document.getElementById("btn-chart-csv");
    var tbody = document.getElementById("chart-tbody");
    var countBadge = document.getElementById("chart-count-badge");
    var selectedBox = document.getElementById("chart-selected-summary");

    var currentFw = "pew";
    var visibleRows = [];

    function renderChart() {
      var rows = Engine.buildGenerationChartRows(currentFw, NOW_YEAR);
      var q = filterInput ? filterInput.value.trim().toLowerCase() : "";
      var qYear = /^\d{4}$/.test(q) ? parseInt(q, 10) : null;
      visibleRows = rows.filter(function (r) {
        if (!q) return true;
        if (qYear !== null && qYear >= r.startYear && qYear <= r.endYear) return true;
        var hay = [r.name, r.shortName, r.altName, r.spanLabel, r.ageRangeLabel, r.milestoneTag, r.cuspOverlap.join(" "), r.traits.join(" ")].join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      if (countBadge) {
        countBadge.textContent = visibleRows.length + " of " + rows.length + " cohorts (" + currentFw.toUpperCase() + ")";
      }
      if (!tbody) return;

      tbody.innerHTML = visibleRows.map(function (r) {
        var cuspTxt = r.cuspOverlap.length ? r.cuspOverlap.join(", ") : "None";
        return (
          '<tr class="byyear-table-row" data-chart-id="' + escHtml(r.id) + '">' +
          "<td><strong>" + escHtml(r.name) + "</strong><br><small>" + escHtml(r.altName) + "</small></td>" +
          "<td><strong>" + escHtml(r.spanLabel) + "</strong><br><small>" + r.cohortLength + " yrs</small></td>" +
          "<td>" + escHtml(r.ageRangeLabel) + "</td>" +
          "<td>Pew: " + escHtml(r.pewSpan) + "<br>McCrindle: " + escHtml(r.mccrindleSpan) + "</td>" +
          "<td>" + escHtml(cuspTxt) + "</td>" +
          "<td>" + escHtml(r.milestoneTag) + "</td>" +
          "</tr>"
        );
      }).join("");

      var trs = tbody.querySelectorAll("tr");
      for (var i = 0; i < trs.length; i += 1) {
        trs[i].addEventListener("click", function () {
          var cid = this.getAttribute("data-chart-id");
          for (var j = 0; j < trs.length; j += 1) trs[j].classList.remove("chart-row-selected");
          this.classList.add("chart-row-selected");
          var match = visibleRows.find(function (x) { return x.id === cid; });
          if (match && selectedBox) {
            selectedBox.textContent = match.name + " (" + match.spanLabel + "): " + match.description + " Traits: " + match.traits.join(", ") + ".";
            updateStickyBar(match.shortName + " (" + match.spanLabel + ")", selectedBox.textContent);
          }
        });
      }

      if (visibleRows.length > 0) {
        var first = visibleRows[0];
        updateStickyBar(visibleRows.length + " generations (" + currentFw + ")", first.name + " " + first.spanLabel);
      } else {
        updateStickyBar("No matching cohorts", null);
      }
    }

    for (var i = 0; i < fwTabs.length; i += 1) {
      fwTabs[i].addEventListener("click", function () {
        currentFw = this.getAttribute("data-chart-fw") || "pew";
        for (var j = 0; j < fwTabs.length; j += 1) {
          var active = fwTabs[j].getAttribute("data-chart-fw") === currentFw;
          fwTabs[j].classList.toggle("is-active", active);
          fwTabs[j].setAttribute("aria-pressed", active ? "true" : "false");
        }
        renderChart();
        landOnResult(tbody ? tbody.closest(".table-wrap") : null);
      });
    }

    if (filterInput) {
      filterInput.addEventListener("input", renderChart);
    }

    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        var header = ["Generation", "Alt Name", "Birth Span", "Cohort Years", "2026 Age Span", "Pew Span", "McCrindle Span", "Census Span", "Overlapping Cusps", "Milestone"];
        var lines = [header.join(",")];
        visibleRows.forEach(function (r) {
          var cells = [r.name, r.altName, r.spanLabel, r.cohortLength, r.ageRangeLabel, r.pewSpan, r.mccrindleSpan, r.censusSpan, r.cuspOverlap.join(" | "), r.milestoneTag].map(function (c) {
            return '"' + String(c).replace(/"/g, '""') + '"';
          });
          lines.push(cells.join(","));
        });
        downloadFile("generation-chart-" + currentFw + ".csv", lines.join("\n"), "text/csv;charset=utf-8");
        showToast("CSV generation chart exported.");
      });
    }

    renderChart();
  }

  /* Mode 3: Generation Quiz (/generation-quiz/) */
  function initQuizMode() {
    var Engine = window.GenCalcEngine;
    if (!Engine) return;

    var questions = Engine.getQuizQuestions();
    var listEl = document.getElementById("quiz-questions-list");
    var progText = document.getElementById("quiz-progress-text");
    var progFill = document.getElementById("quiz-progress-fill");
    var resCard = document.getElementById("quiz-result-card");
    var pngBtn = document.getElementById("btn-quiz-png");
    var copyBtn = document.getElementById("btn-quiz-copy");
    var resetBtn = document.getElementById("btn-quiz-reset");

    var answers = {};
    var lastQuizResult = null;
    var order = ["boomer", "genx", "millennial", "genz", "genalpha"];

    function updateQuizScore() {
      var answered = Object.keys(answers).length;
      if (progText) progText.textContent = answered + " of " + questions.length + " answered";
      if (progFill) progFill.style.width = Math.round((answered / questions.length) * 100) + "%";

      if (answered === 0) {
        lastQuizResult = null;
        if (resCard) resCard.hidden = true;
        updateStickyBar("Answer quiz questions above", null);
        return;
      }

      var res = Engine.scoreGenerationQuiz(answers);
      if (!res.ok) return;
      lastQuizResult = res;

      if (resCard) resCard.hidden = false;
      setText("quiz-top-cohort", res.topCohort.name + " (" + res.topCohort.typicalYears + ")");
      setText("quiz-archetype-badge", res.archetypeBadge);
      setText("quiz-explanation", res.explanation);

      var barsEl = document.getElementById("quiz-affinity-bars");
      if (barsEl) {
        barsEl.innerHTML = res.ranked.map(function (item, idx) {
          return (
            '<div class="affinity-row' + (idx === 0 ? " is-top" : "") + '">' +
            "<strong>" + escHtml(item.shortName) + "</strong>" +
            '<div class="affinity-track"><div class="affinity-fill" style="width:' + item.percentage + '%;"></div></div>' +
            "<span>" + item.percentage + "%</span>" +
            "</div>"
          );
        }).join("");
      }

      var summary = "My Generation Quiz Match: " + res.topCohort.name + " (" + res.topCohort.percentage + "% affinity) | " + res.archetypeBadge;
      updateStickyBar(res.topCohort.shortName + " (" + res.topCohort.percentage + "%)", summary);
    }

    function renderQuestions() {
      if (!listEl) return;
      listEl.innerHTML = questions.map(function (q, qIdx) {
        var optsHtml = order.map(function (cId, oIdx) {
          var firstId = (qIdx === 0 && oIdx === 0) ? ' id="quiz-first-opt"' : "";
          var selected = answers[q.id] === cId ? " is-selected" : "";
          return (
            '<button type="button"' + firstId + ' class="quiz-opt-btn' + selected + '" data-qid="' + escHtml(q.id) + '" data-choice="' + escHtml(cId) + '">' +
            escHtml(q.options[cId]) +
            "</button>"
          );
        }).join("");

        return (
          '<div class="quiz-q-card">' +
          '<p class="quiz-q-title">' + (qIdx + 1) + ". " + escHtml(q.prompt) + "</p>" +
          '<div class="quiz-options">' + optsHtml + "</div>" +
          "</div>"
        );
      }).join("");

      var optBtns = listEl.querySelectorAll(".quiz-opt-btn");
      for (var i = 0; i < optBtns.length; i += 1) {
        optBtns[i].addEventListener("click", function () {
          var qid = this.getAttribute("data-qid");
          var choice = this.getAttribute("data-choice");
          answers[qid] = choice;
          var siblings = listEl.querySelectorAll('.quiz-opt-btn[data-qid="' + qid + '"]');
          for (var j = 0; j < siblings.length; j += 1) {
            siblings[j].classList.toggle("is-selected", siblings[j] === this);
          }
          updateQuizScore();
        });
      }
    }

    if (pngBtn) {
      pngBtn.addEventListener("click", function () {
        if (!lastQuizResult) {
          showToast("Select at least one quiz answer first.", true);
          return;
        }
        downloadQuizPngCard(lastQuizResult);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!lastQuizResult) {
          showToast("Select at least one quiz answer first.", true);
          return;
        }
        copyText(
          "Generation Quiz Result: " + lastQuizResult.topCohort.name + " (" + lastQuizResult.topCohort.percentage + "%). " +
          lastQuizResult.archetypeBadge + ". " + lastQuizResult.explanation
        );
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        answers = {};
        renderQuestions();
        updateQuizScore();
        showToast(tr("toast_reset", "Calculator cleared."));
      });
    }

    renderQuestions();
    updateQuizScore();
  }

  /* Mode 4: Cusp Generations (/cusp-generations/) */
  function initCuspMode() {
    var Engine = window.GenCalcEngine;
    if (!Engine) return;

    var inputEl = document.getElementById("cusp-year-input");
    var errBox = document.getElementById("cusp-error-box");
    var pills = document.querySelectorAll("[data-cusp-year]");
    var copyBtn = document.getElementById("btn-cusp-copy");
    var resetBtn = document.getElementById("btn-cusp-reset");
    var lastCusp = null;

    function runCusp() {
      var raw = inputEl ? inputEl.value.trim() : "";
      if (!raw) {
        lastCusp = null;
        if (errBox) errBox.hidden = true;
        setText("cusp-verdict-badge", "Awaiting Year");
        setText("cusp-name-out", "Enter a birth year or tap a cusp boundary");
        setText("cusp-span-out", "-");
        setText("cusp-split-out", "-");
        setText("cusp-pew-out", "-");
        setText("cusp-mc-out", "-");
        setText("cusp-reason-out", "Test boundary years like 1964, 1980, 1996, or 2012 to compare Pew vs McCrindle overlap.");
        setText("cusp-markers-out", "-");
        updateStickyBar("Enter birth year to inspect cusp", null);
        return;
      }

      var cusp = Engine.detectCusp(raw);
      if (!cusp.ok) {
        lastCusp = null;
        if (errBox) {
          errBox.textContent = cusp.error;
          errBox.hidden = false;
        }
        return;
      }
      if (errBox) errBox.hidden = true;

      var full = Engine.lookupGeneration(cusp.year, "pew", NOW_YEAR);
      lastCusp = { cusp: cusp, full: full };

      setText("cusp-verdict-badge", cusp.isCusp ? "Cusp Overlap Detected" : "Core Cohort Year");
      setText("cusp-name-out", cusp.isCusp ? cusp.name : "Core " + cusp.pewCohortName);
      setText("cusp-span-out", cusp.isCusp ? cusp.spanLabel : full.spanLabel);
      setText("cusp-split-out", cusp.isBoundarySplit ? "Yes (Framework Split)" : "No (Frameworks Agree)");
      setText("cusp-pew-out", full.verdicts.pew.name + " (" + full.verdicts.pew.spanLabel + ")");
      setText("cusp-mc-out", full.verdicts.mccrindle.name + " (" + full.verdicts.mccrindle.spanLabel + ")");
      setText("cusp-reason-out", cusp.reason);
      setText("cusp-markers-out", full.milestoneTag + " | " + full.ageRangeLabel);

      for (var i = 0; i < pills.length; i += 1) {
        pills[i].classList.toggle("is-active", pills[i].getAttribute("data-cusp-year") === String(cusp.year));
      }

      var sum = cusp.year + ": " + (cusp.isCusp ? cusp.label : "Core " + cusp.pewCohortName) + ". " + cusp.splitNote;
      updateStickyBar(cusp.year + ": " + (cusp.isCusp ? cusp.shortName : cusp.pewCohortName), sum);
    }

    if (inputEl) inputEl.addEventListener("input", runCusp);
    for (var i = 0; i < pills.length; i += 1) {
      pills[i].addEventListener("click", function () {
        if (inputEl) inputEl.value = this.getAttribute("data-cusp-year");
        runCusp();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!lastCusp) {
          showToast(tr("msg_enter_year", "Enter a valid birth year between 1901 and 2039 first."), true);
          return;
        }
        copyText(lastCusp.cusp.year + ": " + lastCusp.cusp.label + ". " + lastCusp.cusp.reason);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (inputEl) inputEl.value = "";
        for (var j = 0; j < pills.length; j += 1) pills[j].classList.remove("is-active");
        runCusp();
        showToast(tr("toast_reset", "Calculator cleared."));
      });
    }

    runCusp();
  }

  /* Mode 5: Family Generation Comparator (/family-generation-comparator/) */
  function initFamilyMode() {
    var Engine = window.GenCalcEngine;
    if (!Engine) return;

    var rowsHost = document.getElementById("family-rows-list");
    var addBtn = document.getElementById("btn-family-add");
    var compareBtn = document.getElementById("btn-family-compare");
    var copyBtn = document.getElementById("btn-family-copy");
    var resetBtn = document.getElementById("btn-family-reset");
    var errBox = document.getElementById("family-error-box");
    var fwBtns = document.querySelectorAll("[data-family-fw]");
    var presetBtns = document.querySelectorAll("[data-family-preset]");

    var currentFw = "pew";
    var members = [
      { label: "Parent 1", year: "1972" },
      { label: "Parent 2", year: "1976" },
      { label: "Child 1", year: "2003" },
      { label: "Child 2", year: "2014" }
    ];
    var lastComparison = null;

    var PRESETS = {
      "3gen": [
        { label: "Grandparent", year: "1952" },
        { label: "Parent", year: "1982" },
        { label: "Child", year: "2015" }
      ],
      "4gen": [
        { label: "Great-Grandparent", year: "1940" },
        { label: "Grandparent", year: "1963" },
        { label: "Parent", year: "1991" },
        { label: "Baby", year: "2025" }
      ],
      "workplace": [
        { label: "Director", year: "1968" },
        { label: "Lead", year: "1984" },
        { label: "Analyst", year: "1999" },
        { label: "Intern", year: "2005" }
      ],
      "siblings": [
        { label: "Older Sibling", year: "1994" },
        { label: "Middle Sibling", year: "1997" },
        { label: "Younger Sibling", year: "2001" }
      ]
    };

    function runCompare() {
      var res = Engine.compareFamilyGenerations(members, currentFw, NOW_YEAR);
      if (!res.ok) {
        lastComparison = null;
        if (errBox) {
          errBox.textContent = res.error;
          errBox.hidden = false;
        }
        updateStickyBar("Add valid birth years", null);
        return;
      }
      if (errBox) errBox.hidden = true;
      lastComparison = res;

      setText("family-verdict-banner", res.pairingInsight);
      setText("family-max-gap", res.maxAgeGapYears + " years");
      setText("family-min-gap", res.minAgeGapYears + " years");
      setText("family-cross-count", res.crossGenCount + (res.crossGenCount === 1 ? " generation" : " generations"));

      var timelineEl = document.getElementById("family-timeline-grid");
      if (timelineEl) {
        timelineEl.innerHTML = res.members.map(function (m) {
          var cuspTag = m.cusp && m.cusp.isCusp ? (" | Cusp: " + m.cusp.shortName) : "";
          return (
            '<div class="family-member-card">' +
            '<div class="family-member-rank">#' + m.rank + " Eldest</div>" +
            '<div class="family-member-name">' + escHtml(m.label) + " (" + m.year + ")</div>" +
            '<div class="family-member-cohort">' + escHtml(m.cohortName) + " (" + escHtml(m.spanLabel) + ")</div>" +
            '<div class="family-member-meta">' + escHtml(m.ageRangeLabel) + escHtml(cuspTag) + "</div>" +
            "</div>"
          );
        }).join("");
      }

      var gapsBody = document.getElementById("family-gaps-tbody");
      if (gapsBody) {
        if (res.adjacentGaps.length === 0) {
          gapsBody.innerHTML = '<tr><td colspan="4">Add at least 2 valid family members to inspect pairwise age gaps.</td></tr>';
        } else {
          gapsBody.innerHTML = res.adjacentGaps.map(function (g) {
            return (
              "<tr>" +
              "<td>" + escHtml(g.olderLabel) + " (" + g.olderYear + ", " + escHtml(g.olderCohort) + ")</td>" +
              "<td>" + escHtml(g.youngerLabel) + " (" + g.youngerYear + ", " + escHtml(g.youngerCohort) + ")</td>" +
              "<td><strong>" + g.yearsApart + " yrs</strong></td>" +
              "<td>" + (g.sameCohort ? "Same Generation" : "Cross-Generation") + "</td>" +
              "</tr>"
            );
          }).join("");
        }
      }

      updateStickyBar(res.pairingSummary + " (" + res.maxAgeGapYears + "y span)", res.pairingInsight);
    }

    function renderInputs() {
      if (!rowsHost) return;
      rowsHost.innerHTML = members.map(function (m, idx) {
        var firstAttr = idx === 0 ? ' id="family-first-year"' : "";
        var disRemove = members.length <= 2 ? " disabled" : "";
        return (
          '<div class="family-row" data-f-idx="' + idx + '">' +
          '<input class="studio-input family-lbl-in" type="text" value="' + escHtml(m.label) + '" placeholder="Name / Role" aria-label="Person ' + (idx + 1) + ' Label">' +
          '<input' + firstAttr + ' class="studio-input family-yr-in" type="text" value="' + escHtml(m.year) + '" placeholder="Birth year (e.g. 1985)" aria-label="Person ' + (idx + 1) + ' Birth Year">' +
          '<button type="button" class="btn-ghost family-del-btn"' + disRemove + ">Remove</button>" +
          "</div>"
        );
      }).join("");

      if (addBtn) addBtn.disabled = members.length >= 8;

      var lblIns = rowsHost.querySelectorAll(".family-lbl-in");
      var yrIns = rowsHost.querySelectorAll(".family-yr-in");
      var delBtns = rowsHost.querySelectorAll(".family-del-btn");

      for (var i = 0; i < lblIns.length; i += 1) {
        (function (index) {
          lblIns[index].addEventListener("input", function () {
            members[index].label = this.value;
            runCompare();
          });
          yrIns[index].addEventListener("input", function () {
            members[index].year = this.value;
            runCompare();
          });
          delBtns[index].addEventListener("click", function () {
            if (members.length <= 2) return;
            members.splice(index, 1);
            renderInputs();
            runCompare();
          });
        })(i);
      }
    }

    if (addBtn) {
      addBtn.addEventListener("click", function () {
        if (members.length >= 8) return;
        members.push({ label: "Person " + (members.length + 1), year: "" });
        renderInputs();
      });
    }

    if (compareBtn) {
      compareBtn.addEventListener("click", function () {
        runCompare();
        landOnResult(document.getElementById("family-verdict-banner"));
      });
    }

    for (var i = 0; i < fwBtns.length; i += 1) {
      fwBtns[i].addEventListener("click", function () {
        currentFw = this.getAttribute("data-family-fw") || "pew";
        for (var j = 0; j < fwBtns.length; j += 1) {
          var act = fwBtns[j].getAttribute("data-family-fw") === currentFw;
          fwBtns[j].classList.toggle("is-active", act);
          fwBtns[j].setAttribute("aria-pressed", act ? "true" : "false");
        }
        runCompare();
        landOnResult(document.getElementById("family-verdict-banner"));
      });
    }

    for (var k = 0; k < presetBtns.length; k += 1) {
      presetBtns[k].addEventListener("click", function () {
        var pKey = this.getAttribute("data-family-preset");
        if (PRESETS[pKey]) {
          members = PRESETS[pKey].map(function (item) {
            return { label: item.label, year: item.year };
          });
          renderInputs();
          runCompare();
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!lastComparison) {
          showToast("Enter valid birth years first.", true);
          return;
        }
        var lines = [lastComparison.pairingInsight];
        lastComparison.members.forEach(function (m) {
          lines.push("- " + m.label + " (" + m.year + "): " + m.cohortName + " | " + m.ageRangeLabel);
        });
        copyText(lines.join("\n"));
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        members = [
          { label: "Person 1", year: "" },
          { label: "Person 2", year: "" }
        ];
        renderInputs();
        runCompare();
        showToast(tr("toast_reset", "Calculator cleared."));
      });
    }

    renderInputs();
    runCompare();
  }

  /* Mode 6: Single Birth Year Lookup Table (/generations-by-birth-year/) */
  function initByYearMode() {
    var Engine = window.GenCalcEngine;
    if (!Engine) return;

    var allRows = Engine.buildSingleYearTable(1920, 2026, NOW_YEAR);
    var searchIn = document.getElementById("byyear-search-input");
    var cohortSel = document.getElementById("byyear-cohort-filter");
    var splitChk = document.getElementById("byyear-split-only");
    var countBadge = document.getElementById("byyear-count-badge");
    var tbody = document.getElementById("byyear-tbody");
    var copyBtn = document.getElementById("btn-byyear-copy");

    var selectedYear = 1997;

    function inspectYear(year) {
      selectedYear = year;
      var info = Engine.inspectSingleBirthYear(year, NOW_YEAR);
      if (!info || !info.ok) return;

      setText("byyear-ins-year", "Birth Year " + info.year);
      setText("byyear-ins-age", info.ageRangeLabel);
      setText("byyear-ins-pew", info.pew.name + " (" + info.pew.spanLabel + ")");
      setText("byyear-ins-mc", info.mccrindle.name + " (" + info.mccrindle.spanLabel + ")");
      setText("byyear-ins-census", info.census.name + " (" + info.census.spanLabel + ")");
      setText("byyear-ins-cusp", info.cuspTag);
      setText("byyear-ins-progress", "Year " + info.yearInCohort + " of " + info.cohortLength + " (" + info.percentThrough + "%)");

      var nb = info.neighborDistances && info.neighborDistances.nearestBoundary;
      var nbText = nb ? (nb.distanceYears + " yrs from " + nb.boundaryCohort + " (" + nb.boundaryYear + ")") : "Cohort edge";
      setText("byyear-ins-boundary", nbText);
      setText("byyear-ins-milestone", info.milestoneTag + " | Came of age (18): " + info.comingOfAgeYear);

      var sum = info.year + ": Pew " + info.pew.name + ", McCrindle " + info.mccrindle.name + ", Age " + info.ageRangeLabel + ", Cusp: " + info.cuspTag;
      updateStickyBar(info.year + ": " + info.pew.shortName, sum);
    }

    function renderTable() {
      var q = searchIn ? searchIn.value.trim().toLowerCase() : "";
      var cohortFilter = cohortSel ? cohortSel.value : "all";
      var splitOnly = splitChk ? splitChk.checked : false;

      var filtered = allRows.filter(function (r) {
        if (cohortFilter !== "all" && r.pew.id !== cohortFilter && r.mccrindle.id !== cohortFilter) return false;
        if (splitOnly && !r.isBoundarySplit) return false;
        if (!q) return true;
        var hay = [r.year, r.pew.name, r.mccrindle.name, r.cuspTag, r.ageRangeLabel, r.milestoneTag].join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      if (countBadge) {
        countBadge.textContent = filtered.length + " of " + allRows.length + " birth years (1920 to 2026)";
      }
      if (!tbody) return;

      tbody.innerHTML = filtered.map(function (r) {
        var selCls = r.year === selectedYear ? " chart-row-selected" : "";
        return (
          '<tr class="byyear-table-row' + selCls + '" data-year="' + r.year + '">' +
          "<td><strong>" + r.year + "</strong></td>" +
          "<td>" + escHtml(r.ageRangeLabel) + "</td>" +
          "<td>" + escHtml(r.pew.name) + "</td>" +
          "<td>" + escHtml(r.mccrindle.name) + "</td>" +
          "<td>" + escHtml(r.cuspTag) + "</td>" +
          "</tr>"
        );
      }).join("");

      var trs = tbody.querySelectorAll("tr");
      for (var i = 0; i < trs.length; i += 1) {
        trs[i].addEventListener("click", function () {
          var yr = Number(this.getAttribute("data-year"));
          for (var j = 0; j < trs.length; j += 1) trs[j].classList.remove("chart-row-selected");
          this.classList.add("chart-row-selected");
          inspectYear(yr);
        });
      }
    }

    if (searchIn) searchIn.addEventListener("input", renderTable);
    if (cohortSel) cohortSel.addEventListener("change", renderTable);
    if (splitChk) splitChk.addEventListener("change", renderTable);

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var info = Engine.inspectSingleBirthYear(selectedYear, NOW_YEAR);
        if (info && info.ok) {
          copyText(info.year + ": Pew " + info.pew.name + " | McCrindle " + info.mccrindle.name + " | Age " + info.ageRangeLabel + " | Cusp: " + info.cuspTag);
        }
      });
    }

    inspectYear(selectedYear);
    renderTable();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSharedHeader();
    var mainEl = document.getElementById("main-content");
    var mode = (mainEl && mainEl.getAttribute("data-page-mode")) || "studio";
    if (mode === "chart") {
      initChartMode();
    } else if (mode === "quiz") {
      initQuizMode();
    } else if (mode === "cusp") {
      initCuspMode();
    } else if (mode === "family") {
      initFamilyMode();
    } else if (mode === "byyear") {
      initByYearMode();
    } else if (mode !== "legal") {
      initStudioMode();
    }
  });
})();
