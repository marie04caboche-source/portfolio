(() => {
  // The Assises page reveals its editorial elements as the visitor enters each chapter.
  document.querySelectorAll(".assises-entry-grid, .assises-data-line, .assises-role-intro, .assises-content h2, .assises-content h3, .assises-content p, .assises-content li, .assises-outro-mark, .assises-outro-kicker, .assises-outro h2, .assises-outro > p, .assises-outro-bottom").forEach((item) => item.classList.add("reveal"));
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add("is-visible"));
  }

  // Assises universe: subtle image depth on pointer devices, disabled on touch/reduced motion.
  const assisesHero = document.querySelector(".assises-hero");
  const assisesImage = document.querySelector(".assises-hero-image");
  if (assisesHero && assisesImage && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    assisesHero.addEventListener("pointermove", (event) => {
      const rect = assisesHero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      assisesImage.style.transform = "scale(1.07) translate(" + (x * -12) + "px," + (y * -9) + "px)";
    });
    assisesHero.addEventListener("pointerleave", () => {
      assisesImage.style.transform = "scale(1.035)";
    });
  }


  // Assises: the sun travels from sunrise to sunset, animating the atmosphere while fading behind copy.
  const energyPage = document.querySelector(".assises-world");
  if (energyPage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const panels = [...energyPage.querySelectorAll(".solar-panel i")];
    const headings = [...energyPage.querySelectorAll(".detail-body h2")];
    const sun = energyPage.querySelector(".energy-sun");
    let ticking = false;
    const updateEnergyScene = () => {
      const rect = energyPage.getBoundingClientRect();
      const scrollable = Math.max(1, energyPage.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const x = 10 + Math.sin(progress * Math.PI) * 80;
      const y = 3 + progress * 94;
      const daylight = Math.max(0, Math.sin(progress * Math.PI));
      const glow = .08 + daylight * .2;
      energyPage.style.setProperty("--sun-x", x.toFixed(2) + "%");
      energyPage.style.setProperty("--sun-y", y.toFixed(2) + "%");
      energyPage.style.setProperty("--daylight", daylight.toFixed(2));
      energyPage.style.setProperty("--sun-glow", glow.toFixed(3));
      energyPage.style.setProperty("--ambient-glow", (.12 + daylight * .2).toFixed(3));
      energyPage.style.setProperty("--sun-opacity", (.72 + daylight * .22).toFixed(2));
      energyPage.style.setProperty("--sun-ring-opacity", (.28 + daylight * .55).toFixed(2));

      const sunScreenX = rect.left + energyPage.offsetWidth * x / 100;
      const sunScreenY = rect.top + energyPage.offsetHeight * y / 100;
      const readingZones = [...energyPage.querySelectorAll(".detail-top,.detail-hero h1,.detail-summary,.detail-info,.detail-body h2,.detail-body h3,.detail-body p,.detail-body li")];
      const overlapsCopy = readingZones.some((node) => {
        const box = node.getBoundingClientRect();
        return box.width && box.height && sunScreenX > box.left - 42 && sunScreenX < box.right + 42 && sunScreenY > box.top - 38 && sunScreenY < box.bottom + 38;
      });
      if (sun) sun.classList.toggle("is-behind-copy", overlapsCopy);

      const panelProgress = Math.max(0, Math.min(1, (progress - .42) / .4));
      const litCount = Math.round(panelProgress * panels.length);
      panels.forEach((panel,index) => panel.classList.toggle("is-lit", index < litCount));
      headings.forEach((heading,index) => heading.classList.toggle("is-lit", daylight > .12 && progress > Math.min(.95, .18 + index * .19)));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { window.requestAnimationFrame(updateEnergyScene); ticking = true; }
    };
    window.addEventListener("scroll", onScroll, {passive:true});
    window.addEventListener("resize", onScroll);
    updateEnergyScene();
  }

  // Explorations créatives: accessible coverflow gallery with keyboard, arrows and pointer depth.
  const creativeCarousel = document.querySelector("[data-creative-carousel]");
  if (creativeCarousel) {
    const slides = [...creativeCarousel.querySelectorAll(".creative-slide")];
    const counter = creativeCarousel.querySelector(".creative-counter b");
    const progress = creativeCarousel.querySelector(".creative-progress i");
    const prev = creativeCarousel.querySelector(".creative-arrow-prev");
    const next = creativeCarousel.querySelector(".creative-arrow-next");
    let active = 0;
    const gallery = creativeCarousel.closest(".creative-gallery");
    const atmosphere = gallery?.querySelector(".creative-atmosphere");
    const renderGallery = () => {
      slides.forEach((slide, index) => {
        slide.classList.remove("is-active", "is-before", "is-after");
        slide.removeAttribute("aria-current");
        if (index === active) { slide.classList.add("is-active"); slide.setAttribute("aria-current", "true"); }
        else if (index === (active - 1 + slides.length) % slides.length) slide.classList.add("is-before");
        else if (index === (active + 1) % slides.length) slide.classList.add("is-after");
      });
      if (counter) counter.textContent = String(active + 1).padStart(2, "0");
      if (progress) progress.style.width = ((active + 1) / slides.length * 100) + "%";
      if (gallery) gallery.dataset.active = String(active % 3);
      if (atmosphere) atmosphere.querySelectorAll(".atmo-shape").forEach((shape,index) => {
        shape.style.filter = "hue-rotate(" + (active * 42 + index * 7) + "deg)";
      });
    };
    const move = (direction) => { active = (active + direction + slides.length) % slides.length; renderGallery(); };
    prev?.addEventListener("click", () => move(-1));
    next?.addEventListener("click", () => move(1));
    creativeCarousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
    });
    const stage = creativeCarousel.querySelector(".creative-stage");
    if (stage && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.addEventListener("pointermove", (event) => {
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        const art = stage.querySelector(".creative-slide.is-active .creative-art");
        if (art) art.style.transform = "perspective(1000px) rotateY(" + (x * 3) + "deg) rotateX(" + (y * -3) + "deg)";
      });
      stage.addEventListener("pointerleave", () => {
        const art = stage.querySelector(".creative-slide.is-active .creative-art");
        if (art) art.style.transform = "";
      });
    }
    if (gallery && atmosphere && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let pointerFrame = null;
      gallery.addEventListener("pointermove", (event) => {
        if (pointerFrame) cancelAnimationFrame(pointerFrame);
        pointerFrame = requestAnimationFrame(() => {
          const rect = gallery.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          atmosphere.querySelectorAll(".atmo-shape").forEach((shape,index) => {
            const depth = (index + 1) * 5;
            shape.style.marginLeft = (x * depth) + "px";
            shape.style.marginTop = (y * depth) + "px";
          });
        });
      });
      gallery.addEventListener("pointerleave", () => {
        atmosphere.querySelectorAll(".atmo-shape").forEach(shape => {
          shape.style.marginLeft = "";
          shape.style.marginTop = "";
        });
      });
    }
    renderGallery();
  }


  // TIAM: pointer-driven ball depth and scroll-reactive speed lines.
  const tiamPage = document.querySelector(".tiam-world");
  if (tiamPage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let tiamFrame = null;
    const updateTiamScroll = () => {
      const rect = tiamPage.getBoundingClientRect();
      const distance = Math.max(1, tiamPage.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / distance));
      tiamPage.style.setProperty("--tiam-scroll", progress.toFixed(3));
    };
    window.addEventListener("scroll", updateTiamScroll, {passive:true});
    window.addEventListener("resize", updateTiamScroll);
    updateTiamScroll();
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const art = tiamPage.querySelector(".tiam-hero-art");
      const rings = art?.querySelector(".tiam-speed-rings");
      art?.addEventListener("pointermove", (event) => {
        if (tiamFrame) cancelAnimationFrame(tiamFrame);
        tiamFrame = requestAnimationFrame(() => {
          const rect = art.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          if (rings) rings.style.translate = (x * 14).toFixed(1) + "px " + (y * 14).toFixed(1) + "px";
        });
      });
      art?.addEventListener("pointerleave", () => {
        if (rings) rings.style.translate = "";
      });
    }
  }

  // TIAM: reveal a country-specific team-photo area, ready for the real images.
  const countryGallery = document.querySelector("[data-tiam-country-gallery]");
  if (countryGallery) {
    const countryButtons = [...document.querySelectorAll(".tiam-country-list [data-country]")];
    const countryName = countryGallery.querySelector("[data-tiam-country-name]");
    const closeCountry = countryGallery.querySelector("[data-tiam-country-close]");
    const closeCountryGallery = () => {
      countryGallery.hidden = true;
      countryButtons.forEach((button) => {
        button.classList.remove("is-selected");
        button.setAttribute("aria-expanded", "false");
      });
    };
    countryButtons.forEach((button) => button.addEventListener("click", () => {
      const wasSelected = button.classList.contains("is-selected");
      closeCountryGallery();
      if (wasSelected) return;
      button.classList.add("is-selected");
      button.setAttribute("aria-expanded", "true");
      if (countryName) countryName.textContent = button.dataset.country;
      countryGallery.hidden = false;
    }));
    closeCountry?.addEventListener("click", closeCountryGallery);
  }


  // Média Orléans: la lumière et les compositions réagissent au mouvement et au scroll.
  const mediaPage = document.querySelector(".media-orleans-world");
  if (mediaPage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const mediaHero = mediaPage.querySelector(".media-hero");
    const mediaArt = mediaPage.querySelector(".media-hero-art");
    let mediaFrame = null;
    const updateMediaProgress = () => {
      const rect = mediaPage.getBoundingClientRect();
      const distance = Math.max(1, mediaPage.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / distance));
      mediaPage.style.setProperty("--media-progress", progress.toFixed(3));
    };
    window.addEventListener("scroll", updateMediaProgress, {passive:true});
    window.addEventListener("resize", updateMediaProgress);
    updateMediaProgress();
    if (mediaHero && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      mediaHero.addEventListener("pointermove", (event) => {
        if (mediaFrame) cancelAnimationFrame(mediaFrame);
        mediaFrame = requestAnimationFrame(() => {
          const rect = mediaHero.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          mediaPage.style.setProperty("--media-pointer-x", x.toFixed(1) + "%");
          mediaPage.style.setProperty("--media-pointer-y", y.toFixed(1) + "%");
          if (mediaArt) {
            const tiltX = (event.clientX - rect.left) / rect.width - .5;
            const tiltY = (event.clientY - rect.top) / rect.height - .5;
            mediaArt.style.setProperty("--media-tilt-x", (tiltX * 5).toFixed(2) + "deg");
            mediaArt.style.setProperty("--media-tilt-y", (tiltY * -5).toFixed(2) + "deg");
          }
        });
      });
      mediaHero.addEventListener("pointerleave", () => {
        mediaPage.style.setProperty("--media-pointer-x", "50%");
        mediaPage.style.setProperty("--media-pointer-y", "45%");
        if (mediaArt) {
          mediaArt.style.setProperty("--media-tilt-x", "0deg");
          mediaArt.style.setProperty("--media-tilt-y", "0deg");
        }
      });
    }
  }

})();


  // Shared project signature: the MC monogram and motif react to page progress.
  document.querySelectorAll(".project-signature-band").forEach((band) => {
    const page = band.closest(".creative-gallery, .tiam-world, .crous-life");
    if (!page) return;
    let frame = null;
    const updateSignature = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = page.getBoundingClientRect();
        const range = Math.max(1, page.offsetHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -rect.top / range));
        band.style.setProperty("--signature-progress", progress.toFixed(3));
        band.style.setProperty("--signature-hue", Math.round(progress * 150) + "deg");
        if (band.classList.contains("signature-tiam")) {
          const mark = band.querySelector(".signature-court-mark");
          if (mark) mark.style.transform = "translate(-50%,-50%) rotate(" + (progress * 24 - 12) + "deg) scale(" + (1 + progress * .12) + ")";
        }
      });
    };
    window.addEventListener("scroll", updateSignature, { passive: true });
    window.addEventListener("resize", updateSignature);
    updateSignature();
  });



/* Homepage — one interaction system for the hero, transitions and project filters. */
(() => {
  const hero = document.querySelector(".home-world");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (hero) {
    const art = hero.querySelector(".hero-art-back");
    const transformButton = hero.querySelector("[data-material-transform]");
    const orb = hero.querySelector("[data-material-drag]");

    if (finePointer && !reduced) {
      let frame = 0;
      hero.addEventListener("pointermove", (event) => {
        if (event.target === orb || orb?.contains(event.target)) return;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          hero.style.setProperty("--hero-x", (x * -18).toFixed(1) + "px");
          hero.style.setProperty("--hero-y", (y * -13).toFixed(1) + "px");
          hero.style.setProperty("--hero-tilt", (x * 1.4).toFixed(2) + "deg");
        });
      });
      hero.addEventListener("pointerleave", () => {
        hero.style.setProperty("--hero-x","0px");
        hero.style.setProperty("--hero-y","0px");
        hero.style.setProperty("--hero-tilt","0deg");
      });
    }

    transformButton?.addEventListener("click", () => {
      const active = hero.classList.toggle("is-transformed");
      transformButton.setAttribute("aria-pressed", String(active));
      transformButton.innerHTML = active ? "REVENIR À LA FORME INITIALE <span>↗</span>" : "FAIRE ÉVOLUER LA MATIÈRE <span>↗</span>";
    });

    if (orb) {
      let drag = null;
      orb.addEventListener("pointerdown", (event) => {
        const heroRect = hero.getBoundingClientRect();
        const orbRect = orb.getBoundingClientRect();
        drag = {x:event.clientX-orbRect.left,y:event.clientY-orbRect.top,heroRect};
        orb.setPointerCapture(event.pointerId);
        orb.style.left = (orbRect.left-heroRect.left) + "px";
        orb.style.top = (orbRect.top-heroRect.top) + "px";
        orb.style.right = "auto";
      });
      orb.addEventListener("pointermove", (event) => {
        if (!drag) return;
        const x = Math.max(8,Math.min(drag.heroRect.width-orb.offsetWidth-8,event.clientX-drag.heroRect.left-drag.x));
        const y = Math.max(80,Math.min(drag.heroRect.height-orb.offsetHeight-90,event.clientY-drag.heroRect.top-drag.y));
        orb.style.left = x + "px";
        orb.style.top = y + "px";
      });
      const stopDrag = () => { drag = null; };
      orb.addEventListener("pointerup",stopDrag);
      orb.addEventListener("pointercancel",stopDrag);
    }
  }

  const revealTargets = document.querySelectorAll(".intro .section-kicker,.intro .skill-strip,.projects .projects-heading p,.projects .coming-note,.contact .contact-bottom,.contact footer");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-visible",entry.isIntersecting));
    },{threshold:.14});
    revealTargets.forEach((element) => { element.classList.add("reveal"); revealObserver.observe(element); });
  } else revealTargets.forEach((element) => element.classList.add("is-visible"));

  const filters = [...document.querySelectorAll("[data-skill-filter]")];
  const cards = [...document.querySelectorAll(".project-card[data-skills]")];
  const status = document.querySelector("[data-project-filter-status]");
  const reset = document.querySelector("[data-project-filter-reset]");
  const labels = {gestion:"GESTION DE PROJET",evenementiel:"ÉVÉNEMENTIEL",communication:"COMMUNICATION",visuel:"CRÉATION VISUELLE"};
  let activeFilter = null;
  const renderFilters = () => {
    let count = 0;
    cards.forEach((card) => {
      const matches = !activeFilter || (card.dataset.skills || "").split(/\s+/).includes(activeFilter);
      card.hidden = !matches;
      card.classList.toggle("is-filtered-match",Boolean(activeFilter && matches));
      if (matches) count++;
    });
    filters.forEach((button) => button.setAttribute("aria-pressed",String(button.dataset.skillFilter===activeFilter)));
    if (status) status.textContent = activeFilter ? labels[activeFilter]+" · "+count+(count===1?" PROJET":" PROJETS") : "TOUS LES PROJETS · "+count;
    if (reset) reset.hidden = !activeFilter;
  };
  filters.forEach((button) => button.addEventListener("click",() => {
    activeFilter = activeFilter===button.dataset.skillFilter ? null : button.dataset.skillFilter;
    renderFilters();
    if (activeFilter) document.querySelector("#projets")?.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
  }));
  reset?.addEventListener("click",() => {activeFilter=null;renderFilters();});
  renderFilters();

  const thresholds = [...document.querySelectorAll("[data-world-transition]")];
  if ("IntersectionObserver" in window && thresholds.length) {
    const thresholdObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-active",entry.isIntersecting));
    },{threshold:.18,rootMargin:"-8% 0px -8% 0px"});
    thresholds.forEach((element) => thresholdObserver.observe(element));
  }
})();
