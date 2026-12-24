// Blender-XIV docs: builds the top bar, the page list, the "on this page" list and prev / next links,
// and turns screenshots that aren't there yet into labeled placeholders.
// To add a page: put it in PAGES below (the order here is the reading order).

const PAGES = [
  { group: "Getting started" },
  { file: "index.html", title: "Overview" },
  { file: "install.html", title: "Install and the XIV sidebar" },
  { group: "Features" },
  { file: "skeletons.html", title: "Skeletons (.sklb)" },
  { file: "animations.html", title: "Animations (.pap)" },
  { file: "ik-rig.html", title: "IK rig" },
  { file: "models.html", title: "Models (.mdl)" },
  { file: "library.html", title: "Game Library and Penumbra" },
  { group: "Physics" },
  { file: "physics.html", title: "How FFXIV physics works" },
  { file: "physics-setup.html", title: "Physics bones and chains" },
  { file: "physics-settings.html", title: "Every setting explained" },
  { file: "physics-collision.html", title: "Collision shapes" },
  { file: "physics-simulation.html", title: "Simulating in Blender" },
  { file: "physics-tuning.html", title: "Tuning and troubleshooting" },
  { file: "physics-game-values.html", title: "Game values reference" },
  { file: "physics-format.html", title: "The .phyb file format" },
  { group: "Reference" },
  { file: "reference.html", title: "Exports, space and tests" },
  { file: "adding-images.html", title: "Adding screenshots" },
];

(function () {
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const pages = PAGES.filter(p => p.file);
  const at = pages.findIndex(p => p.file === here);

  // ---- top bar
  const bar = document.createElement("header");
  bar.className = "topbar";
  bar.innerHTML =
    '<button id="menu-btn" aria-label="Pages">&#9776;</button>' +
    '<a class="brand" href="index.html"><img src="logo.png" alt=""><span>Blender-XIV <small>docs</small></span></a>' +
    '<span class="spacer"></span>' +
    '<button id="theme-btn" title="Light or dark">Theme</button>';
  document.body.prepend(bar);

  // ---- layout: sidebar | main | on this page
  const main = document.querySelector("main");
  const layout = document.createElement("div");
  layout.className = "layout";
  main.parentNode.insertBefore(layout, main);
  const side = document.createElement("nav");
  side.className = "sidebar";
  let html = "";
  for (const p of PAGES) {
    if (p.group) html += "<h4>" + p.group + "</h4>";
    else html += '<a href="' + p.file + '"' + (p.file === here ? ' class="current"' : "") + ">" + p.title + "</a>";
  }
  side.innerHTML = html;
  layout.appendChild(side);
  layout.appendChild(main);
  const toc = document.createElement("aside");
  toc.className = "toc";
  layout.appendChild(toc);

  // ---- heading anchors and the page's own contents
  const slug = t => t.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const heads = main.querySelectorAll("h2, h3");
  let tocHtml = heads.length ? "<b>On this page</b>" : "";
  const used = {};
  heads.forEach(h => {
    if (!h.id) {
      let id = slug(h.textContent);
      while (used[id]) id += "-";
      h.id = id;
    }
    used[h.id] = true;
    const a = document.createElement("a");
    a.className = "anchor"; a.href = "#" + h.id; a.textContent = "#";
    h.appendChild(a);
    tocHtml += '<a class="' + h.tagName.toLowerCase() + '" href="#' + h.id + '">' + h.firstChild.textContent + "</a>";
  });
  toc.innerHTML = tocHtml;
  if ("IntersectionObserver" in window && heads.length) {
    const links = toc.querySelectorAll("a");
    const obs = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-60px 0px -70% 0px" });
    heads.forEach(h => obs.observe(h));
  }

  // ---- previous / next
  if (at >= 0) {
    const prev = pages[at - 1], next = pages[at + 1];
    const pager = document.createElement("div");
    pager.className = "pager";
    pager.innerHTML =
      (prev ? '<a href="' + prev.file + '"><small>Previous</small>' + prev.title + "</a>" : "<span></span>") +
      (next ? '<a class="next" href="' + next.file + '"><small>Next</small>' + next.title + "</a>" : "<span></span>");
    main.appendChild(pager);
    document.title = pages[at].title + " - Blender-XIV docs";
  }

  // ---- screenshots: a missing file shows a placeholder naming the file to add
  const ICON = '<svg class="ph-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 8"/></svg>';
  document.querySelectorAll("figure.shot").forEach(fig => {
    const img = fig.querySelector("img");
    if (!img) return;
    const missing = () => {
      if (fig.classList.contains("missing")) return;
      fig.classList.add("missing");
      const ph = document.createElement("div");
      ph.className = "placeholder";
      ph.innerHTML = ICON + '<div class="ph-file">' + img.getAttribute("src") + "</div>" +
        (fig.dataset.hint ? '<div class="ph-hint">' + fig.dataset.hint + "</div>" : "");
      img.replaceWith(ph);
    };
    if (img.complete && img.naturalWidth === 0) missing();
    else img.addEventListener("error", missing);
    img.addEventListener("click", () => { lightImg.src = img.src; light.classList.add("open"); });
  });
  const light = document.createElement("div");
  light.className = "lightbox";
  const lightImg = document.createElement("img");
  light.appendChild(lightImg);
  light.addEventListener("click", () => light.classList.remove("open"));
  document.body.appendChild(light);
  document.addEventListener("keydown", e => { if (e.key === "Escape") light.classList.remove("open"); });

  // ---- buttons
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  document.getElementById("theme-btn").onclick = () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t; store("xiv-theme", t);
  };
  document.getElementById("menu-btn").onclick = () => document.body.classList.toggle("menu-open");
})();
