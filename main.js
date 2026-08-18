/* ---------------------------------------------------------------------------
   Renders the index and the media stream from content.js, then wires up the
   four things the page actually does:

     1. video is loaded and played only while it is on screen
     2. the index tracks the project you are looking at
     3. hovering the index shows a small preview of that project
     4. clicking any plate expands it

   Aspect ratios come from assets/media-dimensions.js (written by the asset
   build) so the page reserves the right space before anything downloads.
--------------------------------------------------------------------------- */

(function () {
  "use strict";

  var SITE = window.SITE;
  var DIMS = window.MEDIA_DIMS || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia("(hover: none)").matches;

  var toc = document.getElementById("toc");
  var stream = document.getElementById("stream");
  var info = document.getElementById("info");

  /* every plate on the page, in document order — the lightbox walks this */
  var plates = [];

  // ---------------------------------------------------------------- helpers

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function clock(seconds) {
    if (!seconds) return "";
    var m = Math.floor(seconds / 60);
    var s = Math.round(seconds % 60);
    if (s === 60) { m += 1; s = 0; }
    return m + ":" + pad(s);
  }

  function ratio(slug) {
    var d = DIMS[slug];
    return d && d.w && d.h ? d.w + " / " + d.h : "16 / 9";
  }

  function ratioValue(slug) {
    var d = DIMS[slug];
    return d && d.w && d.h ? d.w / d.h : 16 / 9;
  }

  /* A clip shot portrait and meant to be seen landscape (or the reverse).
     The file itself is never re-encoded — the frame takes the rotated
     dimensions and the video element is turned inside it. Its own width and
     height have to be swapped first, and since a percentage height resolves
     against the frame's height, both are expressed against the frame's own
     aspect ratio. */
  function applyRotation(media, slug) {
    var d = DIMS[slug];
    if (!d || !d.rotate) return false;
    var r = d.w / d.h;                        // as seen, after rotation
    media.classList.add("is-turned");
    media.style.width = (100 / r) + "%";      // becomes the displayed height
    media.style.height = (100 * r) + "%";     // becomes the displayed width
    media.style.transform = "translate(-50%, -50%) rotate(" + d.rotate + "deg)";
    return true;
  }

  function assetPath(item) {
    return item.type === "video"
      ? "assets/video/" + item.slug + ".mp4"
      : "assets/image/" + item.slug + ".jpg";
  }

  function previewPath(item) {
    return item.type === "video"
      ? "assets/poster/" + item.slug + ".jpg"
      : "assets/image/" + item.slug + ".jpg";
  }

  // ------------------------------------------------------------------ index

  function buildIndex() {
    var groups = el("div", "toc-groups");
    var n = 0;

    SITE.sections.forEach(function (section) {
      var group = el("div", "toc-group");
      group.appendChild(el("h2", "toc-label", section.label));

      var list = el("ul", "toc-list");
      section.projects.forEach(function (project) {
        n += 1;
        var li = document.createElement("li");
        var a = el("a", "toc-link");
        a.href = "#" + project.id;
        a.dataset.project = project.id;
        a.dataset.peek = previewPath(project.media[0]);

        a.appendChild(el("span", "toc-num", pad(n)));
        a.appendChild(el("span", "toc-title", project.title));
        a.appendChild(el("span", "toc-year", project.year));

        li.appendChild(a);
        list.appendChild(li);
      });

      group.appendChild(list);
      groups.appendChild(group);
    });

    toc.appendChild(groups);
  }

  function buildInfo() {
    SITE.about.forEach(function (line, i) {
      info.appendChild(el("p", i === 0 ? "" : "about", line));
    });

    var links = el("div", "info-links");

    var mail = el("a", null, "Email");
    mail.href = "mailto:" + SITE.email;
    links.appendChild(mail);

    if (SITE.pdf) {
      var pdf = el("a", null, "Portfolio PDF");
      pdf.href = SITE.pdf;
      pdf.setAttribute("target", "_blank");
      pdf.setAttribute("rel", "noopener");
      links.appendChild(pdf);
    }

    var theme = el("button", "theme-toggle");
    theme.type = "button";
    theme.addEventListener("click", function () {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      setTheme(dark ? "light" : "dark");
    });
    links.appendChild(theme);
    window.__themeButton = theme;

    info.appendChild(links);
    info.appendChild(el("p", "colophon", "© " + new Date().getFullYear() + " Yingxuan Ma"));
  }

  // ----------------------------------------------------------------- stream

  function buildPlate(item, index) {
    var fig = el("figure", "plate");
    var frame = el("button", "plate-frame");
    frame.type = "button";
    frame.style.aspectRatio = ratio(item.slug);
    frame.style.setProperty("--ar", ratioValue(item.slug).toFixed(4));
    frame.setAttribute("aria-label", "Expand: " + item.caption);

    var media;
    if (item.type === "video") {
      media = document.createElement("video");
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      media.setAttribute("playsinline", "");
      media.setAttribute("muted", "");
      media.preload = "none";
      media.dataset.src = assetPath(item);

      var poster = el("img", "poster");
      poster.src = previewPath(item);
      poster.alt = item.caption;
      poster.loading = "lazy";
      poster.decoding = "async";
      poster.addEventListener("load", function () { poster.classList.add("is-ready"); });

      media.addEventListener("playing", function () {
        poster.classList.add("is-hidden");
        media.classList.add("is-ready");
      });

      applyRotation(media, item.slug);
      frame.appendChild(media);
      frame.appendChild(poster);
    } else {
      media = el("img");
      media.src = assetPath(item);
      media.alt = item.caption;
      media.loading = "lazy";
      media.decoding = "async";
      media.addEventListener("load", function () { media.classList.add("is-ready"); });
      if (media.complete) media.classList.add("is-ready");
      frame.appendChild(media);
    }

    var record = {
      type: item.type,
      src: assetPath(item),
      caption: item.caption,
      slug: item.slug,
      node: media
    };
    plates.push(record);
    var lbIndex = plates.length - 1;
    frame.addEventListener("click", function () { openLightbox(lbIndex); });

    var cap = el("figcaption", "plate-caption");
    cap.appendChild(el("span", "idx", pad(index + 1)));
    cap.appendChild(el("span", null, item.caption));

    var tools = el("span", "plate-tools");
    if (item.type === "video") {
      var dur = DIMS[item.slug] && clock(DIMS[item.slug].seconds);
      if (dur) cap.appendChild(el("span", "idx", dur));

      var sound = el("button", null, "Sound");
      sound.type = "button";
      sound.setAttribute("aria-pressed", "false");
      sound.addEventListener("click", function (e) {
        e.stopPropagation();
        media.muted = !media.muted;
        sound.setAttribute("aria-pressed", String(!media.muted));
        sound.textContent = media.muted ? "Sound" : "Mute";
        if (!media.muted && media.paused) media.play().catch(function () {});
      });
      tools.appendChild(sound);
    }

    var expand = el("button", null, "Expand");
    expand.type = "button";
    expand.addEventListener("click", function (e) {
      e.stopPropagation();
      openLightbox(lbIndex);
    });
    tools.appendChild(expand);

    cap.appendChild(tools);
    fig.appendChild(frame);
    fig.appendChild(cap);
    return fig;
  }

  function buildStream() {
    SITE.sections.forEach(function (section) {
      section.projects.forEach(function (project) {
        var article = el("article", "project");
        article.id = project.id;
        article.dataset.project = project.id;

        var head = el("div", "project-head");
        var h2 = el("h2", "project-title", project.title);
        if (project.titleAlt) h2.appendChild(el("span", "alt", project.titleAlt));
        head.appendChild(h2);
        var meta = el("p", "project-meta", project.year + " · " + project.medium);
        if (project.credit) {
          meta.appendChild(document.createElement("br"));
          meta.appendChild(el("span", "credit", project.credit));
        }
        head.appendChild(meta);
        article.appendChild(head);

        if (project.text) {
          var body = el("div", "project-text");
          project.text.forEach(function (p) { body.appendChild(el("p", null, p)); });
          article.appendChild(body);
        }

        if (project.keywords) {
          var kw = el("ul", "keywords");
          project.keywords.forEach(function (k) { kw.appendChild(el("li", null, k)); });
          article.appendChild(kw);
        }

        project.media.forEach(function (item, i) {
          article.appendChild(buildPlate(item, i));
        });

        stream.appendChild(article);
      });
    });

    var end = el("p", "stream-end");
    var mail = el("a", null, SITE.email);
    mail.href = "mailto:" + SITE.email;
    end.appendChild(document.createTextNode("End of index — "));
    end.appendChild(mail);
    stream.appendChild(end);
  }

  // ------------------------------------------------- play only what is seen

  function watchVideos() {
    var videos = Array.prototype.slice.call(stream.querySelectorAll("video"));
    if (!videos.length) return;

    function attach(v) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
    }

    function start(v) {
      v.dataset.want = "1";
      attach(v);
      if (!reduceMotion) v.play().catch(function () {});
    }

    function stop(v) {
      v.dataset.want = "0";
      if (!v.paused) v.pause();
      if (!v.muted) {
        v.muted = true;
        var btn = v.closest(".plate").querySelector(".plate-tools button");
        if (btn) { btn.textContent = "Sound"; btn.setAttribute("aria-pressed", "false"); }
      }
    }

    // a play() issued before the file has any data is dropped, so ask again
    // once there is something to show
    videos.forEach(function (v) {
      v.addEventListener("canplay", function () {
        if (v.dataset.want === "1" && v.paused && !reduceMotion) {
          v.play().catch(function () {});
        }
      });
    });

    // start fetching a little before the video reaches the viewport
    var loader = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        attach(entry.target);
        loader.unobserve(entry.target);
      });
    }, { rootMargin: "400px 0px" });

    // play while on screen, pause the moment it leaves
    var player = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio > 0.15) start(entry.target);
        else stop(entry.target);
      });
    }, { threshold: [0, 0.15, 0.6] });

    videos.forEach(function (v) {
      loader.observe(v);
      player.observe(v);
    });
  }

  // --------------------------------------------------------- index tracking

  function trackScroll() {
    var links = {};
    Array.prototype.forEach.call(toc.querySelectorAll(".toc-link"), function (a) {
      links[a.dataset.project] = a;
    });
    var articles = Array.prototype.slice.call(stream.querySelectorAll(".project"));
    var current = null;
    var queued = false;

    function update() {
      queued = false;
      var line = window.innerHeight * 0.3;
      var found = articles[0];
      for (var i = 0; i < articles.length; i++) {
        if (articles[i].getBoundingClientRect().top <= line) found = articles[i];
      }
      var id = found && found.dataset.project;
      if (id === current) return;
      if (current && links[current]) links[current].classList.remove("is-active");
      current = id;
      if (links[id]) {
        links[id].classList.add("is-active");
        keepInView(links[id]);
      }
    }

    // scroll the index itself when the active entry drifts out of it
    function keepInView(link) {
      var index = document.getElementById("index");
      if (index.scrollHeight <= index.clientHeight + 4) return;
      var box = link.getBoundingClientRect();
      var frame = index.getBoundingClientRect();
      if (box.top < frame.top + 8 || box.bottom > frame.bottom - 8) {
        index.scrollTop += box.top - frame.top - frame.height * 0.35;
      }
    }

    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener("resize", update, { passive: true });
    update();
  }

  // ----------------------------------------------------------- hover preview

  function hoverPreview() {
    if (coarse || reduceMotion) return;
    var peek = document.getElementById("peek");
    var img = peek.querySelector("img");
    var x = 0, y = 0, queued = false;

    function move() {
      queued = false;
      var w = peek.offsetWidth, h = peek.offsetHeight || 120;
      var left = Math.min(x + 22, window.innerWidth - w - 12);
      var top = Math.min(Math.max(y - h / 2, 12), window.innerHeight - h - 12);
      peek.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    }

    toc.addEventListener("mousemove", function (e) {
      x = e.clientX; y = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(move); }
    });

    Array.prototype.forEach.call(toc.querySelectorAll(".toc-link"), function (a) {
      a.addEventListener("mouseenter", function () {
        if (img.getAttribute("src") !== a.dataset.peek) img.src = a.dataset.peek;
        peek.classList.add("is-visible");
      });
      a.addEventListener("mouseleave", function () {
        peek.classList.remove("is-visible");
      });
    });

    toc.addEventListener("mouseleave", function () {
      peek.classList.remove("is-visible");
    });
  }

  // --------------------------------------------------------------- lightbox

  var lb = document.getElementById("lightbox");
  var lbStage = document.getElementById("lb-stage");
  var lbCaption = document.getElementById("lb-caption");
  var lbIndex = -1;
  var lastFocus = null;

  function renderLightbox() {
    var item = plates[lbIndex];
    var turned = !!(DIMS[item.slug] && DIMS[item.slug].rotate);
    var hint = "";
    lbStage.innerHTML = "";
    lbStage.classList.remove("is-zoomed");

    if (item.type === "video") {
      var v = document.createElement("video");
      v.src = item.src;
      v.loop = true;
      v.playsInline = true;
      v.autoplay = !reduceMotion;
      // native controls would come out sideways on a turned clip
      v.controls = !turned;

      if (turned) {
        var box = el("div", "lb-turn");
        box.style.aspectRatio = ratio(item.slug);
        applyRotation(v, item.slug);
        box.appendChild(v);
        lbStage.appendChild(box);
      } else {
        v.style.aspectRatio = ratio(item.slug);
        lbStage.appendChild(v);
      }
    } else {
      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      lbStage.appendChild(img);

      // boards carry text worth reading at full size
      var d = DIMS[item.slug];
      if (d && d.w > lbStage.clientWidth * 1.4) {
        hint = "  ·  click to zoom";
        img.classList.add("can-zoom");
        img.addEventListener("click", function (e) {
          e.stopPropagation();
          lbStage.classList.toggle("is-zoomed");
        });
      }
    }

    lbCaption.textContent = pad(lbIndex + 1) + " / " + pad(plates.length) + "  "
      + item.caption + hint;
  }

  function openLightbox(i) {
    lbIndex = i;
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    renderLightbox();
    document.getElementById("lb-close").focus();
  }

  function closeLightbox() {
    lb.hidden = true;
    lbStage.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function stepLightbox(delta) {
    lbIndex = (lbIndex + delta + plates.length) % plates.length;
    renderLightbox();
  }

  function wireLightbox() {
    document.getElementById("lb-close").addEventListener("click", closeLightbox);
    document.getElementById("lb-prev").addEventListener("click", function () { stepLightbox(-1); });
    document.getElementById("lb-next").addEventListener("click", function () { stepLightbox(1); });

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target === lbStage) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
    });
  }

  // ------------------------------------------------------------------ theme

  function setTheme(mode) {
    if (mode === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    try { localStorage.setItem("ym-theme", mode); } catch (err) { /* private mode */ }
    if (window.__themeButton) {
      window.__themeButton.textContent = mode === "dark" ? "Light" : "Dark";
    }
  }

  function initTheme() {
    var saved;
    try { saved = localStorage.getItem("ym-theme"); } catch (err) { saved = null; }
    setTheme(saved === "dark" ? "dark" : "light");
  }

  // ------------------------------------------------------------------- boot

  buildIndex();
  buildInfo();
  buildStream();
  initTheme();
  watchVideos();
  trackScroll();
  hoverPreview();
  wireLightbox();

  // the stream is built after the browser has already given up on the hash,
  // so a link straight to a project has to be resolved by hand
  if (location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
