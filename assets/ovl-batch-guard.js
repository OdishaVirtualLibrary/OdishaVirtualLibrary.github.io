/* OVL batch guard (interim, 2026-12-19) — load AFTER ../assets/ovl-unlock.js,
   injected before the FIRST </head> of batch/*.html together with
   <meta name="robots" content="noindex,nofollow">.
   What it does: hides the page immediately, then VERIFIES the stored unlock
   code(s) with ovlCheck(deviceId, batchId, code) (ECDSA public-key check from
   ovl-unlock.js) for the batch inferred from the filename, including combo
   ids. Only a code that passes verification unhides the page; a fake
   localStorage value does NOT. Locked visitors get a lock screen linking to
   the index pay modal for that batch (../index.html?pay=<batchId>).
   LIMIT (state plainly): this is an interim guard only. The questions are
   still plain in the HTML / public repo / git history, so view-source or a
   direct GitHub download still exposes them until the encrypted-bundle
   phase (see BATCH_BUNDLE_PLAN.md). Do not claim otherwise. */
(function () {
  "use strict";
  // Belt-and-braces noindex if the HTML meta is missing. NOTE: crawlers may
  // not run JS, and robots.txt already Disallows /batch/ (so a crawler may
  // never fetch the page to see either signal). The HTML meta injected at
  // build time is the real signal; this is only a fallback.
  try {
    if (!document.querySelector('meta[name="robots"]')) {
      var m = document.createElement("meta");
      m.name = "robots"; m.content = "noindex,nofollow";
      (document.head || document.documentElement).appendChild(m);
    }
  } catch (e) {}
  // Hide before first paint (script sits in <head>).
  var hide = document.createElement("style");
  hide.id = "ovl-batch-guard-hide";
  hide.textContent = "html{visibility:hidden!important}";
  (document.head || document.documentElement).appendChild(hide);
  function show() { var s = document.getElementById("ovl-batch-guard-hide"); if (s) s.remove(); }

  var file = (location.pathname.split("/").pop() || "").toLowerCase();
  // filename -> [payBatchId, acceptable verified code ids]
  // Combo rules mirror ovlIsUnlocked/ovlSyncBatchFlags in ovl-unlock.js:
  // combo-all opens aso/si/osssc(cuse)/peo; all-batch-combo opens everything;
  // combined-fresher seeds aso (and si/cuse) flags there — accepted here for
  // aso/si/cuse, flagged for owner confirmation in the WS3 report.
  var RULES = [
    [/^aso[-_]/, "aso-batch", ["aso-batch", "combo-all", "all-batch-combo", "combined-fresher"]],
    [/^ovl_aso_/, "aso-batch", ["aso-batch", "combo-all", "all-batch-combo", "combined-fresher"]],
    [/^si[-_]/, "si-batch", ["si-batch", "combo-all", "all-batch-combo", "combined-fresher"]],
    [/^ovl_si_/, "si-batch", ["si-batch", "combo-all", "all-batch-combo", "combined-fresher"]],
    [/^cuse[-_]/, "osssc-batch", ["osssc-batch", "combo-all", "all-batch-combo", "combined-fresher"]],
    [/^ovl_osssc_/, "osssc-batch", ["osssc-batch", "combo-all", "all-batch-combo", "combined-fresher"]],
    [/^peo[-_]/, "peo-batch", ["peo-batch", "combo-all", "all-batch-combo"]],
    [/^combined-fresher[-_]/, "combined-fresher", ["combined-fresher", "all-batch-combo"]],
    [/^ovl-450[-_]/, "combined-fresher", ["combined-fresher", "all-batch-combo"]],
    [/^ssb[-_]/, "ssb-batch", ["ssb-batch", "all-batch-combo"]]
  ];
  var rule = null;
  for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(file)) { rule = RULES[i]; break; }
  // Unknown file inside batch/: fail closed to the combo pay modal rather
  // than leaking a paid page whose batch we could not infer.
  var payId = rule ? rule[1] : "combo-all";
  var accept = rule ? rule[2] : ["all-batch-combo", "combo-all"];

  function lock() {
    function render() {
      document.body.innerHTML =
        '<main style="max-width:520px;margin:12vh auto;padding:28px 22px;text-align:center;' +
        'font-family:Georgia,serif;background:#fff8ec;color:#4a1420;border:2px solid #7b1e2b;border-radius:16px">' +
        '<div style="font-size:44px">🔒</div><h1 style="font-size:22px;margin:10px 0">Paid Batch Locked</h1>' +
        '<p style="font-size:15px;line-height:1.55">This test is part of a paid OVL batch. ' +
        'Unlock it once on this device and every day/mock of the batch will open directly — no second password.</p>' +
        '<p><a href="../index.html?pay=' + payId + '" style="display:inline-block;background:#7b1e2b;color:#fff;' +
        'padding:13px 26px;border-radius:10px;text-decoration:none;font-weight:bold">Pay &amp; Unlock</a></p>' +
        '<p style="font-size:13px"><b>Already paid? Do NOT pay again.</b> Home page re batch kholantu, green “Restore My Batch — FREE” re payment wala phone/email dia. Na hele payment screenshot Telegram @bunnytapas ku pathaantu — FREE replacement code miliba.</p>' +
        '<p><a href="../index.html">◀ Odisha Virtual Library Home</a></p></main>';
      document.title = "🔒 Paid Batch Locked | OVL";
      show();
    }
    if (document.body) render();
    else document.addEventListener("DOMContentLoaded", render);
  }

  async function verify() {
    try {
      if (typeof ovlCheck !== "function" || typeof ovlDeviceId !== "function") return false;
      if (window.ovlRestoreFresh) { try { await Promise.race([window.ovlRestoreFresh(), new Promise(function(r){setTimeout(r,20000)})]); } catch (e) {} }
      else if (window.OVL_RESTORE_READY) { try { await Promise.race([window.OVL_RESTORE_READY, new Promise(function(r){setTimeout(r,20000)})]); } catch (e) {} }
      else if (typeof ovlRestoreFromIdb === "function") { try { await ovlRestoreFromIdb(); } catch (e) {} }
      if (typeof ovlIsUnlocked === "function" && ovlIsUnlocked(payId)) return true;
      var deviceId = await ovlDeviceId();
      var stored = {};
      try { stored = JSON.parse(localStorage.getItem("ovl_unlocked") || "{}"); } catch (e) {}
      var codes = []; for (var k in stored) if (stored[k] && codes.indexOf(stored[k]) < 0) codes.push(stored[k]);
      for (var j = 0; j < accept.length; j++) {
        for (var c = 0; c < codes.length; c++) {
          if (await ovlCheck(deviceId, accept[j], String(codes[c]).trim().replace(/\s+/g, ""))) return true;
        }
      }
      return false;
    } catch (e) { return false; }
  }
  // Never leave a paying student on a blank page if verification hangs:
  // after 8s still locked (fail closed) with the lock screen + restore hint.
  var timer = setTimeout(lock, 24000);
  verify().then(function (ok) { clearTimeout(timer); if (ok) show(); else lock(); });
})();
