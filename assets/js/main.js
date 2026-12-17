/* Renders the portfolio from window.PORTFOLIO (assets/js/data.js) in a Material 3 layout.
   You normally do not need to edit this file. */
(function () {
  var D = window.PORTFOLIO;
  if (!D) return;
  var P = D.profile;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function icon(name) { return '<span class="ms" aria-hidden="true">' + esc(name) + "</span>"; }
  function chips(list) {
    if (!list || !list.length) return "";
    return '<ul class="chips">' + list.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function btn(kind, href, label, ic, ext) {
    return '<a class="btn ' + kind + '" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
      (ic ? icon(ic) : "") + "<span>" + esc(label) + "</span></a>";
  }

  // Snackbar
  var snackTimer;
  function snack(msg) {
    var s = $("snackbar");
    s.textContent = msg;
    s.classList.add("show");
    clearTimeout(snackTimer);
    snackTimer = setTimeout(function () { s.classList.remove("show"); }, 2400);
  }

  // Theme toggle (remembers choice when the browser allows it)
  var root = document.documentElement;
  function currentTheme() {
    return root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function syncThemeIcon() { $("themeIcon").textContent = currentTheme() === "dark" ? "light_mode" : "dark_mode"; }
  try { var saved = localStorage.getItem("theme"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  syncThemeIcon();
  $("themeBtn").addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    syncThemeIcon();
  });

  // App bar lifts when the page scrolls, as Material top app bars do
  var bar = $("appBar");
  function lift() { bar.classList.toggle("lifted", window.scrollY > 4); }
  window.addEventListener("scroll", lift, { passive: true });
  lift();

  // Hero
  $("brand").textContent = P.initials;
  $("brandName").textContent = P.name;
  if (P.photo) {
    $("avatarSlot").outerHTML = '<img class="avatar" src="' + esc(P.photo) + '" alt="' + esc(P.name) + '" width="72" height="72">';
  }
  $("heroRole").textContent = P.role;
  $("heroLoc").textContent = P.location;
  $("heroName").textContent = P.name;
  $("heroTagline").textContent = P.tagline;
  $("heroIntro").textContent = P.intro;
  $("heroAvail").textContent = P.availability;
  var ctas = btn("filled", P.resumePdf, "Download resume", "download", true) + btn("tonal", "#contact", "Contact me", "mail");
  P.links.forEach(function (l) { ctas += btn("outlined", l.url, l.label, "open_in_new", true); });
  $("heroCtas").innerHTML = ctas;

  // Test run console
  var T = D.testRun;
  var html = '<span class="line"><span class="dim">$ </span><span class="cmd">' + esc(T.command) + "</span></span>";
  T.tests.forEach(function (t, i) {
    html += '<span class="line" style="animation-delay:' + (0.15 + i * 0.12) + 's">test_rakesh.py::' + esc(t) + ' <span class="ok">PASSED</span></span>';
  });
  html += '<span class="line sum" style="animation-delay:' + (0.2 + T.tests.length * 0.12) + 's">===== ' + esc(T.summary) + " =====</span>";
  $("testRun").innerHTML = html;

  // Stats
  $("stats").innerHTML = D.stats.map(function (s) {
    return '<div class="stat"><b>' + esc(s.value) + "</b><span>" + esc(s.label) + "</span></div>";
  }).join("");

  // About
  $("aboutBody").innerHTML = D.about.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");

  // Projects I built
  if (D.buildsNote) {
    $("vibeNote").innerHTML = icon("auto_awesome") + "<div><b>" + esc(D.buildsNote.title) + "</b><p>" + esc(D.buildsNote.text) + "</p></div>";
  } else {
    $("vibeNote").hidden = true;
  }
  $("buildCards").innerHTML = (D.builds || []).map(function (b) {
    var feats = b.features && b.features.length
      ? '<ul class="feats">' + b.features.map(function (f) { return "<li>" + icon("check_circle") + "<span>" + esc(f) + "</span></li>"; }).join("") + "</ul>"
      : "";
    var acts = "";
    if (b.live) acts += btn("filled", b.live, "Open site", "open_in_new", true);
    if (b.download) acts += btn("tonal", b.download, "Download", "download", true);
    if (b.repo) acts += btn("outlined", b.repo, "View code", "code", true);
    if (b.privacy) acts += btn("text", b.privacy, "Privacy policy", "", false);
    return '<article class="card elevated build">' +
      '<div class="build-head"><span class="build-icon">' + icon(b.icon || "rocket_launch") + "</span>" +
      "<div><h3>" + esc(b.name) + '</h3><p class="kind">' + esc(b.kind) + "</p></div>" +
      '<span class="vibe-chip">' + icon("auto_awesome") + "Vibe coded</span></div>" +
      '<p class="summary">' + esc(b.summary) + "</p>" + feats + chips(b.tags) +
      (acts ? '<div class="card-actions">' + acts + "</div>" : "") +
      "</article>";
  }).join("");

  // Selected work (case studies)
  $("projects").innerHTML = D.projects.map(function (p) {
    return '<article class="card outlined"><h3>' + esc(p.title) + '</h3><p class="kind">' + esc(p.context) + "</p>" +
      "<dl><dt>Problem</dt><dd>" + esc(p.problem) + "</dd><dt>Approach</dt><dd>" + esc(p.solution) +
      "</dd><dt>Result</dt><dd>" + esc(p.outcome) + "</dd></dl>" + chips(p.tags) +
      (p.repo ? '<div class="card-actions">' + btn("text", p.repo, "View code", "code", true) + "</div>" : "") +
      "</article>";
  }).join("");

  // Experience
  $("timeline").innerHTML = D.experience.map(function (j, i) {
    var pts = "<ul>" + j.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
    return '<li class="card filled job"><details' + (i === 0 ? " open" : "") + ">" +
      '<summary><div class="job-head"><h3>' + esc(j.role) + '</h3><p class="org">' + esc(j.company) +
      '</p><p class="meta">' + esc(j.dates) + " · " + esc(j.project) + " · " + esc(j.location) + "</p></div>" +
      '<span class="expand">' + icon("expand_more") + "</span></summary>" +
      pts + chips(j.stack) + "</details></li>";
  }).join("");

  // Skills
  $("skillGrid").innerHTML = D.skills.map(function (g) {
    return '<div class="card filled"><h3>' + esc(g.group) + "</h3>" + chips(g.items) + "</div>";
  }).join("");

  // Education and awards
  $("eduList").innerHTML = D.education.map(function (e) {
    return "<li>" + icon("school") + "<div><b>" + esc(e.degree) + "</b><span>" + esc(e.school) + "</span><small>" + esc(e.dates) + "</small></div></li>";
  }).join("");
  $("awardList").innerHTML = D.awards.map(function (a) {
    return "<li>" + icon("emoji_events") + "<div><b>" + esc(a) + "</b></div></li>";
  }).join("") + "<li>" + icon("translate") + "<div><b>Languages</b><span>" + esc(D.languages.join(", ")) + "</span></div></li>";

  // Contact
  var items = [
    { k: "Email", ic: "mail", v: P.email, href: "mailto:" + P.email, copy: true },
    { k: "Phone", ic: "call", v: P.phone, href: "tel:" + P.phone.replace(/\s/g, ""), copy: true },
    { k: "Location", ic: "location_on", v: P.location }
  ].concat(P.links.map(function (l) {
    return { k: l.label, ic: "link", v: l.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""), href: l.url, ext: true };
  }));
  $("contactGrid").innerHTML = items.map(function (it) {
    var val = it.href
      ? '<a href="' + esc(it.href) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(it.v) + "</a>"
      : "<span>" + esc(it.v) + "</span>";
    return '<div class="card outlined contact-item"><span class="contact-icon">' + icon(it.ic) + "</span>" +
      "<div><small>" + esc(it.k) + "</small>" + val + "</div>" +
      (it.copy ? '<button class="icon-btn copy" type="button" data-copy="' + esc(it.v) + '" aria-label="Copy ' + esc(it.k.toLowerCase()) + '">' + icon("content_copy") + "</button>" : "") +
      "</div>";
  }).join("");
  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var txt = b.getAttribute("data-copy");
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { snack("Copied " + txt); }, function () { snack(txt); });
      else snack(txt);
    });
  });

  $("footer").innerHTML = "<span>© " + new Date().getFullYear() + " " + esc(P.name) + "</span><span>" + esc(P.location) + " · " + esc(P.email) + "</span>";

  // Highlight the section in view in the tabs and the bottom navigation bar
  var links = document.querySelectorAll(".tabs a, .nav-bar a");
  var ids = ["builds", "work", "experience", "skills", "contact"];
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ids.forEach(function (id) { var el = $(id); if (el) io.observe(el); });
  }
})();
