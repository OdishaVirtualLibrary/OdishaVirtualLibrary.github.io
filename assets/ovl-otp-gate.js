/* OVL Gmail OTP first-entry registration (2026-12-17, Tapas approved).
   New visitors only: anyone with a saved profile, a paid unlock, or a
   session is never blocked. Paid unlock/payment code is untouched.
   The protected Welcome modal (#ovlProfileModal) is not edited: while the
   OTP gate is open we set the same skip flag its Skip button sets so it
   stays hidden, and on success we write the same ovl_profile it would
   have written. There is NO Skip/close option in this gate (Tapas order
   2026-12-17): first entry must complete Gmail OTP, then name/phone/exam.
   If the gate element is removed externally before completion, it is
   re-mounted at the current step (name/phone/exam step stays after OTP). */
(function () {
  if (window.__ovlOtpGate) return; window.__ovlOtpGate = 1;
  var API = window.OVL_OTP_API || "https://ovl-live.bunnytapas.workers.dev";
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function json(k) { try { return JSON.parse(ls(k) || "null"); } catch (e) { return null; } }
  function isExisting() {
    var p = json("ovl_profile");
    if (p && p.name && p.exam) return true;
    var u = json("ovl_unlocked");
    if (u && Object.keys(u).length) return true;
    if (ls("ovl_otp_session") || ls("ovl_user")) return true;
    return false;
  }
  // Only first entry on Home: never block payment deep-links or inner pages.
  try { localStorage.removeItem("ovl_otp_skip"); } catch (e) {}
  if (isExisting()) return;
  if (/[?&]pay=/.test(location.search)) return;
  if (location.hash && location.hash !== "#" && location.hash.indexOf("home") === -1) return;

  var css = document.createElement("style");
  css.textContent =
    "#ovlOtpGate{position:fixed;inset:0;z-index:10001;background:rgba(5,10,30,.78);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}" +
    ".ovlo-card{width:min(430px,100%);max-height:92vh;overflow:auto;background:#fff8ec;color:#2b1608;border:3px solid #d4a017;border-radius:20px;padding:22px;box-sizing:border-box;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:system-ui,sans-serif}" +
    ".ovlo-card h2{margin:0 0 6px;font-family:Georgia,serif;color:#7a1220}" +
    ".ovlo-card p{margin:0 0 14px;font-size:14px;line-height:1.5}" +
    ".ovlo-card label{display:block;font-weight:800;font-size:13px;margin:12px 0 5px}" +
    ".ovlo-card input,.ovlo-card select{width:100%;box-sizing:border-box;padding:12px;border:2px solid #d8c49a;border-radius:12px;font-size:16px;background:#fff;color:#2b1608}" +
    ".ovlo-btn{width:100%;margin-top:18px;padding:14px;border:0;border-radius:12px;background:linear-gradient(135deg,#7a1220,#a31626);color:#fff;font-weight:900;font-size:17px;cursor:pointer}" +
    ".ovlo-btn[disabled]{opacity:.55;cursor:wait}" +
    ".ovlo-link{display:block;text-align:center;margin-top:12px;font-size:13px;color:#7a1220;background:none;border:0;width:100%;cursor:pointer;text-decoration:underline}" +
    ".ovlo-err{color:#b00020;font-size:13px;min-height:18px;margin-top:8px;font-weight:700}" +
    ".ovlo-ok{color:#146c2e;font-size:13px;min-height:18px;margin-top:8px;font-weight:700}" +
    "#ovloCode{text-align:center;font-size:26px;letter-spacing:8px;font-weight:800}" +
    "@media(max-width:380px){.ovlo-card{padding:16px}}";
  document.head.appendChild(css);

  var gate = document.createElement("div");
  gate.id = "ovlOtpGate";
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true");
  gate.innerHTML =
    '<div class="ovlo-card">' +
    '<h2>🙏 Welcome to OVL</h2>' +
    '<div id="ovloStep1"><p>Enter your <b>Gmail ID</b>. We will email you a 6-digit OTP to register — free, one account per Gmail.</p>' +
    '<label for="ovloEmail">Gmail ID</label>' +
    '<input id="ovloEmail" type="email" inputmode="email" autocomplete="email" maxlength="80" placeholder="you@gmail.com">' +
    '<div class="ovlo-err" id="ovloErr1"></div>' +
    '<button class="ovlo-btn" id="ovloSend" type="button">Send OTP →</button></div>' +
    '<div id="ovloStep2" hidden><p id="ovloSentTo"></p>' +
    '<label for="ovloCode">Enter 6-digit OTP</label>' +
    '<input id="ovloCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="------">' +
    '<div class="ovlo-err" id="ovloErr2"></div><div class="ovlo-ok" id="ovloOk2"></div>' +
    '<button class="ovlo-btn" id="ovloVerify" type="button">Verify OTP →</button>' +
    '<button class="ovlo-link" id="ovloResend" type="button">Resend OTP</button>' +
    '<button class="ovlo-link" id="ovloChange" type="button">Change Gmail ID</button></div>' +
    '<div id="ovloStep3" hidden><p>OTP verified ✔ Now complete your free registration.</p>' +
    '<label for="ovloName">What is your name?</label>' +
    '<input id="ovloName" autocomplete="name" maxlength="60" placeholder="Your full name">' +
    '<label for="ovloPhone">Phone Number (WhatsApp)</label>' +
    '<input id="ovloPhone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="10-digit mobile number">' +
    '<label for="ovloExam">Select Exam — What are you preparing for? 👇</label>' +
    '<select id="ovloExam"><option value="" selected disabled>👇 Tap here — Select your exam</option>' +
    '<option>OPSC ASO</option><option>Odisha Police SI</option><option>CUSE</option><option>PEO / JA</option>' +
    '<option>OSSSC</option><option>OSSC</option><option>Other</option></select>' +
    '<label style="display:flex;gap:8px;align-items:flex-start;font-weight:600;margin-top:14px">' +
    '<input type="checkbox" id="ovloOptin" style="width:20px;height:20px;flex:none;margin:1px 0 0"> Send me exam updates &amp; offers on WhatsApp / Email</label>' +
    '<div class="ovlo-err" id="ovloErr3"></div>' +
    '<button class="ovlo-btn" id="ovloRegister" type="button">Register &amp; Enter →</button></div>' +
    '</div>';

  var email = "", regToken = "", resendTimer = null, currentStep = 1, completed = false;
  function $(id) { return document.getElementById(id); }
  function show(step) {
    currentStep = step;
    [1, 2, 3].forEach(function (n) { $("ovloStep" + n).hidden = n !== step; });
  }
  function close() {
    gate.remove();
    document.body.style.overflow = "";
  }
  function finish(profile, session) {
    completed = true;
    if (session) lsSet("ovl_otp_session", session);
    if (profile) {
      var old = json("ovl_profile") || {};
      var prof = { name: profile.name, phone: profile.phone, email: profile.email,
        exam: profile.exam, optin: !!profile.optin, savedAt: new Date().toISOString() };
      if (old.age) prof.age = old.age;
      lsSet("ovl_profile", JSON.stringify(prof));
    }
    close();
    // Reload so header name / MY BATCH / unlock sync pick up the profile.
    location.reload();
  }
  function post(path, data) {
    return fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data) }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
          return j;
        });
      });
  }
  function startResendCooldown() {
    var btn = $("ovloResend"), left = 60;
    btn.disabled = true;
    clearTimeout(resendTimer);
    btn.textContent = "Resend OTP (60s)";
    (function tick() {
      resendTimer = setTimeout(function () {
        left--;
        btn.textContent = left > 0 ? "Resend OTP (" + left + "s)" : "Resend OTP";
        if (left <= 0) { btn.disabled = false; return; }
        tick();
      }, 1000);
    })();
  }
  function sendOtp(errEl, btn) {
    btn.disabled = true; errEl.textContent = "";
    return post("/auth/otp/request", { email: email }).then(function () {
      show(2);
      $("ovloSentTo").innerHTML = "OTP sent to <b></b>. Check Inbox, and Spam/Promotions if you do not see it. Valid for 10 minutes.";
      $("ovloSentTo").querySelector("b").textContent = email;
      $("ovloOk2").textContent = "";
      startResendCooldown();
      setTimeout(function () { $("ovloCode").focus(); }, 50);
    }).catch(function (e) { errEl.textContent = e.message; })
      .then(function () { btn.disabled = false; });
  }

  function mount() {
    if (isExisting()) return;
    document.body.appendChild(gate);
    document.body.style.overflow = "hidden";
    show(currentStep);
    // No Skip, no close button, backdrop/Esc do not dismiss. If the gate
    // is removed externally before registration completes, re-mount it at
    // the current step so name/phone/exam (step 3, after OTP) is shown.
    gate.addEventListener("click", function (e) { if (e.target === gate) e.stopPropagation(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !completed && document.body.contains(gate)) e.preventDefault();
    }, true);
    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (!completed && !isExisting() && !document.body.contains(gate)) {
          document.body.appendChild(gate);
          document.body.style.overflow = "hidden";
          show(currentStep);
        }
      }).observe(document.body, { childList: true });
    }
    // Keep the protected Welcome modal from opening over the OTP gate:
    // same skip flag its own Skip button sets (3 days). On OTP success we
    // write a complete ovl_profile, so Welcome stays closed for good.
    lsSet("ovl_profile_skip", String(Date.now()));
    var wm = document.getElementById("ovlProfileModal");
    if (wm) wm.hidden = true;

    $("ovloSend").onclick = function () {
      email = $("ovloEmail").value.trim().toLowerCase();
      if (!/^[a-z0-9._%+-]+@(gmail|googlemail)\.com$/.test(email)) {
        $("ovloErr1").textContent = "Please enter a valid Gmail ID (you@gmail.com).";
        return;
      }
      sendOtp($("ovloErr1"), $("ovloSend"));
    };
    $("ovloEmail").addEventListener("keydown", function (e) {
      if (e.key === "Enter") $("ovloSend").click();
    });
    $("ovloResend").onclick = function () {
      $("ovloErr2").textContent = "";
      post("/auth/otp/request", { email: email }).then(function () {
        $("ovloOk2").textContent = "New OTP sent ✔";
        startResendCooldown();
      }).catch(function (e) { $("ovloErr2").textContent = e.message; });
    };
    $("ovloChange").onclick = function () { show(1); $("ovloEmail").focus(); };
    $("ovloVerify").onclick = function () {
      var code = $("ovloCode").value.trim();
      if (!/^\d{6}$/.test(code)) { $("ovloErr2").textContent = "Enter the 6-digit OTP from your Gmail."; return; }
      var btn = $("ovloVerify"); btn.disabled = true; $("ovloErr2").textContent = "";
      post("/auth/otp/verify", { email: email, code: code }).then(function (j) {
        if (j.existing && j.profile) { finish(j.profile, j.session); return; }
        regToken = j.regToken || "";
        show(3);
        setTimeout(function () { $("ovloName").focus(); }, 50);
      }).catch(function (e) { $("ovloErr2").textContent = e.message; })
        .then(function () { btn.disabled = false; });
    };
    $("ovloCode").addEventListener("keydown", function (e) {
      if (e.key === "Enter") $("ovloVerify").click();
    });
    $("ovloRegister").onclick = function () {
      var name = $("ovloName").value.trim();
      var phone = $("ovloPhone").value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      var exam = $("ovloExam").value;
      var err = $("ovloErr3");
      if (name.length < 2) { err.textContent = "Please enter your name."; return; }
      if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = "Please enter a valid 10-digit mobile number."; return; }
      if (!exam) { err.textContent = "Please select what you are preparing for."; return; }
      var btn = $("ovloRegister"); btn.disabled = true; err.textContent = "";
      post("/auth/register", { regToken: regToken, name: name, phone: phone, exam: exam,
        optin: $("ovloOptin").checked }).then(function (j) {
          finish(j.profile, j.session);
        }).catch(function (e) { err.textContent = e.message; })
        .then(function () { btn.disabled = false; });
    };
    setTimeout(function () { var i = $("ovloEmail"); if (i) i.focus(); }, 80);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
