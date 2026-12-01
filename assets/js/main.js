/*
 * 공통 헤더/푸터와 각 페이지 내용을 data/*.js 에서 읽어 그립니다.
 * 내용 수정은 data 폴더에서 하시고, 이 파일은 구조를 바꿀 때만 수정하면 됩니다.
 */
(function () {
  "use strict";

  const L = window.LAB || {};
  const S = L.site || {};
  const ILLUS = window.ILLUS || {};
  const page = document.body.dataset.page;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const setHTML = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-").replace(/^-|-$/g, "");
  const pad = (n) => String(n).padStart(2, "0");

  // 별표 기호 (워드마크 가운데)
  const STAR =
    '<svg class="star" viewBox="-50 -50 100 100" aria-hidden="true">' +
    '<line x1="0" y1="-50" x2="0" y2="50"/><line x1="-50" y1="-30" x2="50" y2="30"/><line x1="-50" y1="30" x2="50" y2="-30"/>' +
    '<path d="M0 -9 L4 0 L0 9 L-4 0 Z" class="star-core"/></svg>';
  const wordmark = (w) => (w && w.length === 2 ? "<span>" + esc(w[0]) + "</span>" + STAR + "<span>" + esc(w[1]) + "</span>" : "");
  const art = (o) => (o.image ? '<img src="' + esc(o.image) + '" alt="" loading="lazy">' : ILLUS[o.illustration] ? ILLUS[o.illustration]() : "");

  // 메일 주소는 링크 없이 이미지로만 보여줍니다 (스크래핑 방지). 방문자가 보고 직접 입력합니다.
  function email(o, cls) {
    if (!o || !o.emailImage) return "";
    return '<span class="email' + (cls ? " " + cls : "") + '"><img src="' + esc(o.emailImage) + '" alt="이메일 주소 (이미지)" decoding="async"></span>';
  }

  /* ================= Header ================= */
  const NAV = [
    ["home", "Home", "index.html"],
    ["overview", "Overview", "overview.html"],
    ["news", "News", "news.html"],
    ["research", "Research", "research.html"],
    ["people", "People", "people.html"],
    ["publications", "Publications", "publications.html"],
    ["teaching", "Teaching", "teaching.html"],
    ["tutorials", "Tutorials", "tutorials.html"],
    ["facilities", "Facilities", "facilities.html"]
  ];
  (function header() {
    const joinHref = page === "home" ? "#join" : "index.html#join";
    $("#site-header").innerHTML =
      '<div class="wrap header-inner">' +
      '<a class="brand" href="index.html"><img src="assets/img/logo/logo-horizontal-light.svg" alt="NextGen Lab, ' + esc(S.shortName || "") + ' 홈" width="755" height="105"></a>' +
      '<button type="button" class="theme-toggle" id="theme-toggle" role="switch" aria-checked="true" aria-label="Dark mode" title="Light / Dark">' +
        '<span class="tt-track" aria-hidden="true"><span class="tt-knob"></span>' +
        '<span class="tt-icon tt-sun"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg></span>' +
        '<span class="tt-icon tt-moon"><svg viewBox="0 0 24 24"><path d="M20.2 14.6A8.4 8.4 0 1 1 9.4 3.8a6.6 6.6 0 0 0 10.8 10.8z"/></svg></span>' +
      "</span></button>" +
      '<a class="nav-cta row-cta" href="' + joinHref + '">Join us</a>' +
      '<button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>' +
      '<nav class="site-nav" id="site-nav" aria-label="Main"><ul>' +
      NAV.map(([key, label, href]) => '<li><a href="' + href + '"' + (key === page ? ' aria-current="page"' : "") + ">" + label + "</a></li>").join("") +
      '<li class="li-cta"><a class="nav-cta" href="' + joinHref + '">Join us</a></li>' +
      "</ul></nav></div>";

    const hdr = $("#site-header");

    // 화면 테마 (라이트 / 다크): 로고 오른쪽 토글. 선택은 브라우저에 저장
    const tgl = $("#theme-toggle", hdr);
    const metaColor = document.querySelector('meta[name="theme-color"]');
    function applyTheme(t, save) {
      document.documentElement.setAttribute("data-theme", t);
      tgl.setAttribute("aria-checked", String(t === "dark"));
      tgl.setAttribute("aria-label", t === "dark" ? "Dark mode (switch to light)" : "Light mode (switch to dark)");
      if (metaColor) metaColor.setAttribute("content", t === "light" ? "#EBEBE8" : "#17181A");
      if (save) { try { localStorage.setItem("ncsl-theme", t); } catch (e) {} }
    }
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", false);   // 기본은 라이트
    tgl.addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light", true));

    const onScroll = () => hdr.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 로고 + 메뉴가 한 줄에 안 들어가면 메뉴를 둘째 줄로 내려서 항상 보이게 (휴대폰 화면만 MENU 버튼)
    function fitNav() {
      const inner = $(".header-inner", hdr), brand = $(".brand", hdr), ul = $(".site-nav ul", hdr);
      if (!inner || !brand || !ul) return;
      hdr.classList.remove("is-collapsed", "is-two-row");
      if (getComputedStyle($(".nav-toggle", hdr)).display === "none") {
        const cs = getComputedStyle(inner);
        const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const tg = $(".theme-toggle", hdr), tgs = tg ? getComputedStyle(tg) : null;
        const tgw = tg ? tg.getBoundingClientRect().width + parseFloat(tgs.marginLeft) + 24 : 0;
        const need = brand.getBoundingClientRect().width + tgw + ul.scrollWidth + 24;
        hdr.classList.toggle("is-two-row", need > avail);
      }
      document.documentElement.style.setProperty("--header-h", hdr.offsetHeight + "px");   // 스크롤 위치 보정용
    }
    let fitT = 0;
    window.addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(fitNav, 60); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNav);
    fitNav();

    const toggle = $("#nav-toggle"), nav = $("#site-nav");
    const setMenu = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    };
    toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  })();

  /* ================= Footer ================= */
  (function footer() {
    const c = L.contact || {};
    $("#site-footer").innerHTML =
      '<div class="wrap"><div class="hatch" aria-hidden="true"></div><div class="footer-inner">' +
      '<div><img class="footer-logo" src="assets/img/logo/logo-horizontal-light.svg" alt="NextGen Lab" width="755" height="105"><p>' + esc(S.name) + "<br>" + esc(S.department) + ", " + esc(S.university) + "</p></div>" +
      '<div><p class="caps">Visit</p>' + (c.address ? "<p>" + c.address + "</p>" : "") + "</div>" +
      '<div><p class="caps">Contact</p>' + (c.emailImage ? "<p>" + email(c) + "</p>" : "") +
      '<p class="footer-copy">&copy; ' + new Date().getFullYear() + " " + esc(S.shortName) + "</p></div>" +
      "</div></div>";
  })();

  /* ================= Helpers ================= */
  function initials(name) {
    const n = String(name).replace(/\(.*?\)/g, "").trim();
    if (/[\uAC00-\uD7A3]/.test(n)) {
      const c = n.replace(/\s+/g, "");
      return c.length >= 3 ? c.slice(1, 3) : c.slice(0, 2);
    }
    const parts = n.split(/[\s-]+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  function avatar(p) {
    if (p.photo) return '<img class="avatar' + (p.photoFit === "contain" ? " avatar-line" : "") + '" src="' + esc(p.photo) + '" alt="" loading="lazy">';
    return '<span class="avatar" aria-hidden="true">' + esc(initials(p.name)) + "</span>";
  }
  const fmtDate = (d) => String(d).split("-").filter(Boolean).join(".");
  function arrowList(items) {
    return '<ul class="arrow-list">' + items.map((i) => "<li>" + i + "</li>").join("") + "</ul>";
  }
  function lists(arr) {
    return (arr || [])
      .filter((l) => l.items && l.items.length)
      .map((l) => '<div class="info-block"><p class="caps">' + esc(l.label) + "</p>" + arrowList(l.items) + "</div>")
      .join("");
  }
  // Sponsors 로고 칸 (연구 주제, 뉴스 공용). showEmpty 가 true 면 로고가 없을 때 빈 칸을 보여줌
  // color: true 이면 색상판(logoColor)이 있는 로고는 그것을 흰 칸 위에 씀 (연구 주제 슬라이드)
  function sponsorBlock(list, showEmpty, cls, label, color) {
    const items = (list || []).filter((x) => x && (x.logo || x.name));
    if (!items.length && !showEmpty) return "";
    const one = (x) => {
      const col = color && x.logoColor, src = col ? x.logoColor : x.logo, k = "sponsor" + (col ? " sponsor-color" : "");
      const inner = src ? '<img src="' + esc(src) + '" alt="' + esc(x.name || "") + '" loading="lazy">' : '<span class="caps">' + esc(x.name) + "</span>";
      return "<li>" + (x.url ? '<a class="' + k + '" href="' + esc(x.url) + '">' + inner + "</a>" : '<span class="' + k + '">' + inner + "</span>") + "</li>";
    };
    return '<div class="info-block sponsor-block' + (cls ? " " + cls : "") + '"><p class="caps">' + esc(label || "Sponsors") + '</p><ul class="sponsor-logos">' +
      (items.length ? items.map(one).join("") : '<li><span class="sponsor sponsor-empty caps" aria-label="로고 자리">Logo</span></li>') +
      "</ul></div>";
  }
  // Partners (공동연구기관·협력 대학) 로고 칸: 지정된 항목에만 표시
  function partnerBlock(list, cls, color) {
    return sponsorBlock(list, false, "partner-block" + (cls ? " " + cls : ""), "Partners", color);
  }
  // 연구실 위치 안내: 로고와 호실(위), 약도와 표(왼쪽), 항공사진(오른쪽). 사진의 건물과 표의 행이 서로 연결되어 강조됨
  function locationBlock(Lc) {
    if (!Lc || !Lc.rows || !Lc.rows.length) return "";
    const cols = Lc.columns || ["Key", "Building", "Description"];
    const id = (r) => "k" + String(r.key || "").replace(/[^0-9A-Za-z]/g, "");
    const rows = Lc.rows.map((r) => r.gap
      ? '<tr class="loc-gap" aria-hidden="true"><td colspan="3"></td></tr>'
      : '<tr data-key="' + id(r) + '"' + (r.shape ? ' tabindex="0"' : "") + "><td>" + esc(r.key || "") + "</td><td>" + esc(r.building || "") +
        (r.ko ? '<span class="loc-ko">' + esc(r.ko) + "</span>" : "") + "</td><td>" + esc(r.desc || "") + "</td></tr>").join("");
    const [W, H] = Lc.aerialSize || [1483, 1125];
    const vb = (Lc.aerialView || [0, 0, W, H]).join(" ");
    const hot = Lc.rows.filter((r) => r.shape).map((r) =>
      '<polygon class="loc-hot" data-key="' + id(r) + '" tabindex="0" role="button" aria-label="' + esc((r.key || "") + " " + (r.building || "")) + '" points="' +
      r.shape.map((p) => p.join(",")).join(" ") + '"/>').join("");
    const room = Array.isArray(Lc.room) ? Lc.room : Lc.room ? [Lc.room] : [];
    return '<section class="loc" aria-label="' + esc(Lc.title || "Location") + '">' +
      (Lc.logo ? '<img class="loc-logo" src="' + esc(Lc.logo) + '" alt="NextGen Lab">' : "") +
      (room.length ? '<p class="loc-room" aria-label="연구실 위치 ' + esc(room.join("-")) + '">' + room.map((t) => esc(t).replace(/→/g, '<span class="arr">→</span>')).join("<br>") + "</p>" : "") +
      (Lc.minimap ? '<img class="loc-mini" src="' + esc(Lc.minimap) + '" alt="IT & AI Cluster, 경북대학교 대구캠퍼스 약도" loading="lazy">' : "") +
      '<table class="loc-table"><thead><tr>' + cols.map((c) => '<th scope="col">' + esc(c) + "</th>").join("") + "</tr></thead><tbody>" + rows + "</tbody></table>" +
      (Lc.aerial
        ? '<figure class="loc-aerial"><svg class="loc-map" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" role="group" aria-label="경북대학교 IT·AI 클러스터 항공사진. 번호 건물에 마우스를 올리면 표와 연결됩니다">' +
          '<defs><mask id="loc-dim-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/><polygon class="loc-hole" points="" fill="#000"/></mask></defs>' +
          '<image href="' + esc(Lc.aerial) + '" x="0" y="0" width="' + W + '" height="' + H + '"/>' +
          '<rect class="loc-dim" x="0" y="0" width="' + W + '" height="' + H + '" mask="url(#loc-dim-mask)"/>' +
          (Lc.callout ? calloutSvg(Lc.callout) : "") + hot +
          "</svg></figure>"
        : "") +
      '<svg class="loc-link" aria-hidden="true"><path d=""/><circle r="3.5"/><circle r="3.5"/></svg>' +
      "</section>";
  }
  // 사진 위 안내 문구와 화살표 (예: WE ARE HERE. → 1번 건물)
  function calloutSvg(c) {
    const [tx, ty] = c.at, [ax, ay] = c.to, [sx, sy] = c.from || [tx + 40, ty + 16];
    const mx = (sx + ax) / 2 + (c.bend || 30), my = (sy + ay) / 2;
    const ang = Math.atan2(ay - my, ax - mx), L = 22, Wd = 11;
    const p1 = [ax - L * Math.cos(ang) + Wd * Math.sin(ang), ay - L * Math.sin(ang) - Wd * Math.cos(ang)];
    const p2 = [ax - L * Math.cos(ang) - Wd * Math.sin(ang), ay - L * Math.sin(ang) + Wd * Math.cos(ang)];
    return '<g class="loc-callout" aria-hidden="true">' +
      '<text x="' + tx + '" y="' + ty + '">' + esc(c.text) + "</text>" +
      // 화살표: 사진 위에서 잘 보이도록 흰 선 + 아래에 어두운 테두리
      '<path class="co-halo" d="M' + sx + " " + sy + " Q" + mx + " " + my + " " + ax + " " + ay + '"/>' +
      '<path class="co-line" d="M' + sx + " " + sy + " Q" + mx + " " + my + " " + ax + " " + ay + '"/>' +
      '<polygon class="co-head" points="' + ax + "," + ay + " " + p1.map((v) => v.toFixed(1)).join(",") + " " + p2.map((v) => v.toFixed(1)).join(",") + '"/>' +
      "</g>";
  }
  function initLocation() {
    const root = $(".loc");
    if (!root) return;
    const hole = $(".loc-hole", root), link = $(".loc-link", root), path = $("path", link), dots = $$("circle", link);
    const aerial = $(".loc-aerial", root), table = $(".loc-table", root);
    let active = null, pinned = false;
    function drawLink() {
      if (!active) { link.classList.remove("is-on"); return; }
      const tr = $('tr[data-key="' + active + '"]', table), poly = $('.loc-hot[data-key="' + active + '"]', root);
      const R = root.getBoundingClientRect(), t = tr.getBoundingClientRect(), b = poly.getBoundingClientRect(), a = aerial.getBoundingClientRect();
      if (a.left < t.right) { link.classList.remove("is-on"); return; }    // 사진이 표 오른쪽에 있을 때만 선을 그림
      const sx = t.right - R.left, sy = t.top + t.height / 2 - R.top;
      const ex = b.left - R.left, ey = b.top + b.height / 2 - R.top;        // 건물 왼쪽 가장자리 가운데
      const mx = (t.right + a.left) / 2 - R.left;
      path.setAttribute("d", "M" + sx + " " + sy + " H" + mx + " L" + ex + " " + ey);
      dots[0].setAttribute("cx", sx); dots[0].setAttribute("cy", sy);
      dots[1].setAttribute("cx", ex); dots[1].setAttribute("cy", ey);
      link.setAttribute("width", R.width); link.setAttribute("height", R.height);
      link.classList.add("is-on");
    }
    function setActive(key) {
      active = key;
      root.classList.toggle("has-active", !!key);
      $$("[data-key]", root).forEach((el) => el.classList.toggle("is-active", el.dataset.key === key));
      const poly = key ? $('.loc-hot[data-key="' + key + '"]', root) : null;
      hole.setAttribute("points", poly ? poly.getAttribute("points") : "");
      drawLink();
    }
    $$("[data-key]", root).forEach((el) => {
      if (!$('.loc-hot[data-key="' + el.dataset.key + '"]', root)) return;
      el.addEventListener("mouseenter", () => { if (!pinned) setActive(el.dataset.key); });
      el.addEventListener("mouseleave", () => { if (!pinned) setActive(null); });
      el.addEventListener("focus", () => setActive(el.dataset.key));
      el.addEventListener("blur", () => { if (!pinned) setActive(null); });
      el.addEventListener("click", () => {          // 터치 화면: 눌러서 고정, 다시 누르면 해제
        if (pinned && active === el.dataset.key) { pinned = false; setActive(null); }
        else { pinned = true; setActive(el.dataset.key); }
      });
    });
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawLink, 80); });
  }
  // 다른 페이지에서 #아이디 로 들어왔을 때 (내용이 그려진 뒤) 그 위치로 스크롤하고 잠깐 강조
  function jumpTo(id) {
    const el = id && document.getElementById(id);
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollIntoView({ block: "start" });
      el.classList.remove("is-target"); void el.offsetWidth; el.classList.add("is-target");
      setTimeout(() => el.classList.remove("is-target"), 2400);
    });
  }
  function newsIds(all) {
    const seen = {};
    return all.map((n) => { const k = n.date; seen[k] = (seen[k] || 0) + 1; return "n-" + String(k).replace(/\D/g, "") + (seen[k] > 1 ? "-" + (seen[k] - 1) : ""); });
  }
  function newsRow(n, id, mode) {
    const body = n.body
      ? mode === "full"
        ? '<div class="news-body">' + n.body + "</div>"
        : '<details class="news-details"><summary>자세히 보기</summary><div class="news-body">' + n.body + "</div></details>"
      : "";
    const media = n.image
      ? '<figure class="news-media' + (n.imageFit === "contain" ? " is-contain" : "") + (n.imageHover ? " has-hover" : "") + '"><div class="media-stack">' +
        '<img class="media-base" src="' + esc(n.image) + '" alt="' + esc(n.imageAlt || "") + '" loading="lazy">' +
        (n.imageHover ? '<img class="media-hover" src="' + esc(n.imageHover) + '" alt="" aria-hidden="true" loading="lazy">' : "") +
        "</div></figure>"
      : "";
    return '<article class="news-row' + (n.image ? " has-media" : "") + '" id="' + id + '">' +
      '<div class="news-side"><p class="caps news-date"><time datetime="' + esc(n.date) + '">' + esc(fmtDate(n.date)) + "</time></p>" + media + "</div>" +
      '<div class="news-main"><h3>' + esc(n.title) + "</h3>" +
      (n.summary ? '<p class="news-summary">' + n.summary + "</p>" : "") +
      body + sponsorBlock(n.sponsors, false, "news-sponsors") + partnerBlock(n.partners, "news-sponsors") + "</div>" +
      '<p class="caps news-tag">' + esc(n.tag || "") + "</p></article>";
  }
  const band = (label, num, tag) => '<div class="band"><' + (tag || "p") + ' class="band-label">' + label + "</" + (tag || "p") + '><p class="band-num">' + num + "</p></div>";

  /* ================= Home ================= */
  if (page === "home") {
    const H = S.hero || {};
    setHTML("#hero-label", esc(H.label || S.shortName));
    setHTML("#hero-headline", (S.tagline || esc(S.name)) + ' <span class="ne" aria-hidden="true">&#8599;</span>');
    const ex = (S.explore && S.explore.items) || [];
    const drawRow = (i) =>
      '<a class="drawing" href="' + esc(i.link || "research.html") + '"><span class="drawing-label">' + esc(i.name) + "</span>" +
      '<span class="drawing-art">' + art(i) + "</span></a>";
    setHTML("#hero-drawings", ex.filter((i) => i.side !== "left").map(drawRow).join(""));
    setHTML("#hero-drawings-left", ex.filter((i) => i.side === "left").map(drawRow).join(""));   // 왼쪽 소개 문장 아래
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      $$(".hero-card .illus").forEach((el) => el.pauseAnimations && el.pauseAnimations());
    }
    setHTML("#hero-info", (H.info || []).map((c) =>
      '<div class="info' + (c.label ? " info-split" : "") + '">' + (c.label ? '<p class="caps info-key">' + esc(c.label) + (c.text ? " &rarr;" : "") + "</p>" : "") +
      (c.items ? '<ul class="caps arrow-list">' + c.items.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "") +
      (c.text ? '<p class="caps">' + esc(c.text) + "</p>" : "") + "</div>").join(""));
    setHTML("#hero-wordmark", wordmark(H.wordmark));

    const all = L.news || [];
    const ids = newsIds(all);
    const limit = L.newsLimit || 4;
    setHTML("#news-list", all.slice(0, limit).map((n, i) => newsRow(n, ids[i], "short")).join("") ||
      '<p class="empty">아직 등록된 소식이 없습니다. data/news.js 에 항목을 추가해 주세요.</p>');
    if (all.length > limit) {
      setHTML("#news-foot", '<a class="btn-box btn-wide" href="news.html"><span>이전 소식 보기 (전체 ' + all.length + '건)</span><span aria-hidden="true">&rarr;</span></a>');
    }

    // Join us
    (function join() {
      const J = L.join || {};
      const c = L.contact || {};
      const quotes = J.quotes || [];
      setHTML("#join-title", esc(J.title || "Join us"));
      let html = "";

      if (quotes.length) {
        // 같은 인물은 그림을 한 번만 만들고, 인용문이 바뀔 때 해당 인물 그림으로 전환
        const people = [];
        quotes.forEach((q) => { if (!people.some((p) => p.by === q.by)) people.push(q); });
        const pic = (q) =>
          q.portraitImage
            ? (/\.svg$/i.test(q.portraitImage)
                ? '<img class="portrait-line" src="' + esc(q.portraitImage) + '" alt="' + esc(q.by) + ' 외곽선 그림">'
                : '<div class="portrait-ink"><img src="' + esc(q.portraitImage) + '" alt="' + esc(q.by) + ' 초상 그림"></div>')
          : q.photo ? '<img src="' + esc(q.photo) + '" alt="' + esc(q.by) + '">'
          : ILLUS[q.portrait] ? ILLUS[q.portrait]() : "";
        html += '<div class="quote-grid">' +
          '<div class="portraits">' + people.map((q, i) =>
            '<figure class="portrait fade' + (i === 0 ? " is-active" : "") + '" data-by="' + esc(q.by) + '">' + pic(q) +
            '<figcaption class="caps">' + esc(q.by) + (q.years ? "<br><span>" + esc(q.years) + "</span>" : "") +
            (q.credit ? '<br><span class="portrait-credit">' + esc(q.credit) + "</span>" : "") + "</figcaption></figure>").join("") +
          "</div>" +
          '<div class="quote-side">' +
          '<div class="quote-stage">' + quotes.map((q, i) =>
            '<figure class="quote fade' + (i === 0 ? " is-active" : "") + '"' + (i ? ' aria-hidden="true"' : "") + '><blockquote lang="en"><p>' + esc(q.text) + "</p></blockquote>" +
            '<figcaption class="caps">&rarr; ' + esc(q.by) + (q.note ? " / " + esc(q.note) : "") + "</figcaption></figure>").join("") +
          "</div>" +
          (quotes.length > 1
            ? '<div class="quote-controls"><div class="quote-dots" role="group" aria-label="인용문 선택">' +
              quotes.map((q, i) => '<button type="button" class="caps" data-q="' + i + '" aria-label="인용문 ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : "") + ">" + pad(i + 1) + "</button>").join("") +
              '</div><button type="button" class="caps quote-pause" id="quote-pause" aria-pressed="false">Pause</button></div>'
            : "") +
          "</div></div>";
      }

      const block = (b) => b && b.items && b.items.length
        ? '<div class="info-block"><p class="caps">' + esc(b.title) + "</p>" + arrowList(b.items) + "</div>" : "";
      html += '<div class="req-grid"><div class="req-intro"><p>' + (J.intro || "") + "</p></div>" + block(J.required) + block(J.preferred) + "</div>";
      html += '<div class="contact-row"><p>' + (J.contact || "") + "</p>" + email(c, "email-box") + "</div>";
      html += locationBlock(L.location);
      setHTML("#join-body", html);
      initLocation();

      if (quotes.length < 2) return;
      const qEls = $$(".quote-stage .quote"), pEls = $$(".portraits .portrait"), dots = $$(".quote-dots button");
      const pauseBtn = $("#quote-pause"), root = $(".quote-grid");
      let i = 0, timer = 0, userPaused = reduceMotion, hoverPaused = false;
      const delay = Math.max(4, Number(J.rotateSeconds) || 8) * 1000;

      function show(n) {
        i = (n + quotes.length) % quotes.length;
        qEls.forEach((el, k) => { el.classList.toggle("is-active", k === i); el.toggleAttribute("aria-hidden", k !== i); });
        pEls.forEach((el) => el.classList.toggle("is-active", el.dataset.by === quotes[i].by));
        dots.forEach((d, k) => d.toggleAttribute("aria-current", k === i));
      }
      function schedule() {
        clearTimeout(timer);
        if (!userPaused && !hoverPaused) timer = setTimeout(() => { show(i + 1); schedule(); }, delay);
      }
      function setPaused(p) {
        userPaused = p;
        pauseBtn.textContent = p ? "Play" : "Pause";
        pauseBtn.setAttribute("aria-pressed", String(p));
        schedule();
      }
      dots.forEach((d) => d.addEventListener("click", () => { show(Number(d.dataset.q)); schedule(); }));
      pauseBtn.addEventListener("click", () => setPaused(!userPaused));
      // 마우스를 올리거나 키보드로 들어오면 잠시 멈춤
      root.addEventListener("mouseenter", () => { hoverPaused = true; schedule(); });
      root.addEventListener("mouseleave", () => { hoverPaused = false; schedule(); });
      root.addEventListener("focusin", () => { hoverPaused = true; schedule(); });
      root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { hoverPaused = false; schedule(); } });
      document.addEventListener("visibilitychange", () => { hoverPaused = document.hidden; schedule(); });
      setPaused(userPaused);
    })();
  }

  /* ================= News archive ================= */
  if (page === "news") {
    const all = L.news || [];
    const ids = newsIds(all);
    setHTML("#page-intro", "연구실 소식 & 성과 (" + all.length + "건)");
    const years = [...new Set(all.map((n) => String(n.date).slice(0, 4)))];
    setHTML("#news-archive", years.map((y) => {
      const items = all.map((n, i) => [n, i]).filter(([n]) => String(n.date).startsWith(y));
      return '<section class="section" id="y' + y + '" aria-labelledby="yt' + y + '">' + band(y, pad(items.length) + " items", "h2").replace('class="band-label"', 'class="band-label" id="yt' + y + '"') +
        '<div class="news-list">' + items.map(([n, i]) => newsRow(n, ids[i], "full")).join("") + "</div></section>";
    }).join("") || '<p class="empty">아직 등록된 소식이 없습니다.</p>');
  }

  /* ================= Research ================= */
  if (page === "research") {
    const R = L.research || {};
    const topics = R.topics || [];
    setHTML("#page-intro", R.intro || "");

    const track = $("#topic-track"), chips = $("#topic-chips");
    const section = $("#topics");

    // 슬라이드 한 장 = 위 그림(3D 장면) + 워드마크 + 가로선 아래 상세 (한국어 명칭, 관련 수업, 설명, 과제, 스폰서·파트너)
    const relBlock = (t) => t.related && t.related.length
      ? '<div class="detail-rel"><p class="caps detail-rel-label">Related Courses / Tutorials</p><ul>' +
        t.related.map((r) => '<li><a class="rel-box" href="' + esc(r.link || "#") + '">' +
          (r.type ? '<span class="rel-type caps">' + esc(r.type) + "</span>" : "") +
          '<span class="rel-title">' + esc(r.title) + ' <span class="ne" aria-hidden="true">&#8599;</span></span></a></li>').join("") +
        "</ul></div>"
      : "";
    track.innerHTML = topics.map((t, i) =>
      '<article class="slide' + (t.scene ? " has-scene" : "") + '" data-i="' + i + '" aria-label="' + (i + 1) + " / " + topics.length + ": " + esc(t.short || t.title) + '">' +
        '<div class="slide-top">' + (t.scene ? '<div class="slide-scene" data-scene="' + esc(t.scene) + '" aria-hidden="true"></div>' : "") +
        (t.sceneLogos && t.sceneLogos.length ? '<ul class="scene-logos" aria-label="' + esc(t.sceneLogosLabel || "") + '">' +
          t.sceneLogos.filter((g) => g.logo).map((g) => '<li><img src="' + esc(g.logo) + '" alt="' + esc(g.name || "") + '" title="' + esc(g.name || "") + '"></li>').join("") + "</ul>" : "") +
        '<div class="slide-copy">' +
        '<p class="label">' + esc(t.category || "") + "</p>" +
        '<h3 class="slide-title"><a href="#detail-' + esc(t.id) + '">' + esc(t.subtitle || t.title) + ' <span class="ne" aria-hidden="true">&#8595;</span></a></h3>' +
        "</div>" +
        '<div class="slide-art">' +
        (t.labels && t.labels.length ? '<ul class="art-labels">' + t.labels.map((l) => "<li>" + esc(l) + "</li>").join("") + "</ul>" : "") +
        (t.scene ? "" : '<div class="art">' + art(t) + "</div>") + "</div></div>" +   // 3D 배경이 있으면 선화는 생략
        '<p class="wordmark wordmark-sm" aria-hidden="true">' + wordmark(t.wordmark) + "</p>" +
        '<div class="slide-detail" id="detail-' + esc(t.id) + '">' +
        '<div class="sd-side"><p class="caps sd-num">' + pad(i + 1) + " / " + esc(t.category || "") + "</p>" +
        '<h4 class="sd-title">' + esc(t.subtitle || t.title) + "</h4>" +
        '<p class="sd-en">' + esc(t.title) + "</p>" + relBlock(t) +
        (t.imageCredit && t.image && !t.scene ? '<p class="credit">' + esc(t.imageCredit) + "</p>" : "") +
        (t.sceneCredit ? '<p class="credit sd-credit">' + t.sceneCredit + "</p>" : "") + "</div>" +
        '<div class="sd-main">' +
        (t.description ? '<p class="prose">' + t.description + "</p>" : "") +
        (t.note ? '<p class="note"><span class="caps">Notice</span> ' + t.note + "</p>" : "") +
        lists(t.lists) +
        '<div class="sd-logos">' + sponsorBlock(t.sponsors, R.showEmptySponsor !== false, "", "", true) + partnerBlock(t.partners, "", true) + "</div>" +
        "</div></div>" +
        "</article>"
    ).join("");

    chips.innerHTML = topics.map((t, i) => '<button type="button" class="chip" data-i="' + i + '">' + esc(t.short || t.title) + "</button>").join("");

    const slides = $$(".slide", track);
    const chipEls = $$(".chip", chips);
    let current = -1;

    function setActive(i) {
      if (i === current) return;
      current = i;
      slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
      chipEls.forEach((c, k) => c.setAttribute("aria-current", k === i ? "true" : "false"));
      if (chips.scrollWidth > chips.clientWidth) {
        chips.scrollTo({ left: chipEls[i].offsetLeft - chips.clientWidth / 2 + chipEls[i].offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
      }
      $("#topic-counter").textContent = pad(i + 1) + " / " + pad(slides.length);
      $("#topic-prev").disabled = i === 0;
      $("#topic-next").disabled = i === slides.length - 1;
      fit();
    }
    // 갤러리 높이를 지금 보는 카드에 맞춤 (가장 긴 카드에 맞춰지면 아래 넘김 버튼이 멀리 떨어지므로)
    function fit() {
      const s = slides[current];
      if (!s) return;
      const cs = getComputedStyle(track);
      track.style.height = Math.ceil(s.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) + "px";
    }
    if (window.ResizeObserver) { const ro = new ResizeObserver(fit); slides.forEach((s) => ro.observe(s)); }
    function go(i, instant) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      const s = slides[i];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: instant || reduceMotion ? "auto" : "smooth" });
      setActive(i);
    }
    function nearest() {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = Infinity;
      slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    let raf = 0;
    track.addEventListener("scroll", () => {
      if (track.scrollTop) track.scrollTop = 0;              // 갤러리는 가로로만 (주소의 #detail- 로 브라우저가 세로로 밀었을 때 되돌림)
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setActive(nearest()));
    }, { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
    });
    // 옆 카드를 누르면 그 카드로 이동
    track.addEventListener("click", (e) => {
      const s = e.target.closest(".slide");
      if (s && !s.classList.contains("is-active") && !e.target.closest("a")) go(Number(s.dataset.i));
    });
    $("#topic-prev").addEventListener("click", () => go(current - 1));
    $("#topic-next").addEventListener("click", () => go(current + 1));

    chips.addEventListener("click", (e) => {
      const c = e.target.closest(".chip");
      if (c) go(Number(c.dataset.i));
    });

    // research.html#ai-accelerator 처럼 들어오면 해당 카드로, #detail-ai-accelerator 면 그 카드의 상세(가로선 아래)로
    const fromHash = () => {
      let id = decodeURIComponent(location.hash.slice(1));
      const toDetail = id.indexOf("detail-") === 0;
      if (toDetail) id = id.slice(7);
      const i = topics.findIndex((t) => t.id === id);
      if (i < 0) return;
      go(i, true);
      const el = toDetail ? document.getElementById("detail-" + id) : section;
      // scrollIntoView 는 갤러리(track)까지 세로로 밀어 버리므로, 페이지만 직접 스크롤
      const jump = () => {
        track.scrollTop = 0;
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - pad, behavior: "auto" });
      };
      requestAnimationFrame(jump);
      // 처음 들어올 때는 글꼴·이미지가 늦게 자리 잡아 위치가 밀리므로 다 불러온 뒤 한 번 더 맞춤
      if (document.readyState !== "complete") window.addEventListener("load", () => requestAnimationFrame(jump), { once: true });
      if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => requestAnimationFrame(jump));
    };
    window.addEventListener("hashchange", fromHash);
    requestAnimationFrame(() => {
      go(0, true);
      if (location.hash) fromHash();
    });
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => go(current, true), 120); });

    // Projects
    const projects = R.projects || [];
    const show = 4;
    setHTML("#project-list", projects.map((p, i) => {
      const meta = [p.period, p.sponsor].filter(Boolean).map(esc).join(" / ");
      return '<article class="cut-card project' + (i >= show ? " is-extra" : "") + '"><div class="cut-inner">' +
        '<p class="caps project-meta">' + (meta || "&nbsp;") + "</p>" +
        "<h3>" + esc(p.title) + "</h3>" +
        (p.subtitle ? '<p class="project-sub">' + esc(p.subtitle) + "</p>" : "") +
        (p.description ? '<p class="prose">' + p.description + "</p>" : "") +
        lists(p.lists) +
        sponsorBlock(p.sponsors, false, "news-sponsors project-logos") + partnerBlock(p.partners, "news-sponsors project-logos") +
        "</div></article>";
    }).join(""));
    if (projects.length > show) {
      setHTML("#project-foot", '<button type="button" class="btn-box btn-wide" id="project-more" aria-expanded="false"><span>Expand list</span><span class="chev" aria-hidden="true"></span></button>');
      const btn = $("#project-more"), grid = $("#project-list");
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        grid.classList.toggle("is-expanded", open);
        btn.firstChild.textContent = open ? "Collapse list" : "Expand list";
      });
    }
  }

  /* ================= People ================= */
  if (page === "people") {
    const P = L.people || {};
    setHTML("#page-intro", P.intro || "");
    let html = "";
    let n = 0;
    // 이름 아래 작은 로고 줄 (교수·학생 공통)
    const badgeRow = (m) => (m.badges && m.badges.length
      ? '<ul class="member-badges">' + m.badges.map((x) =>
          '<li title="' + esc(x.name || "") + '"><img src="' + esc(x.logo) + '" alt="' + esc(x.name || "") + '" loading="lazy"' + (x.height ? ' style="height:' + Number(x.height) + 'px"' : "") + "></li>").join("") + "</ul>"
      : "");
    if (P.pi) {
      const pi = P.pi;
      const links = (pi.links || []).map((l) => '<li><a href="' + esc(l.url) + '">' + esc(l.label) + "</a></li>");
      if (pi.emailImage) links.unshift("<li>" + email(pi) + "</li>");
      html += '<section class="section" id="g-pi" aria-labelledby="gt-pi">' + band("Professor", pad(++n), "h2").replace('class="band-label"', 'class="band-label" id="gt-pi"') +
        '<div class="pi">' + avatar(pi) + '<div class="pi-main">' +
        "<h3>" + esc(pi.name) + (pi.nameEn ? ' <span class="name-en">' + esc(pi.nameEn) + "</span>" : "") + "</h3>" +
        (pi.title ? '<p class="caps pi-title">' + esc(pi.title) + "</p>" : "") +
        (pi.bio ? '<p class="prose">' + pi.bio + "</p>" : "") +
        (pi.research && pi.research.length ? '<div class="info-block"><p class="caps">Research interests</p>' + arrowList(pi.research.map(esc)) + "</div>" : "") +
        (links.length ? '<ul class="inline-links">' + links.join("") + "</ul>" : "") +
        "</div>" +
        (pi.badges && pi.badges.length ? '<div class="pi-badges">' + badgeRow(pi) + "</div>" : "") +   // 오른쪽 세 번째 칸: 뱃지 모음 (늘어나면 줄바꿈)
        "</div></section>";
    }
    // 그룹은 members 하나로 쓰거나, subgroups: [{ title, members }] 로 소제목별로 나눌 수 있음
    const subsOf = (g) => (g.subgroups && g.subgroups.length ? g.subgroups : [{ title: "", members: g.members || [] }])
      .filter((sg) => sg.members && sg.members.length);
    const compactList = (ms) => '<ul class="alumni">' + ms.map((m) =>
      '<li><p class="member-name">' + esc(m.name) + "</p>" +
      '<p class="caps member-meta">' + [m.period, m.now].filter(Boolean).map(esc).join(" / ") + "</p>" +
      (m.research && m.research.length ? '<p class="member-research">' + m.research.map(esc).join(", ") + "</p>" : "") +
      "</li>").join("") + "</ul>";
    const cardList = (ms) => '<ul class="members">' + ms.map((m) =>
      '<li class="cut-card member"><div class="cut-inner">' + avatar(m) + "<div>" +
      (m.role ? '<p class="caps role">' + esc(m.role) + "</p>" : "") +
      '<p class="member-name">' + (m.url ? '<a href="' + esc(m.url) + '">' + esc(m.name) + "</a>" : esc(m.name)) + "</p>" +
      (m.period ? '<p class="caps member-meta">' + esc(m.period) + "</p>" : "") +
      (m.research && m.research.length ? '<p class="member-research">' + m.research.map(esc).join(", ") + "</p>" : "") +
      (m.extra && m.extra.length ? '<p class="member-extra">' + m.extra.map(esc).join("<br>") + "</p>" : "") +
      (m.emailImage ? '<p class="member-extra">' + email(m) + "</p>" : "") +
      badgeRow(m) +
      "</div></div></li>").join("") + "</ul>";
    (P.groups || []).forEach((g) => {
      const subs = subsOf(g);
      const total = subs.reduce((k, sg) => k + sg.members.length, 0);
      if (!total) return;
      const id = "g-" + slug(g.title);
      html += '<section class="section" id="' + id + '" aria-labelledby="t' + id + '">' +
        band(esc(g.title) + ' <span class="band-count">' + total + "</span>", pad(++n), "h2").replace('class="band-label"', 'class="band-label" id="t' + id + '"');
      subs.forEach((sg) => {
        if (sg.title) html += '<h3 class="caps subgroup-title">' + esc(sg.title) + ' <span class="band-count">' + sg.members.length + "</span></h3>";
        html += g.compact ? compactList(sg.members) : cardList(sg.members);
      });
      html += "</section>";
    });
    setHTML("#people-list", html);
  }

  /* ================= Publications ================= */
  if (page === "publications") {
    setHTML("#page-intro", L.publicationsIntro || "");
    const pubs = (L.publications || []).slice().sort((a, b) => b.year - a.year);
    // 진행 중 연구 (심사 중, 프리프린트 등): 상태 순서대로
    const STATUS_ORDER = ["Major Revision", "Minor Revision", "Under Review", "Preprint", "In Preparation"];
    const rank = (st) => { const i = STATUS_ORDER.indexOf(st); return i < 0 ? STATUS_ORDER.length : i; };
    const ongoing = (L.ongoingWork || []).filter((p) => p && p.title).slice().sort((a, b) => rank(a.status) - rank(b.status));

    const names = new Set();
    const P = L.people || {};
    const addP = (p) => { if (!p) return; names.add(String(p.name).replace(/\(.*?\)/g, "").trim()); (p.aliases || []).forEach((a) => names.add(a)); };
    addP(P.pi);
    (P.groups || []).forEach((g) => (g.members || []).concat(...(g.subgroups || []).map((sg) => sg.members || [])).forEach(addP));

    const SCOPES = [["all", "All"], ["international", "International"], ["domestic", "Domestic"]]
      .filter(([k]) => k === "all" || pubs.concat(ongoing).some((p) => p.scope === k));
    const LINKS = { pdf: "PDF", doi: "DOI", code: "Code", slides: "Slides", video: "Video", project: "Project" };
    const TAGC = L.tagColors || {};
    let scope = "all", query = "";

    const filterEl = $("#pub-filter");
    const drawFilter = () => {
      filterEl.innerHTML = SCOPES.map(([k, l]) => '<button type="button" class="chip" data-scope="' + k + '" aria-pressed="' + (k === scope) + '">' + l + "</button>").join("");
    };
    drawFilter();
    filterEl.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      scope = b.dataset.scope;
      drawFilter();
      render();
    });
    const search = $("#pub-search");
    search.addEventListener("input", () => { query = search.value.trim().toLowerCase(); render(); });

    const authorsHtml = (list) => list.map((a) => {
      const bare = a.replace(/[*†‡]+$/, "").trim();
      return names.has(bare) ? "<strong>" + esc(a) + "</strong>" : esc(a);
    }).join(", ");
    const match = (p) => {
      if (scope !== "all" && p.scope !== scope) return false;
      if (!query) return true;
      return [p.title, p.venue, p.details, p.status, (p.authors || []).join(" "), (p.tags || []).join(" "), p.year].join(" ").toLowerCase().includes(query);
    };
    function pubItem(p) {
      const links = Object.entries(p.links || {}).filter(([, u]) => u).map(([k, u]) => '<a href="' + esc(u) + '">' + esc(LINKS[k] || k) + "</a>");
      return '<li class="pub">' +
        '<div class="pub-tags">' + (p.tags || []).map((t) => '<span class="badge' + (TAGC[t] ? " tag-" + TAGC[t] : "") + '">' + esc(t) + "</span>").join("") + "</div>" +
        '<div class="pub-main"><p class="pub-title">' + esc(p.title) + "</p>" +
        '<p class="pub-authors">' + authorsHtml(p.authors || []) + "</p>" +
        '<p class="pub-venue">' + [p.venue ? '<span class="venue">' + esc(p.venue) + "</span>" : "", p.details ? esc(p.details) : ""].filter(Boolean).join(", ") +
        (p.status ? ' <span class="caps pub-status' + (p.ongoing ? " is-ongoing" : "") + '">' + esc(p.status) + "</span>" : "") + "</p>" +
        (p.note ? '<p class="pub-note">' + esc(p.note) + "</p>" : "") +
        (links.length ? '<p class="pub-links">' + links.join("") + "</p>" : "") +
        "</div></li>";
    }
    ongoing.forEach((p) => (p.ongoing = true));
    function scopeGroups(list) {
      const groups = [["international", "International"], ["domestic", "Domestic"]]
        .map(([k, label]) => [label, list.filter((p) => p.scope === k)]).filter(([, a]) => a.length);
      const other = list.filter((p) => p.scope !== "international" && p.scope !== "domestic");
      if (other.length) groups.push([list === other || !groups.length ? "" : "Other", other]);
      return groups;
    }
    function render() {
      const shown = pubs.filter(match);
      const shownOn = ongoing.filter(match);
      $("#pub-count").textContent = (shown.length === pubs.length ? pubs.length + " papers" : shown.length + " / " + pubs.length + " papers") +
        (ongoing.length ? " · " + (shownOn.length === ongoing.length ? ongoing.length : shownOn.length + " / " + ongoing.length) + " ongoing" : "");
      if (!shown.length && !shownOn.length) {
        $("#pub-list").innerHTML = '<p class="empty">조건에 맞는 논문이 없습니다. <button type="button" class="text-btn" id="pub-reset">검색 조건 지우기</button></p>';
        $("#pub-reset").addEventListener("click", () => { search.value = ""; query = ""; scope = "all"; drawFilter(); render(); search.focus(); });
        return;
      }
      const years = [...new Set(shown.map((p) => p.year))];
      const ongoingHtml = shownOn.length
        ? '<section class="pub-year-block pub-ongoing" id="pyongoing" aria-label="Ongoing work">' +
          '<h2 class="pub-year">Ongoing</h2><div>' +
          scopeGroups(shownOn).map(([label, arr]) => (label ? '<h3 class="caps pub-scope">' + label + "</h3>" : "") + '<ul class="pubs">' + arr.map(pubItem).join("") + "</ul>").join("") +
          "</div></section>"
        : "";
      $("#pub-list").innerHTML = ongoingHtml + years.map((y) => {
        const inYear = shown.filter((p) => p.year === y);
        const groups = [["international", "International"], ["domestic", "Domestic"]]
          .map(([k, label]) => [label, inYear.filter((p) => p.scope === k)]).filter(([, a]) => a.length);
        const other = inYear.filter((p) => p.scope !== "international" && p.scope !== "domestic");
        if (other.length) groups.push(["Other", other]);
        return '<section class="pub-year-block" id="py' + y + '" aria-label="' + y + '">' +
          '<h2 class="pub-year">' + y + "</h2><div>" +
          groups.map(([label, arr]) => '<h3 class="caps pub-scope">' + label + '</h3><ul class="pubs">' + arr.map(pubItem).join("") + "</ul>").join("") +
          "</div></section>";
      }).join("");
    }
    render();
  }

  /* ================= Teaching ================= */
  if (page === "teaching") {
    const T = L.teaching || {};
    setHTML("#page-intro", T.intro || "");
    const C = T.courses || {};
    const TAGC = T.tagColors || {};
    const LEVELS = [["undergrad", "Undergraduate"], ["grad", "Graduate"]];
    const termKey = (t) => { const [y, s] = String(t).split("-").map(Number); return y * 10 + (s || 0); };
    const termLong = (t) => { const [y, s] = String(t).split("-"); return y + "학년도 " + s + "학기"; };
    const termShort = (t) => String(t);
    const cur = termKey(T.currentTerm || "0-0");
    // 학기별 개설 목록 → { term, id, link }
    const offerings = [];
    (T.terms || []).forEach((tm) => (tm.courses || []).forEach((c) => {
      const id = typeof c === "string" ? c : c.id;
      if (C[id]) offerings.push({ term: tm.term, id, link: typeof c === "string" ? "" : c.link || "" });
    }));
    offerings.sort((a, b) => termKey(b.term) - termKey(a.term));
    const allTags = Object.keys(TAGC).filter((t) => Object.values(C).some((c) => (c.tags || []).includes(t)));
    let view = "term", tag = "all";
    const hashId = () => decodeURIComponent(location.hash.slice(1));
    if (hashId().startsWith("course-")) view = "course";

    const tagBadges = (c) => (c.tags || []).map((t) => '<span class="badge' + (TAGC[t] ? " tag-" + TAGC[t] : "") + '">' + esc(t) + "</span>").join("");
    const courseName = (c, link) =>
      '<p class="course-name">' + (link ? '<a href="' + esc(link) + '">' + esc(c.name) + "</a>" : esc(c.name)) + "</p>" +
      (c.nameEn ? '<p class="course-en">' + esc(c.nameEn) + "</p>" : "");
    // 이번 학기 과목 옆 움직이는 그림 (누르면 과목 사이트로)
    const courseArt = (c, link) => {
      const f = c.illustration && window.ILLUS && window.ILLUS[c.illustration];
      if (!f) return "";
      return link
        ? '<a class="course-art" href="' + esc(link) + '" aria-label="' + esc(c.name) + ' 과목 사이트">' + f() + "</a>"
        : '<div class="course-art">' + f() + "</div>";
    };
    const levelGroups = (items, getCourse) => LEVELS
      .map(([k, label]) => [label, items.filter((x) => getCourse(x).level === k)]).filter(([, a]) => a.length);

    const viewEl = $("#teach-view"), tagEl = $("#teach-tags");
    const drawChips = () => {
      viewEl.innerHTML = [["term", "By term"], ["course", "By course"]]
        .map(([k, l]) => '<button type="button" class="chip" data-view="' + k + '" aria-pressed="' + (k === view) + '">' + l + "</button>").join("");
      tagEl.innerHTML = [["all", "All"]].concat(allTags.map((t) => [t, t]))
        .map(([k, l]) => '<button type="button" class="chip chip-tag" data-tag="' + esc(k) + '" aria-pressed="' + (k === tag) + '">' + esc(l) + "</button>").join("");
    };
    viewEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; view = b.dataset.view; drawChips(); render(); });
    tagEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; tag = b.dataset.tag; drawChips(); render(); });

    function termView(list) {
      const terms = [...new Set(list.map((o) => o.term))];
      const block = (t) => {
        const inTerm = list.filter((o) => o.term === t);
        const isNow = termKey(t) >= cur;
        return '<section class="pub-year-block teach-term' + (isNow ? " is-current" : "") + '" aria-label="' + esc(termLong(t)) + '">' +
          '<h3 class="pub-year teach-term-label">' + esc(t.split("-")[0]) + '<span>' + esc(t.split("-")[1]) + "학기</span></h3><div>" +
          levelGroups(inTerm, (o) => C[o.id]).map(([label, arr]) =>
            '<h4 class="caps pub-scope">' + label + '</h4><ul class="pubs">' +
            arr.map((o) => {
              const c = C[o.id], link = o.link || c.link, art = isNow ? courseArt(c, link) : "";
              return '<li class="pub course' + (art ? " has-art" : "") + '"><div class="pub-tags">' + tagBadges(c) + '</div><div class="pub-main">' + courseName(c, link) + "</div>" + art + "</li>";
            }).join("") +
            "</ul>").join("") +
          "</div></section>";
      };
      const now = terms.filter((t) => termKey(t) >= cur), past = terms.filter((t) => termKey(t) < cur);
      return (now.length ? '<h2 class="caps teach-section">Current Courses</h2>' + now.map(block).join("") : "") +
        (past.length ? '<h2 class="caps teach-section">Past Courses</h2>' + past.map(block).join("") : "");
    }
    function courseView(list) {
      const ids = [...new Set(list.map((o) => o.id))];   // 최근 개설 순
      return levelGroups(ids, (id) => C[id]).map(([label, arr]) =>
        '<section class="pub-year-block teach-course-block" aria-label="' + label + '">' +
        '<h3 class="pub-year teach-level">' + label + '</h3><div><ul class="pubs">' +
        arr.map((id) => {
          const c = C[id], terms = list.filter((o) => o.id === id);
          const isCur = terms.some((o) => termKey(o.term) >= cur);
          const art = isCur ? courseArt(c, c.link) : "";
          return '<li class="pub course' + (art ? " has-art" : "") + '" id="course-' + esc(id) + '"><div class="pub-tags">' + tagBadges(c) + '</div><div class="pub-main">' +
            courseName(c, c.link) +
            '<p class="course-terms">(' + terms.map((o) => {
              const label = termShort(o.term) + "학기";
              const inner = termKey(o.term) >= cur ? '<strong>' + esc(label) + "</strong>" : esc(label);
              return o.link ? '<a href="' + esc(o.link) + '">' + inner + "</a>" : inner;
            }).join(", ") + ")" + (isCur ? ' <span class="caps pub-status">Now</span>' : "") + "</p>" +
            "</div>" + art + "</li>";
        }).join("") + "</ul></div></section>").join("");
    }
    function render() {
      const list = offerings.filter((o) => tag === "all" || (C[o.id].tags || []).includes(tag));
      const nCourses = new Set(list.map((o) => o.id)).size, nTerms = new Set(list.map((o) => o.term)).size;
      $("#teach-count").textContent = nCourses + " courses · " + nTerms + " terms";
      $("#teach-list").innerHTML = list.length ? (view === "term" ? termView(list) : courseView(list)) : '<p class="empty">해당 분야의 강의가 없습니다.</p>';
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.querySelectorAll(".course-art svg").forEach((el) => el.pauseAnimations && el.pauseAnimations());
      }
    }
    drawChips();
    render();
    if (hashId()) jumpTo(hashId());
    window.addEventListener("hashchange", () => {
      if (hashId().startsWith("course-") && view !== "course") { view = "course"; tag = "all"; drawChips(); render(); }
      jumpTo(hashId());
    });
  }

  /* ================= Facilities ================= */
  if (page === "facilities") {
    const F = L.facilities || {};
    setHTML("#page-intro", F.intro || "");
    let n = 0, html = "";
    (F.groups || []).filter((g) => g.items && g.items.length).forEach((g) => {
      const id = "f-" + (g.id || slug(g.title));
      html += '<section class="wrap section" id="' + id + '" aria-labelledby="t' + id + '">' +
        band(esc(g.title) + ' <span class="band-count">' + g.items.length + "</span>", pad(++n), "h2").replace('class="band-label"', 'class="band-label" id="t' + id + '"') +
        '<ul class="fac-list">' + g.items.map((it) => {
          const art = it.illustration && window.ILLUS && window.ILLUS[it.illustration] ? window.ILLUS[it.illustration]() : "";
          return '<li class="fac-item">' +
            (art ? '<div class="fac-art">' + art + "</div>" : "") +
            '<div class="fac-text"><h3 class="fac-name">' + esc(it.name) + (it.qty ? ' <span class="fac-qty">' + esc(it.qty) + "</span>" : "") + "</h3>" +
            (it.summary ? '<p class="fac-summary">' + it.summary + "</p>" : "") +
            (it.specs && it.specs.length ? '<dl class="fac-specs">' + it.specs.map(([k, v]) => "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>").join("") + "</dl>" : "") +
            "</div></li>";
        }).join("") + "</ul></section>";
    });
    setHTML("#fac-list", html || '<p class="wrap empty">준비 중입니다.</p>');
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      $$(".fac-art svg").forEach((el) => el.pauseAnimations && el.pauseAnimations());
    }
  }

  /* ================= Tutorials ================= */
  if (page === "tutorials") {
    const T = L.tutorials || {};
    setHTML("#page-intro", T.intro || "");
    const S = T.sections || [], items = T.items || [];
    let sec = "all";
    const tagEl = $("#tut-tags");
    const drawChips = () => {
      tagEl.innerHTML = [["all", "All"]].concat(S.map((x) => [x.id, x.title]))
        .map(([k, l]) => '<button type="button" class="chip chip-tag" data-sec="' + esc(k) + '" aria-pressed="' + (k === sec) + '">' + esc(l) + "</button>").join("");
    };
    tagEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; sec = b.dataset.sec; drawChips(); render(); });
    const item = (it) => {
      const more = [
        it.body || "",
        it.related && it.related.length
          ? '<div class="info-block"><p class="caps">Related</p><ul class="tut-related">' +
            it.related.map((r) => "<li>" + (r.link ? '<a href="' + esc(r.link) + '">' + esc(r.title) + "</a>" : esc(r.title)) + "</li>").join("") + "</ul></div>"
          : "",
        sponsorBlock(it.sponsors, false, "news-sponsors"),
        partnerBlock(it.partners, "news-sponsors")
      ].join("");
      // 교재·영상 등 참고 자료 (표지 그림과 함께, 오른쪽에 규격화된 카드로)
      const res = (it.resources || []).filter((r) => r && (r.image || r.title));
      const resHtml = res.length
        ? '<div class="tut-mat"><p class="caps tut-mat-label">Materials</p><ul class="tut-res" aria-label="참고 자료">' + res.map((r) => {
            const inner = '<span class="res-cover">' + (r.image ? '<img src="' + esc(r.image) + '" alt="" loading="lazy">' : '<span class="res-noimg caps">' + esc(r.type || "") + "</span>") + "</span>" +
              '<span class="res-title">' + esc(r.title || "") + "</span>";
            const tip = [r.title, r.note].filter(Boolean).join(" · ");
            return "<li>" + (r.link ? '<a class="res" href="' + esc(r.link) + '" title="' + esc(tip) + '">' + inner + "</a>" : '<span class="res" title="' + esc(tip) + '">' + inner + "</span>") + "</li>";
          }).join("") + "</ul></div>"
        : "";
      return '<li class="tut-item">' +
        '<div class="tut-main"><h3 class="tut-title">' + (it.link ? '<a href="' + esc(it.link) + '">' + esc(it.title) + "</a>" : esc(it.title)) + "</h3>" +
        (it.summary ? '<p class="tut-summary">' + esc(it.summary) + "</p>" : "") +
        (more ? '<details class="news-details"><summary>자세히 보기</summary><div class="news-body">' + more + "</div></details>" : "") +
        // MORE: 더 기초적이거나 연관된 다른 튜토리얼 사이트 (2열 박스)
        ((it.more || []).filter((m) => m && m.title).length
          ? '<div class="tut-more"><p class="caps tut-more-label">More <span aria-hidden="true">&#8250;</span></p><ul>' +
            it.more.filter((m) => m && m.title).map((m) => '<li><a class="more-box" href="' + esc(m.link || "#") + '">' +
              '<span class="more-title">' + esc(m.title) + ' <span class="ne" aria-hidden="true">&#8599;</span></span>' +
              (m.note ? '<span class="more-note">' + esc(m.note) + "</span>" : "") + "</a></li>").join("") +
            "</ul></div>"
          : "") +
        "</div>" +
        '<div class="tut-aside">' +
        (it.audience && it.audience.length ? '<p class="tut-aud">' + it.audience.map((a) => '<span class="badge">' + esc(a) + "</span>").join("") + "</p>" : "") +
        resHtml + "</div>" +
        "</li>";
    };
    function render() {
      const shownS = S.filter((x) => sec === "all" || x.id === sec);
      const shownI = items.filter((it) => shownS.some((x) => x.id === it.section));
      $("#tut-count").textContent = (shownI.length ? shownI.length + (shownI.length === 1 ? " tutorial · " : " tutorials · ") : "") + shownS.length + (shownS.length === 1 ? " area" : " areas");
      $("#tut-list").innerHTML = shownS.map((x) => {
        const list = items.filter((it) => it.section === x.id);
        const art = x.illustration && window.ILLUS && window.ILLUS[x.illustration] ? window.ILLUS[x.illustration]() : "";
        return '<section class="pub-year-block tut-section" id="tut-' + esc(x.id) + '" aria-labelledby="tt-' + esc(x.id) + '">' +
          '<div class="tut-side"><h2 class="tut-sec-title" id="tt-' + esc(x.id) + '">' +
          (x.link ? '<a href="' + esc(x.link) + '">' + esc(x.title) + ' <span class="ne" aria-hidden="true">&#8599;</span></a>' : esc(x.title)) + "</h2>" +
          (x.description ? '<p class="tut-sec-desc">' + esc(x.description) + "</p>" : "") +
          (art ? (x.link ? '<a class="tut-art" href="' + esc(x.link) + '" aria-label="' + esc(x.title) + ' 자료로 이동">' + art + "</a>" : '<div class="tut-art">' + art + "</div>") : "") + "</div>" +
          '<div>' + (list.length ? '<ul class="tut-list">' + list.map(item).join("") + "</ul>" : '<p class="tut-empty caps">Coming soon</p>') + "</div>" +
          "</section>";
      }).join("");
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        $$(".tut-art svg").forEach((el) => el.pauseAnimations && el.pauseAnimations());
      }
    }
    drawChips();
    render();
    const tHash = () => decodeURIComponent(location.hash.slice(1));
    if (tHash()) jumpTo(tHash());
    window.addEventListener("hashchange", () => {
      if (sec !== "all") { sec = "all"; drawChips(); render(); }
      jumpTo(tHash());
    });
  }
  /* ================= Overview ================= */
  if (page === "overview") {
    const O = L.overview || {};
    setHTML("#page-intro", O.intro || "");
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const steps = O.loop || [], domains = O.domains || [];
    const range = (n) => Array.from({ length: n }, (_, i) => i);
    const svgNS = (vb, body, label) => '<svg class="illus ov-svg" viewBox="' + vb + '" role="img" aria-label="' + esc(label) + '">' + body + "</svg>";

    /* ---- 01 고리 ---- */
    const cx = 220, cy = 220, R = 150;
    const pos = (k) => { const a = (-90 + k * 360 / steps.length) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
    let lb = '<circle class="ov-ring" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>';
    steps.forEach((st, k) => {   // 단계 사이 화살표
      const a = (-90 + (k + 0.5) * 360 / steps.length) * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), d = a * 180 / Math.PI + 90;
      lb += '<path class="ov-chev" d="M-5 -6 L4 0 L-5 6" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + d.toFixed(1) + ')"/>';
    });
    const ringPath = "M" + cx + " " + (cy - R) + " A" + R + " " + R + " 0 1 1 " + (cx - 0.01) + " " + (cy - R) + " Z";
    [0, -5].forEach((b) => (lb += '<rect class="solid" x="-4" y="-4" width="8" height="8" rx="1"><animateMotion path="' + ringPath + '" dur="10s" begin="' + b + 's" repeatCount="indefinite" rotate="auto"/></rect>'));
    steps.forEach((st, k) => {
      const [x, y] = pos(k);
      lb += '<g class="ov-node" data-k="' + k + '" tabindex="0" role="button" aria-label="' + esc(st.title + " " + st.ko) + '">' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="42"/>' +
        '<text class="ov-node-num" x="' + x.toFixed(1) + '" y="' + (y - 10).toFixed(1) + '" text-anchor="middle">' + pad(k + 1) + "</text>" +
        '<text class="ov-node-title" x="' + x.toFixed(1) + '" y="' + (y + 8).toFixed(1) + '" text-anchor="middle">' + esc(st.title.toUpperCase()) + "</text></g>";
    });
    lb += '<text class="ov-center-cap" x="' + cx + '" y="' + (cy - 26) + '" text-anchor="middle">ONE LOOP</text>' +
      '<text class="ov-center-title" x="' + cx + '" y="' + (cy + 10) + '" text-anchor="middle">n + 1</text>' +
      '<text class="ov-center-ko" x="' + cx + '" y="' + (cy + 36) + '" text-anchor="middle">돌 때마다 나아지는 모델</text>';
    setHTML("#ov-loop", '<div class="ov-loop-art">' + svgNS("0 0 440 440", lb, "Model, Simulate, Explore, Deploy, Feedback 다섯 단계가 이어지는 고리") + "</div>" +
      '<div class="ov-step" aria-live="polite"><p class="caps ov-step-num" id="ov-step-num"></p><h3 class="ov-step-title" id="ov-step-title"></h3>' +
      '<p class="ov-step-ko" id="ov-step-ko"></p><p class="ov-step-text" id="ov-step-text"></p>' +
      '<div class="ov-dots" role="group" aria-label="단계">' + steps.map((st, k) => '<button type="button" class="ov-dot" data-k="' + k + '" aria-label="' + esc(st.title) + '"></button>').join("") + "</div></div>");
    let cur = 0, auto = !reduce, idle = 0;
    function setStep(k) {
      cur = (k + steps.length) % steps.length;
      const st = steps[cur];
      $$("#ov-loop .ov-node").forEach((n) => n.classList.toggle("is-on", +n.dataset.k === cur));
      $$("#ov-loop .ov-dot").forEach((n) => n.setAttribute("aria-pressed", +n.dataset.k === cur));
      $("#ov-step-num").textContent = pad(cur + 1) + " / " + pad(steps.length);
      $("#ov-step-title").textContent = st.title;
      $("#ov-step-ko").textContent = st.ko;
      $("#ov-step-text").textContent = st.text;
      $$("#ov-matrix [data-stage]").forEach((c) => c.classList.toggle("is-col", c.dataset.stage === st.id));   // 아래 표의 같은 단계 열 강조
    }
    const pick = (k) => { setStep(k); idle = Date.now(); };
    $$("#ov-loop .ov-node, #ov-loop .ov-dot").forEach((n) => {
      n.addEventListener("click", () => pick(+n.dataset.k));
      n.addEventListener("mouseenter", () => pick(+n.dataset.k));
      n.addEventListener("focus", () => pick(+n.dataset.k));
      n.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(+n.dataset.k); } });
    });
    $("#ov-loop").addEventListener("mouseenter", () => (idle = Date.now()));

    /* ---- 02 대기열 네트워크 ---- */
    const SY = [72, 160, 248];
    let nb = "";
    const cap = (x, y, t, anchor) => '<text class="ov-cap" x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + t + "</text>";
    const lab = (id, x, y, anchor) => '<text class="ov-lab" id="' + id + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '"></text>';
    // 제약 영역
    nb += '<rect class="ov-zone" x="414" y="28" width="112" height="262" rx="6"/>' + cap(470, 314, "CONSTRAINTS", "middle") + lab("ov-l-constraint", 470, 330);
    // 소스, 대기열, 서버, 싱크
    nb += cap(24, 120, "SOURCE") + '<rect x="24" y="130" width="112" height="60" rx="3"/>' + lab("ov-l-source", 80, 164);
    nb += '<line x1="136" y1="160" x2="176" y2="160"/>';
    nb += cap(176, 120, "QUEUE") + '<rect x="176" y="136" width="150" height="48" rx="3"/>';
    range(6).forEach((k) => (nb += '<line class="thin" x1="' + (176 + (k + 1) * 21.4) + '" y1="136" x2="' + (176 + (k + 1) * 21.4) + '" y2="184"/>' +
      '<rect class="solid soft" x="' + (304 - k * 21.4 - 17) + '" y="141" width="15" height="38"><animate attributeName="opacity" values="0;0.7;0" dur="4.2s" begin="' + (-k * 0.55) + 's" repeatCount="indefinite"/></rect>'));
    nb += lab("ov-l-queue", 251, 206);
    SY.forEach((y, i) => {
      nb += '<line class="thin" x1="326" y1="160" x2="436" y2="' + y + '"/><line class="thin" x1="504" y1="' + y + '" x2="600" y2="160"/>';
      const c = (2 * Math.PI * 26).toFixed(1);
      nb += '<circle cx="470" cy="' + y + '" r="34"/>' +
        '<circle class="thin" cx="470" cy="' + y + '" r="26" style="stroke-dasharray:' + c + ";stroke-dashoffset:" + c + '" transform="rotate(-90 470 ' + y + ')"><animate attributeName="stroke-dashoffset" values="' + c + ';0" dur="' + (2.2 + i * 0.4) + 's" repeatCount="indefinite"/></circle>' +
        lab("ov-l-s" + i, 470, y + 4);
    });
    nb += cap(470, 20, "SERVERS", "middle");
    nb += cap(600, 120, "SINK") + '<rect x="600" y="130" width="136" height="60" rx="3"/>' + lab("ov-l-sink", 668, 164);
    // 정책(우리가 설계하는 것): 대기열을 제어하고, 결과에서 피드백을 받음
    nb += cap(196, 22, "POLICY") + '<rect class="ov-policy" x="196" y="30" width="170" height="44" rx="3"/>' + lab("ov-l-policy", 281, 57);
    nb += '<path class="dash" d="M251 74 V132"/><path d="M246 126 L251 134 L256 126"/>' + cap(258, 106, "CONTROL");
    nb += '<path class="dash" d="M668 130 V10 H300 V28"/><path d="M295 21 L300 29 L305 21"/>' + cap(546, 28, "FEEDBACK · METRICS");
    // 흐르는 개체
    SY.forEach((y, i) => [0, 1].forEach((j) => {
      const d = -(i * 1.4 + j * 2.1);
      nb += '<rect class="solid" x="-5" y="-5" width="10" height="10" rx="1"><animateMotion path="M136 160 H326 L436 ' + y + " M504 " + y + ' L600 160" dur="4.2s" begin="' + d + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.92;1" dur="4.2s" begin="' + d + 's" repeatCount="indefinite"/></rect>';
    }));
    nb += '<rect class="solid" x="-4" y="-4" width="8" height="8"><animateMotion path="M668 128 V10 H300 V26" dur="3.4s" repeatCount="indefinite"/></rect>';
    const rows = (O.roles || []).map(([key, en, ko]) => "<div><dt>" + esc(en) + "<span>" + esc(ko) + '</span></dt><dd id="ov-m-' + key + '"></dd></div>').join("");
    setHTML("#ov-net", '<div class="ov-net-art">' + svgNS("0 0 760 340", nb, "소스에서 대기열과 서버를 거쳐 싱크로 흐르고, 결과가 정책으로 피드백되는 대기열 네트워크") + "</div>" +
      '<dl class="ov-map" aria-live="polite">' + rows + "</dl>");
    const chips = $("#ov-domains");
    let dom = 0, autoDom = !reduce;
    chips.innerHTML = domains.map((d, i) => '<button type="button" class="chip chip-tag" data-i="' + i + '" aria-pressed="false">' + esc(d.title) + "</button>").join("");
    function swap(id, text) {
      const el = document.getElementById(id); if (!el) return;
      if (el.textContent === text) return;
      el.classList.add("is-swap");
      setTimeout(() => { el.textContent = text; el.classList.remove("is-swap"); }, reduce ? 0 : 170);
    }
    function setDomain(i) {
      dom = (i + domains.length) % domains.length;
      const d = domains[dom], l = d.labels || {};
      $$("button", chips).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.i === dom));
      swap("ov-l-source", l.source || ""); swap("ov-l-queue", l.queue || ""); swap("ov-l-sink", l.sink || "");
      swap("ov-l-policy", l.policy || ""); swap("ov-l-constraint", l.constraint || "");
      (l.servers || []).forEach((t, k) => swap("ov-l-s" + k, t));
      (O.roles || []).forEach(([key]) => swap("ov-m-" + key, (d.map || {})[key] || ""));
    }
    chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; autoDom = false; setDomain(+b.dataset.i); });

    /* ---- 03 연구 주제 × 단계 ---- */
    const topics = ((L.research || {}).topics) || [];
    const mrows = (O.matrix || []).map((m) => {
      const t = topics.find((x) => x.id === m.id); if (!t) return "";
      return '<tr><th scope="row"><a href="research.html#detail-' + esc(t.id) + '">' + esc(t.short || t.title) + ' <span class="ne" aria-hidden="true">&#8599;</span></a></th>' +
        steps.map((st) => '<td data-stage="' + st.id + '">' + (m.stages.includes(st.id) ? '<span class="ov-on" aria-label="' + esc(st.title) + '"></span>' : '<span class="ov-off" aria-hidden="true"></span>') + "</td>").join("") + "</tr>";
    }).join("");
    setHTML("#ov-matrix", '<div class="ov-matrix-wrap"><table class="ov-matrix"><thead><tr><th scope="col">Research</th>' +
      steps.map((st, k) => '<th scope="col" data-stage="' + st.id + '"><button type="button" data-k="' + k + '">' + esc(st.title) + "</button></th>").join("") +
      "</tr></thead><tbody>" + mrows + "</tbody></table></div>");
    $$("#ov-matrix thead button").forEach((b) => b.addEventListener("click", () => { pick(+b.dataset.k); $("#ov-loop").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }));
    setHTML("#ov-closing", esc(O.closing || ""));


    /* ---- 03 재귀적 자기개선 (RSI) ---- */
    const RS = O.rsi || {};
    setHTML("#ov-rsi-lead", esc(RS.lead || ""));
    const rsteps = RS.steps || [];
    const rsiRoot = $("#ov-rsi");
    if (rsiRoot && rsteps.length) {
      const C0 = [320, 270], RR = 238;
      const stAng = (k) => -90 + k * 360 / rsteps.length;
      const pt = (deg, r) => [C0[0] + (r || RR) * Math.cos(deg * Math.PI / 180), C0[1] + (r || RR) * Math.sin(deg * Math.PI / 180)];
      let rb = '<circle class="ov-ring rsi-ring" cx="' + C0[0] + '" cy="' + C0[1] + '" r="' + RR + '"/>';
      rsteps.forEach((st, k) => {   // 고리 위 화살표
        const a = stAng(k) + 45, [x, y] = pt(a);
        rb += '<path class="ov-chev" d="M-5 -6 L4 0 L-5 6" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (a + 90).toFixed(1) + ')"/>';
      });
      rb += '<g id="rsi-ghosts"></g><g id="rsi-sys"></g>';
      const agentName = RS.agent || "AI AGENT";
      const aw = 14 + agentName.length * 6.6;
      rb += '<text class="ov-cap rsi-hub" x="' + C0[0] + '" y="' + (C0[1] - RR + 62) + '" text-anchor="middle">' + esc(RS.hub || "") + "</text>";
      rb += '<g id="rsi-agent"><circle class="rsi-pulse" r="16"><animate attributeName="r" values="14;30" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.55;0" dur="1.6s" repeatCount="indefinite"/></circle>' +
        '<rect class="rsi-agent" x="' + (-aw / 2).toFixed(1) + '" y="-11" width="' + aw.toFixed(1) + '" height="22" rx="11"/>' +
        '<text class="rsi-agent-t" y="4" text-anchor="middle">' + esc(agentName) + "</text></g>";
      rb += '<g id="rsi-call" class="rsi-call"><rect id="rsi-call-box" rx="3"/><text id="rsi-call-t" class="rsi-call-t"></text></g>';
      rsteps.forEach((st, k) => {
        const [x, y] = pt(stAng(k));
        rb += '<g class="ov-node rsi-node" data-k="' + k + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="36"/>' +
          '<text class="ov-node-title" x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle">' + esc(st.title.toUpperCase()) + "</text></g>";
      });
      rsiRoot.innerHTML = '<div class="ov-rsi-art">' + svgNS("0 0 640 540", rb, "AI가 모델링, 설계, 최적화, 분석을 거치며 고리를 돌 때마다 가운데 대기열 네트워크 시스템이 다음 세대로 개선되는 모습") + "</div>" +
        '<div class="ov-rsi-panel" aria-live="polite">' +
          '<p class="caps ov-step-num">Generation</p><p class="rsi-gen" id="rsi-gen">1</p>' +
          '<p class="caps ov-step-num rsi-now-cap">Agent is now</p><h3 class="ov-step-title rsi-now" id="rsi-now"></h3><p class="ov-step-text rsi-now-text" id="rsi-now-text"></p>' +
          '<dl class="ov-map rsi-metrics"><div><dt>Throughput<span>처리량</span></dt><dd id="rsi-m-thr"></dd></div>' +
          '<div><dt>Latency<span>대기 시간</span></dt><dd id="rsi-m-lat"></dd></div>' +
          '<div><dt>Servers<span>처리 자원</span></dt><dd id="rsi-m-srv"></dd></div></dl>' +
          '<div class="rsi-log-wrap"><p class="caps ov-step-num">Agent log</p><ol class="rsi-log" id="rsi-log"></ol></div>' +
          '<div class="rsi-spark-wrap"><p class="caps ov-step-num">Throughput by generation</p><svg class="illus rsi-spark" viewBox="0 0 300 90" id="rsi-spark" aria-hidden="true"></svg></div>' +
          '<button type="button" class="chip rsi-btn" id="rsi-btn">Pause</button>' +
        "</div>";

      // 세대 g 의 시스템 성능 (복리로 좋아짐)
      const thr = (g) => Math.pow(1.22, g - 1), lat = (g) => Math.pow(0.86, g - 1);
      const nSrv = (g) => Math.min(2 + Math.ceil(g / 2), 6), waiting = (g) => Math.max(1, 6 - g);
      // 가운데 시스템 그림 (선택한 분야의 이름표를 그대로 씀)
      function sysSvg(g, ghost) {
        const lb = (domains[dom] && domains[dom].labels) || {}, names = lb.servers || ["S1", "S2", "S3"];
        const n = nSrv(g), w = waiting(g), sy0 = 270 - (n - 1) * 26;
        const sxs = Array.from({ length: n }, (_, i) => sy0 + i * 52);
        let b = '<rect class="rsi-frame" x="132" y="' + (Math.min(sy0 - 44, 200)) + '" width="376" height="' + (Math.max((n - 1) * 52 + 88, 140)) + '" rx="6"/>';
        b += '<text class="ov-cap" x="140" y="' + (Math.min(sy0 - 44, 200) - 8) + '">SYSTEM · GEN ' + g + "</text>";
        b += '<rect x="146" y="248" width="62" height="44" rx="3"/>' + '<text class="ov-lab rsi-lab" x="177" y="274" text-anchor="middle">' + esc((lb.source || "SOURCE").split(" ")[0]) + "</text>";
        b += '<line x1="208" y1="270" x2="222" y2="270"/><rect x="222" y="252" width="96" height="36" rx="3"/>';
        range(6).forEach((k) => (b += '<line class="thin" x1="' + (222 + (k + 1) * 16) + '" y1="252" x2="' + (222 + (k + 1) * 16) + '" y2="288"/>' +
          (k < w ? '<rect class="solid soft" x="' + (304 - k * 16 - 12) + '" y="256" width="12" height="28"/>' : "")));
        sxs.forEach((y, i) => {
          b += '<line class="thin" x1="318" y1="270" x2="384" y2="' + y + '"/><line class="thin" x1="420" y1="' + y + '" x2="438" y2="270"/>';
          b += '<circle cx="402" cy="' + y + '" r="18"/>' + '<text class="ov-lab rsi-lab rsi-srv" x="402" y="' + (y + 3) + '" text-anchor="middle">' + esc(String(names[i % names.length]).slice(0, 5)) + "</text>";
        });
        b += '<rect x="438" y="248" width="62" height="44" rx="3"/>' + '<text class="ov-lab rsi-lab" x="469" y="274" text-anchor="middle">' + esc((lb.sink || "SINK").split(" ")[0]) + "</text>";
        if (!ghost) {
          const dur = Math.max(4.2 * Math.pow(0.84, g - 1), 1.1).toFixed(2);
          sxs.forEach((y, i) => [0, 1].forEach((j) => {
            const d = -(((i * 0.9 + j * 1.7) * dur) / 4).toFixed(2);
            b += '<rect class="solid" x="-4" y="-4" width="8" height="8" rx="1"><animateMotion path="M208 270 H318 L384 ' + y + " M420 " + y + ' L438 270" dur="' + dur + 's" begin="' + d + 's" repeatCount="indefinite"/>' +
              '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.92;1" dur="' + dur + 's" begin="' + d + 's" repeatCount="indefinite"/></rect>';
          }));
        }
        return b;
      }
      let gen = 1, step = 0, playing = !reduce, lapT = 0, last = 0;
      const LAP = 8000, hist = [];
      const sysG = $("#rsi-sys"), ghostG = $("#rsi-ghosts"), agent = $("#rsi-agent");
      function drawSys() {
        sysG.classList.add("is-swap");
        setTimeout(() => { sysG.innerHTML = sysSvg(gen, false); sysG.classList.remove("is-swap"); }, reduce ? 0 : 200);
        // 이전 세대들은 뒤쪽에 겹쳐 흐리게 (계보)
        const n = nSrv(gen), fy = Math.min(270 - (n - 1) * 26 - 44, 200), fh = Math.max((n - 1) * 52 + 88, 140);
        ghostG.innerHTML = [3, 2, 1].filter((k) => gen - k >= 1).map((k) =>
          '<g class="rsi-ghost" style="opacity:' + (0.75 / (k + 0.5)).toFixed(2) + '"><rect class="rsi-frame" x="' + (132 - 14 * k) + '" y="' + (fy - 14 * k) + '" width="376" height="' + fh + '" rx="6"/>' +
          '<text class="ov-cap" x="' + (140 - 14 * k) + '" y="' + (fy - 14 * k - 6) + '">GEN ' + (gen - k) + "</text></g>").join("");
      }
      function drawMetrics() {
        $("#rsi-gen").textContent = gen;
        $("#rsi-m-thr").textContent = "× " + thr(gen).toFixed(2);
        $("#rsi-m-lat").textContent = Math.round(lat(gen) * 100) + "% of gen 1";
        $("#rsi-m-srv").textContent = nSrv(gen) + " (waiting " + waiting(gen) + ")";
        hist.push(thr(gen)); if (hist.length > 12) hist.shift();
        const mx = Math.log(Math.max(...hist)) || 1, mn = Math.log(Math.min(...hist));
        const span = Math.max(mx - mn, 0.4), pts = hist.map((v, i) => [10 + i * (280 / 11), 80 - ((Math.log(v) - mn) / span) * 66]);
        $("#rsi-spark").innerHTML = '<line class="thin" x1="10" y1="82" x2="290" y2="82"/>' +
          '<polyline points="' + pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ") + '"/>' +
          pts.map((p, i) => '<circle class="' + (i === pts.length - 1 ? "solid" : "") + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pts.length - 1 ? 4 : 2.2) + '"/>').join("");
      }
      const logEl = $("#rsi-log"), callT = $("#rsi-call-t"), callB = $("#rsi-call-box"), callG = $("#rsi-call");
      function setRStep(k) {
        step = k;
        const st = rsteps[k];
        $$("#ov-rsi .rsi-node").forEach((n) => n.classList.toggle("is-on", +n.dataset.k === k));
        $("#rsi-now").textContent = st.title;
        $("#rsi-now-text").textContent = st.text;
        // 단계 원 바깥쪽에 도구 호출 말풍선
        const [x, y] = pt(stAng(k)), txt = st.call || "";
        callT.textContent = txt;
        const w = 12 + txt.length * 6.2, h = 20;
        // 단계 원 옆 (위: 오른쪽, 오른쪽: 아래, 아래: 왼쪽, 왼쪽: 위)
        const side = [[46, -h / 2, 0], [-w / 2, 46, 0], [-46 - w, -h / 2, 0], [-w / 2, -46 - h, 0]][k % 4];
        const bx = Math.max(4, Math.min(636 - w, x + side[0])), by = Math.max(4, Math.min(536 - h, y + side[1]));
        callB.setAttribute("x", bx.toFixed(1)); callB.setAttribute("y", by.toFixed(1)); callB.setAttribute("width", w.toFixed(1)); callB.setAttribute("height", h);
        callT.setAttribute("x", (bx + w / 2).toFixed(1)); callT.setAttribute("y", (by + 14).toFixed(1));
        callG.classList.remove("is-on"); void callG.getBoundingClientRect(); callG.classList.add("is-on");
        // 에이전트 기록 (최근 4줄)
        if (st.log) {
          const li = document.createElement("li");
          li.innerHTML = '<span class="rsi-log-gen">G' + gen + "</span>" + esc(st.log);
          logEl.appendChild(li);
          while (logEl.children.length > 4) logEl.removeChild(logEl.firstChild);
        }
      }
      function placeAgent(frac) {
        const [x, y] = pt(-90 + frac * 360);
        agent.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
      }
      function nextGen() { gen += 1; drawSys(); drawMetrics(); }
      function tick(now) {
        if (!last) last = now;
        const dt = now - last; last = now;
        if (playing && !document.hidden) {
          lapT += dt;
          if (lapT >= LAP) { lapT -= LAP; nextGen(); }
          const frac = lapT / LAP, k = Math.round(frac * rsteps.length) % rsteps.length;   // 가장 가까운 단계
          if (k !== step) setRStep(k);
          placeAgent(frac);
        }
        requestAnimationFrame(tick);
      }
      const btn = $("#rsi-btn");
      btn.addEventListener("click", () => {
        if (reduce) { nextGen(); return; }
        playing = !playing; btn.textContent = playing ? "Pause" : "Play";
      });
      if (reduce) btn.textContent = "Next generation";
      // 위에서 분야를 바꾸면 가운데 시스템 이름표도 같이 바뀜
      chips.addEventListener("click", () => setTimeout(drawSys, 0));
      sysG.addEventListener("redraw", drawSys);
      setRStep(0); placeAgent(0); drawSys(); drawMetrics();
      requestAnimationFrame(tick);
    }

    setStep(0); setDomain(0);
    if (!reduce) {
      setInterval(() => { if (auto && Date.now() - idle > 9000) setStep(cur + 1); }, 4200);
      setInterval(() => { if (autoDom) { setDomain(dom + 1); const sg = $("#rsi-sys"); if (sg) sg.dispatchEvent(new Event("redraw")); } }, 5600);
    }
    if (reduce) $$(".ov-svg").forEach((el) => el.pauseAnimations && el.pauseAnimations());
  }
})();
