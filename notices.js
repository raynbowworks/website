/* =====================================================================
   RAYNBOW WORKS - NOTICES  (the only file to edit for notices)
   ---------------------------------------------------------------------
   1. CLOSURES: days the workshop is away (CNY, holidays, trips).
      The badge in the header turns yellow and says when you're back.
      { from: "YYYY-MM-DD", to: "YYYY-MM-DD", label: "Lunar New Year" }

   2. NOTICES: campaign / promotion / reminder cards.
      Each card shows ONLY between its "from" and "to" dates, pops up
      for a few seconds, then withdraws by itself (or visitors close it).
      {
        id:        "short-unique-name",     // change it to show again
        from:      "YYYY-MM-DD",            // first day it shows
        to:        "YYYY-MM-DD",            // last day it shows
        tag:       "CNY 2027 · ORDER CUT-OFF",
        title:     "Confirm by 22 Jan for delivery before CNY",
        text:      "",                      // optional extra line
        countdown: "2027-01-22T18:00",      // optional, Malaysia/Singapore time
        cta:       { label: "Book your slot on WhatsApp", wa: "sg" }
                   // wa: "sg" or "my" opens WhatsApp, or use url: "https://..."
      }
   Times are Malaysia / Singapore time (UTC+8).
   Preview any time: https://raynbowworks.com/?notice=preview
   ===================================================================== */
window.RW_NOTICES = {
  closures: [
    { from: "2027-02-05", to: "2027-02-25", label: "CNY & vacation" }
  ],
  notices: [
    // CNY 2027 - shows from 4 Jan, counts down to the order cut-off
    { id: "cny-2027-cutoff", from: "2027-01-04", to: "2027-01-25",
      tag: "CNY 2027 · ORDER CUT-OFF",
      title: "Confirm by Mon 25 Jan for delivery before CNY",
      text: "Last delivery before CNY is Thu 4 Feb. Final artwork by Mon 1 Feb.",
      countdown: "2027-01-25T18:00",
      cta: { label: "Book your slot on WhatsApp", wa: "sg" } },

    // After the cut-off, until the last delivery
    { id: "cny-2027-last", from: "2027-01-26", to: "2027-02-04",
      tag: "CNY 2027 · LAST DELIVERY THU 4 FEB",
      title: "Pre-CNY cut-off has passed. New orders go out Thu 4 Mar.",
      text: "We're away 5–25 Feb. Orders are still welcome anytime.",
      cta: { label: "Place an order", url: "https://order.raynbowworks.com" } },

    // While away
    { id: "cny-2027-away", from: "2027-02-05", to: "2027-02-25",
      tag: "AWAY FOR CNY · 5–25 FEB",
      title: "We're away, but still taking orders",
      text: "Orders sent now go out on our next delivery, Thu 4 Mar.",
      cta: { label: "Place an order", url: "https://order.raynbowworks.com" } },

    // Back from the break
    { id: "cny-2027-back", from: "2027-02-26", to: "2027-03-04",
      tag: "WE'RE BACK",
      title: "Back from CNY. Next delivery: Thu 4 Mar.",
      cta: { label: "Book your slot on WhatsApp", wa: "sg" } }
  ]
};

/* ---------------- engine below: no need to edit ---------------- */
(function () {
  var CFG = window.RW_NOTICES || { closures: [], notices: [] };
  var HOURS = { days: [1, 2, 3, 4, 5], open: 10, close: 18 };   // Mon-Fri 10am-6pm
  var SHOW_MS = 15000;                                           // card stays 15 s
  var WA = {
    sg: "https://wa.me/6593689306?text=Hi%20Raynbow%20Works%2C%20",
    my: "https://wa.me/601130168178?text=Hi%20Raynbow%20Works%2C%20"
  };
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var DAY = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  var preview = /[?&]notice=preview/.test(location.search);
  // "local" = Malaysia/Singapore wall-clock, held in a Date's UTC fields
  function nowLocal() { return new Date(Date.now() + 8 * 3600e3); }
  function parseDay(s) { var p = s.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function parseLocal(s) { // "YYYY-MM-DDTHH:MM" in UTC+8 -> real ms
    var m = s.match(/(\d+)-(\d+)-(\d+)(?:T(\d+):(\d+))?/);
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) - 8 * 3600e3;
  }
  function dayOnly(d) { return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  function fmt(ms) { var d = new Date(ms); return d.getUTCDate() + " " + MON[d.getUTCMonth()]; }
  function fmtRange(a, b) {
    var A = new Date(a), B = new Date(b);
    if (a === b) return fmt(a);
    return A.getUTCMonth() === B.getUTCMonth() ? A.getUTCDate() + "–" + fmt(b) : fmt(a) + " – " + fmt(b);
  }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var closures = (CFG.closures || []).map(function (c) { return { a: parseDay(c.from), b: parseDay(c.to), label: c.label || "" }; });
  var notices = CFG.notices || [];
  if (preview) {
    var t0 = dayOnly(nowLocal());
    closures = [{ a: t0, b: t0 + 4 * 864e5, label: "Preview" }];
    notices = [{
      id: "preview-" + Date.now(), from: "2000-01-01", to: "2999-12-31",
      tag: "PREVIEW · SAMPLE NOTICE", title: "Confirm by 22 Jan for delivery before CNY",
      text: "This is how a campaign or reminder looks.",
      countdown: new Date(Date.now() + 8 * 3600e3 + 36 * 864e5).toISOString().slice(0, 16),
      cta: { label: "Book your slot on WhatsApp", wa: "sg" }
    }];
  }

  function isOpenDay(ms) {
    var d = new Date(ms);
    if (HOURS.days.indexOf(d.getUTCDay()) < 0) return false;
    for (var i = 0; i < closures.length; i++) if (ms >= closures[i].a && ms <= closures[i].b) return false;
    return true;
  }

  /* ---------- status badge ---------- */
  function badgeState() {
    var n = nowLocal(), today = dayOnly(n), h = n.getUTCHours() + n.getUTCMinutes() / 60;
    for (var i = 0; i < closures.length; i++) {
      var c = closures[i];
      if (today >= c.a && today <= c.b) {
        var back = c.b + 864e5; while (!isOpenDay(back)) back += 864e5;
        return { tone: "away", text: "Away " + fmtRange(c.a, c.b) + " · back " + DAY[new Date(back).getUTCDay()] + " " + fmt(back) };
      }
    }
    var soon = closures.filter(function (c) { return c.a > today && c.a - today <= 21 * 864e5; })[0];
    var open = isOpenDay(today) && h >= HOURS.open && h < HOURS.close;
    if (open) return { tone: "open", text: soon ? "Open now · away " + fmtRange(soon.a, soon.b) : "Open now · Mon–Fri, 10am–6pm" };
    var next = today; if (h >= HOURS.open) next += 864e5;
    while (!isOpenDay(next)) next += 864e5;
    var when = next === today ? "today" : (next - today === 864e5 ? "tomorrow" : DAY[new Date(next).getUTCDay()]);
    return { tone: "closed", text: "Closed now · opens " + when + " 10am" };
  }

  function activeNotice() {
    var t = dayOnly(nowLocal());
    for (var i = 0; i < notices.length; i++) {
      var x = notices[i];
      if (t >= parseDay(x.from) && t <= parseDay(x.to) && (!x.countdown || parseLocal(x.countdown) > Date.now())) return x;
    }
    return null;
  }

  /* ---------- styles ---------- */
  var css = "" +
    "@keyframes rwSpin{to{transform:translate(-50%,-50%) rotate(1turn)}}" +
    "@keyframes rwPulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(2.6);opacity:0}}" +
    "@keyframes rwGlow{0%,100%{box-shadow:0 22px 60px rgba(0,0,0,.6),0 0 22px rgba(255,201,60,.18)}50%{box-shadow:0 22px 60px rgba(0,0,0,.6),0 0 38px rgba(31,111,192,.35)}}" +
    "@keyframes rwBar{from{transform:scaleX(1)}to{transform:scaleX(0)}}" +
    ".rw-badge{display:inline-flex;align-items:center;gap:8px;background:#0E1117;color:#E6E8EC;border-radius:999px;padding:7px 14px 7px 12px;font-size:13px;font-weight:600;line-height:1.2;border:0;font-family:inherit;white-space:nowrap}" +
    ".rw-badge[data-has-notice]{cursor:pointer}" +
    ".rw-badge i{position:relative;width:8px;height:8px;border-radius:50%;background:var(--rwc);flex:none}" +
    ".rw-badge i:after{content:'';position:absolute;inset:0;border-radius:50%;background:var(--rwc);animation:rwPulse 2.4s ease-out infinite;will-change:transform,opacity}" +
    ".rw-badge.open{--rwc:#25D366}.rw-badge.away{--rwc:#FFC93C}.rw-badge.closed{--rwc:#8A92A0}" +
    ".rw-badge.closed i:after{animation:none;display:none}" +
    "#rw-notice{position:fixed;left:24px;bottom:24px;z-index:45;width:360px;max-width:calc(100vw - 48px);border-radius:16px;padding:3px;overflow:hidden;" +
      "box-shadow:0 22px 60px rgba(0,0,0,.6),0 0 28px rgba(255,201,60,.18);opacity:0;transform:translateY(28px) scale(.97);pointer-events:none;" +
      "transition:opacity .55s ease,transform .55s cubic-bezier(.2,.9,.25,1);font-family:Inter,system-ui,sans-serif}" +
    "#rw-notice:not(.show):before{animation-play-state:paused}#rw-notice.show{opacity:1;transform:none;pointer-events:auto}" +
    "#rw-notice:before{content:'';position:absolute;left:50%;top:50%;width:200%;aspect-ratio:1;" +
      "background:conic-gradient(from 0deg,#E63946,#FFC93C,#1F6FC0,#25D366,#E63946 40%,transparent 40%,transparent 50%,#E63946 50%,#FFC93C,#1F6FC0,#E63946 90%,transparent 90%);" +
      "transform:translate(-50%,-50%);animation:rwSpin 3.2s linear infinite;will-change:transform}" +
    "#rw-notice .rw-in{position:relative;background:#151922;border-radius:14px;padding:16px 18px 18px;display:flex;flex-direction:column;gap:9px;overflow:hidden}" +
    "#rw-notice .rw-tag{font-size:11px;font-weight:800;letter-spacing:2px;color:#FFC93C;padding-right:28px}" +
    "#rw-notice .rw-title{margin:0;font-family:Marcellus,serif;font-weight:400;font-size:22px;line-height:1.25;color:#F4F5F7}" +
    "#rw-notice .rw-text{margin:0;font-size:14px;color:#C3C8D1}" +
    "#rw-notice .rw-cd{display:flex;gap:6px;font-variant-numeric:tabular-nums}" +
    "#rw-notice .rw-cd span{background:#0E1117;border:1px solid #2a3140;border-radius:6px;padding:4px 8px;font-size:13px;color:#8A92A0}" +
    "#rw-notice .rw-cd b{color:#fff}" +
    "#rw-notice .rw-cta{color:#25D366;font-weight:700;font-size:14px;text-decoration:none}" +
    "#rw-notice .rw-x{position:absolute;right:10px;top:10px;width:30px;height:30px;border-radius:50%;border:0;background:#0E1117;color:#C3C8D1;font-size:18px;line-height:1;cursor:pointer}" +
    "#rw-notice .rw-x:hover{color:#fff}" +
    "#rw-notice .rw-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#E63946,#FFC93C,#1F6FC0);transform-origin:left}" +
    "@media(max-width:700px){#rw-notice{left:12px;bottom:16px;width:auto;right:86px;max-width:none}#rw-notice .rw-title{font-size:19px}}" +
    "@media(prefers-reduced-motion:reduce){#rw-notice:before,.rw-badge i:after{animation:none}#rw-notice{transition:opacity .3s}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- render ---------- */
  var notice = activeNotice();

  function mountBadge() {
    var slot = document.getElementById("rw-status");
    if (!slot) return;
    var s = badgeState();
    var b = document.createElement(notice ? "button" : "span");
    b.className = "rw-badge " + s.tone;
    b.innerHTML = "<i></i>" + esc(s.text);
    if (notice) { b.type = "button"; b.setAttribute("data-has-notice", ""); b.title = "Show the latest notice"; b.addEventListener("click", function () { showCard(true); }); }
    slot.innerHTML = ""; slot.appendChild(b);
  }

  var card, timer, left = SHOW_MS, started = 0, cdTimer;
  function buildCard() {
    var n = notice, cta = "";
    if (n.cta) {
      var href = n.cta.url || (WA[n.cta.wa || "sg"] + encodeURIComponent("I saw your notice: " + (n.title || "")));
      cta = '<a class="rw-cta" target="_blank" rel="noopener" href="' + esc(href) + '">' + esc(n.cta.label || "Message us") + " &rarr;</a>";
    }
    card = document.createElement("div");
    card.id = "rw-notice"; card.setAttribute("role", "status"); card.setAttribute("aria-live", "polite");
    card.innerHTML = '<div class="rw-in">' +
      '<button type="button" class="rw-x" aria-label="Close notice">&times;</button>' +
      (n.tag ? '<span class="rw-tag">' + esc(n.tag) + "</span>" : "") +
      '<p class="rw-title">' + esc(n.title) + "</p>" +
      (n.text ? '<p class="rw-text">' + esc(n.text) + "</p>" : "") +
      (n.countdown ? '<div class="rw-cd" aria-label="Time left"></div>' : "") +
      cta + '<div class="rw-bar"></div></div>';
    document.body.appendChild(card);
    card.querySelector(".rw-x").addEventListener("click", hideCard);
    ["mouseenter", "focusin", "touchstart"].forEach(function (e) { card.addEventListener(e, pause, { passive: true }); });
    ["mouseleave", "focusout"].forEach(function (e) { card.addEventListener(e, resume); });
    if (n.countdown) { tick(); cdTimer = setInterval(tick, 30000); }
  }
  function tick() {
    var ms = parseLocal(notice.countdown) - Date.now(), el = card.querySelector(".rw-cd");
    if (ms <= 0) { el.style.display = "none"; return; }
    var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    function p(x) { return (x < 10 ? "0" : "") + x; }
    el.innerHTML = "<span><b>" + d + "</b> days</span><span><b>" + p(h) + "</b> hrs</span><span><b>" + p(m) + "</b> min</span>";
  }
  function runBar(ms) {
    var bar = card.querySelector(".rw-bar");
    bar.style.animation = "none"; void bar.offsetWidth;
    bar.style.animation = "rwBar " + ms + "ms linear forwards";
  }
  function pause() {
    if (!timer) return;
    clearTimeout(timer); timer = null; left -= Date.now() - started;
    card.querySelector(".rw-bar").style.animationPlayState = "paused";
  }
  function resume() {
    if (timer || !card.classList.contains("show")) return;
    started = Date.now(); timer = setTimeout(hideCard, Math.max(left, 3000));
    card.querySelector(".rw-bar").style.animationPlayState = "running";
  }
  function showCard(again) {
    if (!card) buildCard();
    left = again ? 10000 : SHOW_MS; started = Date.now();
    clearTimeout(timer); timer = setTimeout(hideCard, left);
    runBar(left);
    requestAnimationFrame(function () { card.classList.add("show"); });
  }
  function hideCard() {
    clearTimeout(timer); timer = null;
    if (card) card.classList.remove("show");
    try { sessionStorage.setItem("rw-seen-" + notice.id, "1"); } catch (e) {}
  }

  function start() {
    mountBadge();
    setInterval(mountBadge, 5 * 60e3);
    if (!notice) return;
    var seen = false; try { seen = !!sessionStorage.getItem("rw-seen-" + notice.id); } catch (e) {}
    if (!seen || preview) setTimeout(function () { showCard(false); }, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
