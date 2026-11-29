/*
 * Site behaviour for index.html and project.html.
 * Projects come from window.CATEGORIES / window.PROJECTS (data/projects.js).
 * Plain JS, no fetch(), so everything also works when a page is opened from file://.
 */
(function () {
  var CATEGORIES = window.CATEGORIES || {};
  var PROJECTS = window.PROJECTS || [];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Certificates and competitions live in data/projects.js too, but get their own section
  // on index.html instead of appearing in the project grid, filters and featured list.
  var CERT_CATEGORY = "achievements";
  var WORK = PROJECTS.filter(function (p) { return p.category !== CERT_CATEGORY; });
  var CERTS = PROJECTS.filter(function (p) { return p.category === CERT_CATEGORY; });

  // Small DOM helper: el("a", { href: "#", className: "btn" }, ["text", childNode])
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    for (var key in attrs || {}) {
      if (attrs[key] === undefined || attrs[key] === null) continue;
      if (key === "className") node.className = attrs[key];
      else if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function projectUrl(project) {
    return "project.html?slug=" + encodeURIComponent(project.slug);
  }

  // "2026-09" -> "Sep 2026"; anything else is shown as written
  function formatDate(value) {
    var m = /^(\d{4})-(\d{2})$/.exec(value);
    if (!m) return value;
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return (months[+m[2] - 1] || m[2]) + " " + m[1];
  }

  function categoryLabel(key) {
    return CATEGORIES[key] ? CATEGORIES[key].label : key;
  }

  function inCategory(project, key) {
    return project.category === key || (project.alsoIn || []).indexOf(key) !== -1;
  }

  function badgeNode(project) {
    return project.badge ? el("span", { className: "badge", text: project.badge }) : null;
  }

  // Card image: the cover, or the first video frame when a project has no image at all.
  function coverNode(project) {
    if (project.cover) {
      return el("img", { src: project.cover, alt: "", loading: "lazy", decoding: "async" });
    }
    if (project.videos.length) {
      return el("video", { src: project.videos[0] + "#t=0.5", preload: "metadata", muted: "", playsinline: "" });
    }
    return null;
  }

  /* ---------- Shared: theme toggle + mobile menu ---------- */

  function setupTheme() {
    var root = document.documentElement;
    var button = document.querySelector(".theme-toggle");
    if (!button) return;

    function sync() {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      button.setAttribute("aria-label", "Switch to " + next + " mode");
    }

    button.addEventListener("click", function () {
      var theme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", theme);
      try { localStorage.setItem("theme", theme); } catch (e) {}
      sync();
    });
    sync();
  }

  function setupMenu() {
    var button = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    if (!button || !nav) return;

    function setOpen(open) {
      if (open) nav.setAttribute("data-open", "");
      else nav.removeAttribute("data-open");
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    button.addEventListener("click", function () {
      setOpen(!nav.hasAttribute("data-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.hasAttribute("data-open")) {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* ---------- Shared: lightbox ---------- */

  // items: [{ src, alt, caption }]
  var box = { items: [], index: 0, dialog: null };

  var ICONS = {
    close: '<path d="M6 6l12 12M18 6L6 18" />',
    prev: '<path d="M15 5l-7 7 7 7" />',
    next: '<path d="M9 5l7 7-7 7" />'
  };

  function iconButton(action, label) {
    var b = el("button", { className: "icon-btn", type: "button", "data-lightbox": action, "aria-label": label });
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[action] + "</svg>";
    return b;
  }

  function ensureLightbox() {
    if (box.dialog) return box.dialog;
    var dialog = el("dialog", { className: "lightbox", "aria-label": "Image viewer" }, [
      el("div", { className: "lightbox-bar" }, [
        el("p", { className: "lightbox-caption" }, [
          el("span", { className: "lightbox-count" }),
          el("span", { className: "lightbox-title" })
        ]),
        iconButton("close", "Close image viewer")
      ]),
      el("div", { className: "lightbox-stage" }, [el("img", { alt: "" })]),
      el("div", { className: "lightbox-nav" }, [
        iconButton("prev", "Previous image"),
        iconButton("next", "Next image")
      ])
    ]);
    document.body.appendChild(dialog);

    dialog.addEventListener("click", function (e) {
      var action = e.target.closest("[data-lightbox]");
      if (action) {
        var name = action.getAttribute("data-lightbox");
        if (name === "close") dialog.close();
        else showImage(box.index + (name === "next" ? 1 : -1));
      } else if (e.target.classList.contains("lightbox-stage")) {
        dialog.close(); // click on the dark area around the image
      }
    });

    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") showImage(box.index + 1);
      if (e.key === "ArrowLeft") showImage(box.index - 1);
    });

    // Swipe left/right on touch screens
    var startX = null;
    dialog.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    dialog.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) showImage(box.index + (dx < 0 ? 1 : -1));
    });

    box.dialog = dialog;
    return dialog;
  }

  function showImage(i) {
    var n = box.items.length;
    box.index = (i + n) % n;
    var item = box.items[box.index];
    var dialog = box.dialog;
    var img = dialog.querySelector(".lightbox-stage img");
    img.src = item.src;
    img.alt = item.alt || "";
    dialog.querySelector(".lightbox-count").textContent = n > 1 ? (box.index + 1) + " of " + n : "";
    dialog.querySelector(".lightbox-title").textContent = item.caption || "";
    Array.prototype.forEach.call(dialog.querySelectorAll("[data-lightbox=prev], [data-lightbox=next]"), function (b) {
      b.hidden = n < 2;
    });
  }

  function openLightbox(items, i) {
    var dialog = ensureLightbox();
    if (!dialog.showModal) {
      window.open(items[i].src, "_blank");
      return;
    }
    box.items = items;
    showImage(i);
    dialog.showModal();
  }

  /* ---------- index.html: hero trace ---------- */

  // A single PCB trace from a via beside the name, down and through a 45° bend into the CV button.
  function setupHeroTrace() {
    var copy = document.querySelector(".hero-copy");
    var name = document.querySelector(".hero-name");
    var pad = document.getElementById("cv-button");
    if (!copy || !name || !pad) return;

    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    var path = document.createElementNS(NS, "path");
    var via = document.createElementNS(NS, "circle");
    svg.setAttribute("class", "hero-trace");
    svg.setAttribute("aria-hidden", "true");
    via.setAttribute("r", "6");
    svg.appendChild(path);
    svg.appendChild(via);
    copy.insertBefore(svg, copy.firstChild);

    function layout() {
      var c = copy.getBoundingClientRect();
      var n = name.getBoundingClientRect();
      var b = pad.getBoundingClientRect();
      var lineHeight = parseFloat(getComputedStyle(name).lineHeight) || n.height / 2;
      var x0 = 8;
      var y0 = n.top - c.top + lineHeight * 0.45;
      var y1 = b.top - c.top + b.height / 2;
      var x1 = b.left - c.left;
      var bend = 16;
      via.setAttribute("cx", x0);
      via.setAttribute("cy", y0);
      path.setAttribute("d", "M" + x0 + " " + (y0 + 6) + " V" + (y1 - bend) + " L" + (x0 + bend) + " " + y1 + " H" + x1);
      return path.getTotalLength();
    }

    var length = layout();
    if (!reduceMotion && path.animate) {
      path.style.strokeDasharray = length;
      path.animate([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], {
        duration: 1400, delay: 250, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "backwards"
      }).onfinish = function () { path.style.strokeDasharray = ""; };
    }

    window.addEventListener("resize", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  }

  /* ---------- index.html: featured + filterable grid ---------- */

  function card(project, featured) {
    var media = coverNode(project);
    return el("a", { href: projectUrl(project), className: featured ? "card card-featured" : "card" }, [
      el("div", { className: "card-media" }, [media]),
      el("div", { className: "card-body" }, [
        el("h3", { text: project.title }),
        el("p", { className: "card-cat" }, [categoryLabel(project.category), badgeNode(project)]),
        project.summary ? el("p", { className: "card-summary", text: project.summary }) : null
      ])
    ]);
  }

  function renderFeatured() {
    var grid = document.getElementById("featured-grid");
    if (!grid) return;
    var featured = WORK.filter(function (p) { return p.featured; });
    // If no project is marked `featured: true` in data/projects.js, show the first four.
    if (!featured.length) featured = WORK.slice(0, 4);
    featured.slice(0, 4).forEach(function (p) { grid.appendChild(card(p, true)); });
  }

  function renderGrid() {
    var grid = document.getElementById("project-grid");
    var filters = document.getElementById("project-filters");
    if (!grid || !filters) return;

    var note = document.getElementById("category-description");
    var keys = [""].concat(Object.keys(CATEGORIES).filter(function (k) { return k !== CERT_CATEGORY; }));

    keys.forEach(function (key) {
      var count = key ? WORK.filter(function (p) { return inCategory(p, key); }).length : WORK.length;
      var button = el("button", { type: "button", "data-cat": key, "aria-pressed": "false" }, [
        key ? categoryLabel(key) : "All",
        el("span", { className: "count", text: String(count) })
      ]);
      button.addEventListener("click", function () {
        apply(key);
        history.replaceState(null, "", "#" + (key || "projects"));
      });
      filters.appendChild(el("li", {}, [button]));
    });

    function apply(key) {
      if (key && (!CATEGORIES[key] || key === CERT_CATEGORY)) key = "";
      Array.prototype.forEach.call(filters.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === key));
      });
      if (note) note.textContent = key ? CATEGORIES[key].description : "";

      grid.innerHTML = "";
      grid.classList.toggle("is-grouped", !key);
      if (key) {
        newestFirst(WORK.filter(function (p) { return inCategory(p, key); })).forEach(function (p) {
          grid.appendChild(card(p, false));
        });
        return;
      }

      // "All": one block per field, each project once under its main category
      keys.slice(1).forEach(function (k) {
        var items = newestFirst(WORK.filter(function (p) { return p.category === k; }));
        if (!items.length) return;
        // The filter also counts projects listed here through `alsoIn`; offer those instead of a bare count
        var total = WORK.filter(function (p) { return inCategory(p, k); }).length;
        var side = el("span", { className: "group-count", text: items.length + (items.length === 1 ? " project" : " projects") });
        if (total > items.length) {
          side = el("button", { type: "button", className: "group-more", text: "See all " + total,
            "aria-label": "See all " + total + " " + categoryLabel(k) + " projects" });
          side.addEventListener("click", function () {
            apply(k);
            history.replaceState(null, "", "#" + k);
            scrollToId("all-projects");
          });
        }
        grid.appendChild(el("section", { className: "project-group", "aria-labelledby": "group-" + k }, [
          el("div", { className: "group-head" }, [
            el("h3", { id: "group-" + k }, [el("span", { className: "led", "aria-hidden": "true" }), categoryLabel(k)]),
            side
          ]),
          el("p", { className: "group-note", text: CATEGORIES[k].description }),
          el("div", { className: "project-grid" }, items.map(function (p) { return card(p, false); }))
        ]));
      });
    }

    // Dated projects first, newest to oldest ("2026-11" > "2026-07" > "2025");
    // undated ones keep their order from data/projects.js
    function newestFirst(list) {
      return list.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) {
        var da = a.p.date || "", db = b.p.date || "";
        if (da !== db) return da && db ? (da < db ? 1 : -1) : (da ? -1 : 1);
        return a.i - b.i;
      }).map(function (x) { return x.p; });
    }

    function scrollToId(id) {
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }

    // index.html#pcb (from a project page or an old link) opens the grid on that category.
    // #achievements is the old name of the certificates section.
    function fromHash(scroll) {
      var key = location.hash.replace("#", "");
      if (key === CERT_CATEGORY) {
        apply("");
        if (scroll) scrollToId("certificates");
        return true;
      }
      if (!CATEGORIES[key]) return false;
      apply(key);
      if (scroll) scrollToId("projects");
      return true;
    }

    window.addEventListener("hashchange", function () { fromHash(true); });
    if (!fromHash(true)) apply("");
  }

  /* ---------- index.html: certificates & competitions ---------- */

  function renderCertificates() {
    var grid = document.getElementById("cert-grid");
    if (!grid) return;

    var items = CERTS.map(function (p) {
      return { src: p.gallery[0] || p.cover, alt: p.title, caption: p.title + (p.badge ? " (" + p.badge + ")" : "") };
    });

    CERTS.forEach(function (p, i) {
      var button = el("button", { type: "button", className: "cert" }, [
        el("span", { className: "cert-media" }, [el("img", { src: p.cover, alt: "", loading: "lazy", decoding: "async" })]),
        el("span", { className: "cert-body" }, [
          el("span", { className: "cert-title" }, [p.title, badgeNode(p)]),
          p.summary ? el("span", { className: "cert-text", text: p.summary }) : null
        ])
      ]);
      button.addEventListener("click", function () { openLightbox(items, i); });
      grid.appendChild(button);
    });
  }

  /* ---------- index.html: app screenshots ---------- */

  function setupAppShots() {
    var buttons = document.querySelectorAll("[data-app-shot]");
    if (!buttons.length) return;
    var items = Array.prototype.map.call(buttons, function (b) {
      var img = b.querySelector("img");
      return { src: img.getAttribute("src"), alt: img.alt, caption: img.alt };
    });
    Array.prototype.forEach.call(buttons, function (b, i) {
      b.addEventListener("click", function () { openLightbox(items, i); });
    });
  }

  /* ---------- project.html ---------- */

  // Point the description and share tags at the open project. Browsers and Google see this;
  // link-preview bots that don't run JS keep the defaults written in project.html.
  function setProjectMeta(project) {
    function set(selector, value) {
      var tag = document.head.querySelector(selector);
      if (tag) tag.setAttribute("content", value);
    }
    var title = project.title + " | Osama Dweedar";
    set('meta[name="description"]', project.summary);
    set('meta[property="og:url"]', location.href);
    set('meta[property="og:title"]', title);
    set('meta[name="twitter:title"]', title);
    set('meta[property="og:description"]', project.summary);
    set('meta[name="twitter:description"]', project.summary);
    if (project.cover) {
      var image = new URL(project.cover, location.href).href;
      set('meta[property="og:image"]', image);
      set('meta[name="twitter:image"]', image);
      set('meta[property="og:image:alt"]', project.title);
      // The default 1200x630 size no longer applies to the cover
      document.head.querySelectorAll('meta[property="og:image:width"], meta[property="og:image:height"]').forEach(function (tag) { tag.remove(); });
    }
  }

  function renderDetail() {
    var root = document.getElementById("project-detail");
    if (!root) return;

    var slug = new URLSearchParams(location.search).get("slug");
    var project = PROJECTS.filter(function (p) { return p.slug === slug; })[0];

    if (!project) {
      document.title = "Project not found | Osama Dweedar";
      root.appendChild(el("div", { className: "not-found" }, [
        el("h1", { className: "project-title", text: "Project not found" }),
        el("p", { className: "project-lead", text: "There is no project called \"" + (slug || "") + "\". It may have been renamed." }),
        el("a", { className: "btn btn-primary", href: "index.html#projects", text: "See all projects" })
      ]));
      return;
    }

    var isCert = project.category === CERT_CATEGORY;
    var siblings = isCert ? CERTS : WORK;
    var index = siblings.indexOf(project);
    var backHref = isCert ? "index.html#certificates" : "index.html#projects";

    document.title = project.title + " | Osama Dweedar";
    setProjectMeta(project);

    // Header
    root.appendChild(el("div", { className: "project-top" }, [
      el("a", { className: "back-link", href: backHref, text: isCert ? "Back to certificates" : "Back to all projects" }),
      el("p", { className: "project-cat" }, [
        el("a", { href: isCert ? backHref : "index.html#" + project.category, text: categoryLabel(project.category) }),
        badgeNode(project)
      ]),
      el("h1", { className: "project-title", text: project.title }),
      project.summary ? el("p", { className: "project-lead", text: project.summary }) : null
    ]));

    // Gallery (opens the lightbox)
    if (project.gallery.length) {
      var items = project.gallery.map(function (src, i) {
        return { src: src, alt: project.title + ", image " + (i + 1) };
      });
      var gallery = el("ul", { className: project.gallery.length === 1 ? "gallery is-single" : "gallery" });
      project.gallery.forEach(function (src, i) {
        var img = el("img", { src: src, alt: items[i].alt, loading: i === 0 ? "eager" : "lazy", decoding: "async" });
        var button = el("button", { type: "button", "aria-label": "Open image " + (i + 1) + " of " + project.gallery.length }, [img]);
        var item = el("li", {}, [button]);
        // Panoramic shots (wider than 2:1) are shown whole instead of cropped to a square
        function markWide() {
          if (img.naturalHeight && img.naturalWidth / img.naturalHeight > 2) item.classList.add("is-wide");
        }
        img.addEventListener("load", markWide);
        markWide();
        button.addEventListener("click", function () { openLightbox(items, i); });
        gallery.appendChild(item);
      });
      root.appendChild(gallery);
    }

    // Videos. Posters: the project's own `poster` (one path for the first video, or a list with one
    // per video), else a cover that isn't in the gallery (projects without photos use a frame from
    // the video as their cover).
    if (project.videos.length) {
      var posters = Array.isArray(project.poster) ? project.poster
        : [project.poster || (project.cover && project.gallery.indexOf(project.cover) === -1 ? project.cover : null)];
      root.appendChild(el("div", { className: "videos" }, project.videos.map(function (src, i) {
        var video = el("video", { src: src, controls: "", preload: "none", playsinline: "", poster: posters[i] || null },
          ["Your browser can't play this video. ", el("a", { href: src, text: "Download it" })]);
        video.addEventListener("loadedmetadata", function () {
          if (video.videoWidth) video.style.aspectRatio = video.videoWidth + " / " + video.videoHeight;
        });
        return video;
      })));
    }

    // Description + facts
    var meta = el("dl", { className: "project-meta" });
    var cats = [project.category].concat(project.alsoIn || []).map(categoryLabel).join(", ");
    meta.appendChild(el("dt", { text: "Category" }));
    meta.appendChild(el("dd", { text: cats }));
    if (project.date) {
      meta.appendChild(el("dt", { text: "Date" }));
      meta.appendChild(el("dd", { text: formatDate(project.date) }));
    }
    if (project.tags.length) {
      meta.appendChild(el("dt", { text: "Built with" }));
      meta.appendChild(el("dd", {}, [el("ul", { className: "tags" }, project.tags.map(function (t) { return el("li", { text: t }); }))]));
    }
    var links = project.links || {};
    var linkNames = { github: "Code on GitHub", demo: "Live demo", youtube: "Watch on YouTube" };
    var linkButtons = Object.keys(linkNames).filter(function (k) { return links[k]; }).map(function (k) {
      return el("a", { className: "btn", href: links[k], target: "_blank", rel: "noopener", text: linkNames[k] });
    });
    if (linkButtons.length) {
      meta.appendChild(el("dt", { text: "Links" }));
      meta.appendChild(el("dd", {}, [el("div", { className: "project-links" }, linkButtons)]));
    }

    var text = el("div", {}, project.description.map(function (para) { return el("p", { text: para }); }));
    if (project.features && project.features.length) {
      text.appendChild(el("h2", { className: "features-title", text: "Key features" }));
      text.appendChild(el("ul", { className: "project-features" }, project.features.map(function (item) {
        // "Label: detail" -> bold label, then the detail
        var cut = item.indexOf(": ");
        if (cut < 1 || cut > 60) return el("li", { text: item });
        return el("li", {}, [el("strong", { text: item.slice(0, cut + 1) }), " " + item.slice(cut + 2)]);
      })));
    }

    root.appendChild(el("div", { className: "project-body" }, [
      text,
      el("aside", { "aria-label": "Project details" }, [meta])
    ]));

    // Previous / next in the same order as the grid (certificates page through certificates)
    function pagerLink(p, dir) {
      if (!p) return null;
      return el("a", { href: projectUrl(p), className: dir, rel: dir }, [
        p.cover ? el("img", { src: p.cover, alt: "", loading: "lazy", decoding: "async" }) : null,
        el("span", {}, [
          el("small", { text: dir === "prev" ? "Previous" : "Next" }),
          el("strong", { text: p.title })
        ])
      ]);
    }
    root.appendChild(el("nav", { className: "pager", "aria-label": isCert ? "More certificates" : "More projects" }, [
      pagerLink(siblings[index - 1], "prev"),
      pagerLink(siblings[index + 1], "next")
    ]));
  }

  setupTheme();
  setupMenu();
  setupHeroTrace();
  renderFeatured();
  renderGrid();
  renderCertificates();
  setupAppShots();
  renderDetail();
})();
