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


/* Homepage: first-visit gateway, pointer atmosphere and scroll-linked composition. */
(() => {
  const gateway = document.querySelector("[data-intro-gateway]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (gateway) {
    const closeGateway = (skipped = false) => {
      if (!gateway.isConnected) return;
      if (skipped) gateway.classList.add("is-skipped");
      gateway.classList.add("is-leaving");
      document.body.classList.remove("has-intro");
      document.body.classList.add("intro-complete");
      window.setTimeout(() => gateway.remove(), skipped ? 120 : 1150);
    };
    if (reducedMotion) {
      gateway.remove();
    } else {
      document.body.classList.add("has-intro");
      const skip = gateway.querySelector("[data-intro-skip]");
      skip?.addEventListener("click", () => closeGateway(true));
      window.setTimeout(() => closeGateway(false), 5700);
    }
  }

  const hero = document.querySelector(".home-world");
  if (!hero || reducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let pointerFrame = null;
  hero.addEventListener("pointermove", (event) => {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      hero.style.setProperty("--pointer-x", (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + "%");
      hero.style.setProperty("--pointer-y", (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + "%");
      hero.style.setProperty("--material-shift-x", (x * -0.035).toFixed(1) + "px");
      hero.style.setProperty("--material-shift-y", (y * -0.035).toFixed(1) + "px");
      hero.querySelectorAll(".hero-light-orbit").forEach((item, index) => {
        const depth = index ? -0.012 : 0.018;
        item.style.translate = (x * depth).toFixed(1) + "px " + (y * depth).toFixed(1) + "px";
      });
      hero.querySelectorAll(".home-world-orbit").forEach((item, index) => { const depth = index ? -0.018 : -0.028; item.style.translate = (x * depth).toFixed(1) + "px " + (y * depth).toFixed(1) + "px"; });
      const disc = hero.querySelector(".home-world-disc");
      if (disc) { disc.style.translate = (x * -0.025).toFixed(1) + "px " + (y * -0.025).toFixed(1) + "px"; disc.style.setProperty("--disc-rotation", (x * 0.025).toFixed(2) + "deg"); }
    });
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--pointer-x", "50%");
    hero.style.setProperty("--pointer-y", "42%");
    hero.style.setProperty("--material-shift-x", "0px");
    hero.style.setProperty("--material-shift-y", "0px");
    hero.querySelectorAll(".hero-light-orbit,.home-world-orbit,.home-world-disc").forEach((item) => { item.style.translate = ""; });
    const disc = hero.querySelector(".home-world-disc"); if (disc) disc.style.setProperty("--disc-rotation", "0deg");
  });

  let scrollFrame = null;
  const updateScrollDepth = () => {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, hero.offsetHeight)));
      hero.style.setProperty("--scroll-progress", progress.toFixed(3));
      hero.querySelectorAll(".home-world-orbit,.home-world-disc").forEach((item, index) => {
        item.style.translate = "0 " + (progress * (index ? 22 : -16)).toFixed(1) + "px";
      });
    });
  };
  window.addEventListener("scroll", updateScrollDepth, {passive:true});
  window.addEventListener("resize", updateScrollDepth);
  updateScrollDepth();

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty("--card-tilt-x", (y * -2.2).toFixed(2) + "deg");
      card.style.setProperty("--card-tilt-y", (x * 2.2).toFixed(2) + "deg");
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--card-tilt-x", "0deg");
      card.style.setProperty("--card-tilt-y", "0deg");
    });
  });
})();


/* Accueil uniquement : apparition progressive, lumière au pointeur et profondeur au scroll. */
(() => {
  const home = document.querySelector("main");
  if (!home || !document.querySelector(".home-world")) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = [...home.querySelectorAll(".intro .section-kicker,.intro .skill-strip,.projects .projects-heading p,.projects .coming-note,.contact .contact-bottom,.contact footer")];
  targets.forEach((element) => element.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const homeRevealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, {threshold:0.14});
    targets.forEach((element) => homeRevealObserver.observe(element));
  } else {
    targets.forEach((element) => element.classList.add("is-visible"));
  }
  const skillStrip = home.querySelector(".skill-strip");
  const contact = home.querySelector(".contact");
  const sections = [...home.querySelectorAll(".intro,.projects,.contact")];
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-active", entry.isIntersecting);
      });
    }, {threshold:0.16});
    if (contact) sectionObserver.observe(contact);
    const stripObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, {threshold:0.5});
    if (skillStrip) stripObserver.observe(skillStrip);
  } else {
    targets.forEach((element) => element.classList.add("is-visible"));
    skillStrip?.classList.add("is-visible");
    contact?.classList.add("is-active");
  }
  if (reduced) return;
  let frame = null;
  const updateSections = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const travel = Math.max(1, rect.height + window.innerHeight);
        const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / travel));
        section.style.setProperty("--section-scroll", progress.toFixed(3));
      });
    });
  };
  window.addEventListener("scroll", updateSections, {passive:true});
  window.addEventListener("resize", updateSections);
  updateSections();
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    sections.forEach((section) => {
      let pointerFrame = null;
      section.addEventListener("pointermove", (event) => {
        if (pointerFrame) cancelAnimationFrame(pointerFrame);
        pointerFrame = requestAnimationFrame(() => {
          const rect = section.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          section.style.setProperty("--section-pointer-x", x.toFixed(1) + "%");
          section.style.setProperty("--section-pointer-y", y.toFixed(1) + "%");
        });
      });
      section.addEventListener("pointerleave", () => {
        section.style.setProperty("--section-pointer-x", "50%");
        section.style.setProperty("--section-pointer-y", "45%");
      });
    });
  }
})();


// Homepage — filtres de compétences appliqués à la galerie existante.
(() => {
  const filters = [...document.querySelectorAll("[data-skill-filter]")];
  const cards = [...document.querySelectorAll(".project-card[data-skills]")];
  const status = document.querySelector("[data-project-filter-status]");
  const reset = document.querySelector("[data-project-filter-reset]");
  if (!filters.length || !cards.length) return;
  const labels = {
    gestion: "GESTION DE PROJET",
    evenementiel: "ÉVÉNEMENTIEL",
    communication: "COMMUNICATION",
    visuel: "CRÉATION VISUELLE"
  };
  let activeFilter = null;
  const render = () => {
    let visible = 0;
    cards.forEach((card) => {
      const skills = (card.dataset.skills || "").split(/\s+/).filter(Boolean);
      const matches = !activeFilter || skills.includes(activeFilter);
      card.hidden = !matches;
      card.classList.toggle("is-filtered-match", Boolean(activeFilter && matches));
      if (matches) visible++;
    });
    filters.forEach((button) => {
      const selected = button.dataset.skillFilter === activeFilter;
      button.setAttribute("aria-pressed", String(selected));
    });
    if (status) status.textContent = activeFilter
      ? labels[activeFilter] + " · " + visible + (visible > 1 ? " PROJETS" : " PROJET")
      : "TOUS LES PROJETS · " + visible;
    if (reset) reset.hidden = !activeFilter;
  };
  filters.forEach((button) => button.addEventListener("click", () => {
    activeFilter = activeFilter === button.dataset.skillFilter ? null : button.dataset.skillFilter;
    render();
    if (activeFilter) {
      document.querySelector("#projets")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    }
  }));
  reset?.addEventListener("click", () => {
    activeFilter = null;
    render();
  });
  render();
})();


/* Homepage — glass lens, tactile glass objects, letter response and scroll continuity. */
(() => {
  const home = document.querySelector(".home-world");
  if (!home) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lens = document.querySelector(".cursor-lens");
  if (finePointer && !reduced && lens) {
    document.body.classList.add("home-cursor-active");
    let lensFrame = null;
    document.addEventListener("pointermove", (event) => {
      if (lensFrame) cancelAnimationFrame(lensFrame);
      lensFrame = requestAnimationFrame(() => {
        lens.style.setProperty("--lens-x", event.clientX + "px");
        lens.style.setProperty("--lens-y", event.clientY + "px");
      });
    }, {passive:true});
    document.addEventListener("pointerover", (event) => {
      lens.classList.toggle("is-over-control", Boolean(event.target.closest("a,button,[role=button]")));
    });
    document.addEventListener("pointerleave", () => { lens.style.opacity = "0"; });
    document.addEventListener("pointerenter", () => { lens.style.opacity = ""; });
  }

  // Break the existing name into individually responsive glyphs without changing its text.
  const title = home.querySelector(".hero-title");
  if (title && !title.dataset.glyphsReady) {
    const wrapText = (node) => {
      const text = node.textContent || "";
      const wrapper = document.createElement("span");
      wrapper.className = "hero-line-glyphs";
      [...text].forEach((character) => {
        const letter = document.createElement("span");
        letter.className = "hero-letter";
        letter.textContent = character;
        letter.setAttribute("aria-hidden","true");
        wrapper.appendChild(letter);
      });
      node.replaceWith(wrapper);
    };
    title.setAttribute("aria-label","MARIE CABOCHE");
    const firstLine = [...title.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (firstLine) wrapText(firstLine);
    const secondLine = title.querySelector(":scope > span");
    const secondText = secondLine?.firstChild;
    if (secondText && secondText.nodeType === Node.TEXT_NODE) wrapText(secondText);
    title.dataset.glyphsReady = "true";
  }

  if (finePointer && !reduced && title) {
    title.addEventListener("pointermove", (event) => {
      const letters = [...title.querySelectorAll(".hero-letter")];
      letters.forEach((letter) => {
        const rect = letter.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width/2);
        const dy = event.clientY - (rect.top + rect.height/2);
        const distance = Math.hypot(dx,dy);
        const influence = Math.max(0,1-distance/190);
        letter.style.setProperty("--letter-x",(-dx*influence*.075).toFixed(1)+"px");
        letter.style.setProperty("--letter-y",(-dy*influence*.09).toFixed(1)+"px");
        letter.style.setProperty("--letter-r",(dx*influence*.018).toFixed(2)+"deg");
        letter.classList.toggle("is-near",influence>.12);
      });
    });
    title.addEventListener("pointerleave", () => {
      title.querySelectorAll(".hero-letter").forEach((letter) => {
        letter.style.setProperty("--letter-x","0px");
        letter.style.setProperty("--letter-y","0px");
        letter.style.setProperty("--letter-r","0deg");
        letter.classList.remove("is-near");
      });
    });
  }

  const objects = [...home.querySelectorAll("[data-glass-object]")];
  objects.forEach((object,index) => {
    object.addEventListener("click", () => {
      if (object.dataset.wasDragged === "true") { object.dataset.wasDragged = "false"; return; }
      object.classList.toggle("is-morphed");
      object.classList.toggle("is-manipulated");
      home.style.setProperty("--glass-shift",String((index+1)*18)+"deg");
    });
    if (!finePointer || reduced) return;
    let dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;
    object.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      dragging = true;
      object.setPointerCapture(event.pointerId);
      startX = event.clientX; startY = event.clientY;
      baseX = Number(object.dataset.dragX || 0); baseY = Number(object.dataset.dragY || 0);
      object.classList.add("is-dragging");
      object.dataset.wasDragged = "false";
    });
    object.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const dx = event.clientX-startX, dy = event.clientY-startY;
      if (Math.abs(dx)+Math.abs(dy)>5) object.dataset.wasDragged = "true";
      const x = Math.max(-150,Math.min(150,baseX+dx));
      const y = Math.max(-110,Math.min(110,baseY+dy));
      object.dataset.dragX = String(x); object.dataset.dragY = String(y);
      object.style.translate = x+"px "+y+"px";
    });
    const stopDrag = () => { dragging=false; object.classList.remove("is-dragging"); };
    object.addEventListener("pointerup",stopDrag);
    object.addEventListener("pointercancel",stopDrag);
    object.addEventListener("lostpointercapture",stopDrag);
  });

  // The same light follows the pointer through each section; its glass volume evolves with scroll.
  const sections = [...document.querySelectorAll("main > .intro,main > .projects,main > .contact")];
  let frame = null;
  const updateWorld = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const total = Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      const progress = Math.max(0,Math.min(1,window.scrollY/total));
      document.documentElement.style.setProperty("--portfolio-progress",progress.toFixed(3));
      sections.forEach((section,index) => {
        const rect = section.getBoundingClientRect();
        const local = Math.max(0,Math.min(1,(window.innerHeight-rect.top)/(rect.height+window.innerHeight)));
        section.style.setProperty("--section-scroll",local.toFixed(3));
        section.style.setProperty("--section-phase",(progress*360+index*85).toFixed(1)+"deg");
      });
    });
  };
  window.addEventListener("scroll",updateWorld,{passive:true});
  window.addEventListener("resize",updateWorld);
  updateWorld();
})();


/* Homepage — activate each glass threshold as the visitor enters a new world. */
(() => {
  const thresholds = [...document.querySelectorAll("[data-world-transition]")];
  if (!thresholds.length) return;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-active", entry.isIntersecting);
      });
    }, {threshold:0.18,rootMargin:"-8% 0px -8% 0px"});
    thresholds.forEach((threshold) => observer.observe(threshold));
  } else {
    thresholds.forEach((threshold) => threshold.classList.add("is-active"));
  }
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    thresholds.forEach((threshold) => {
      let frame = null;
      threshold.addEventListener("pointermove", (event) => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = threshold.getBoundingClientRect();
          threshold.style.setProperty("--threshold-x", ((event.clientX - rect.left) / rect.width * 100).toFixed(1) + "%");
          threshold.style.setProperty("--threshold-y", ((event.clientY - rect.top) / rect.height * 100).toFixed(1) + "%");
        });
      });
      threshold.addEventListener("pointerleave", () => {
        threshold.style.setProperty("--threshold-x","50%");
        threshold.style.setProperty("--threshold-y","50%");
      });
    });
  }
})();


/* HERO — real-time liquid sculpture. Pointer pressure, drag wake, and living refraction. */
(() => {
  const hero = document.querySelector(".home-world");
  const canvas = hero?.querySelector(".hero-fluid-canvas");
  if (!hero || !canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  let w=0,h=0,dpr=1,raf=0,last=0,phase=0,press=0;
  const pointer={x:.5,y:.43,tx:.5,ty:.43,down:false,dx:0,dy:0};
  const wakes=[];
  const resize=()=>{
    const r=hero.getBoundingClientRect(); w=r.width; h=r.height;
    dpr=Math.min(window.devicePixelRatio||1,1.8);
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    canvas.style.width=w+"px"; canvas.style.height=h+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  const blob=(cx,cy,rx,ry,t,kind,alpha=1)=>{
    const points=100, path=new Path2D();
    for(let i=0;i<=points;i++){
      const a=i/points*Math.PI*2;
      const wave=Math.sin(a*3+t*1.1+kind)*.075+Math.cos(a*5-t*.7+kind)*.045+Math.sin(a*2-t*.5)*.035;
      const dx=(rx*(1+wave))*Math.cos(a),dy=(ry*(1+wave))*Math.sin(a);
      const px=cx+dx,py=cy+dy;
      if(i===0)path.moveTo(px,py);else path.lineTo(px,py);
    }
    path.closePath();
    ctx.save();ctx.globalAlpha=alpha;
    ctx.shadowColor=kind%2?"#4d63ff":"#ff3e91";ctx.shadowBlur=42;
    const g=ctx.createLinearGradient(cx-rx*.8,cy-ry,cx+rx*.85,cy+ry);
    if(kind%3===0){g.addColorStop(0,"#ffb3d0");g.addColorStop(.24,"#ff4e9a");g.addColorStop(.52,"#a84bff");g.addColorStop(.76,"#4f63ff");g.addColorStop(1,"#d7ff36")}
    else if(kind%3===1){g.addColorStop(0,"#f7ffb0");g.addColorStop(.25,"#b8ff6a");g.addColorStop(.52,"#58d8ff");g.addColorStop(.78,"#5264ff");g.addColorStop(1,"#ff78b6")}
    else{g.addColorStop(0,"#fff4fa");g.addColorStop(.2,"#ff80bd");g.addColorStop(.48,"#7c6bff");g.addColorStop(.72,"#54dfff");g.addColorStop(1,"#d7ff36")}
    ctx.fillStyle=g;ctx.fill(path);
    ctx.shadowBlur=0;
    ctx.lineWidth=1.5;ctx.strokeStyle="rgba(255,255,255,.72)";ctx.stroke(path);
    // Inner caustic: a curved, offset reflection gives the mass a thick glass edge.
    ctx.save();ctx.clip(path);
    const shine=ctx.createRadialGradient(cx-rx*.34,cy-ry*.55,2,cx-rx*.15,cy-ry*.2,rx*.9);
    shine.addColorStop(0,"rgba(255,255,255,.78)");shine.addColorStop(.18,"rgba(255,255,255,.22)");shine.addColorStop(.58,"rgba(255,255,255,0)");shine.addColorStop(1,"rgba(10,20,90,.18)");
    ctx.fillStyle=shine;ctx.fillRect(cx-rx*1.5,cy-ry*1.5,rx*3,ry*3);
    ctx.beginPath();ctx.ellipse(cx-rx*.18,cy-ry*.52,rx*.48,ry*.12,-.38,Math.PI*1.08,Math.PI*1.86);
    ctx.strokeStyle="rgba(255,255,255,.78)";ctx.lineWidth=Math.max(2,rx*.018);ctx.stroke();
    ctx.beginPath();ctx.ellipse(cx+rx*.28,cy+ry*.35,rx*.4,ry*.09,-.42,Math.PI*1.05,Math.PI*1.82);
    ctx.strokeStyle="rgba(215,255,54,.55)";ctx.lineWidth=Math.max(1.5,rx*.012);ctx.stroke();
    ctx.restore();ctx.restore();
  };
  const ribbon=(cx,cy,rx,ry,t,tilt,alpha)=>{
    ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt);ctx.globalAlpha=alpha;
    for(let j=0;j<4;j++){
      ctx.beginPath();
      for(let i=0;i<=100;i++){
        const p=i/100,a=p*Math.PI*2;
        const x=Math.cos(a)*(rx*(.58+j*.12))+Math.sin(a*3+t+j)*rx*.045;
        const y=Math.sin(a)*(ry*(.6+j*.11))+Math.cos(a*2-t*.8+j)*ry*.05;
        if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.strokeStyle=["rgba(255,255,255,.8)","rgba(255,255,255,.42)","rgba(77,99,255,.62)","rgba(215,255,54,.62)"][j];
      ctx.lineWidth=j===0?2.5:1.2;ctx.stroke();
    }
    ctx.restore();
  };
  const draw=(now)=>{
    raf=0;const dt=Math.min(.04,(now-last)/1000||.016);last=now;
    if(!reduced)phase+=dt;
    pointer.x+=(pointer.tx-pointer.x)*.075;pointer.y+=(pointer.ty-pointer.y)*.075;
    press+=( (pointer.down?1:0)-press)*.12;
    ctx.clearRect(0,0,w,h);
    const mobile=w<700, s=Math.min(w/1440,1.25);
    const px=pointer.x*w,py=pointer.y*h;
    // Large connected sculpture crossing the name plane, with foreground and rear volumes.
    const cx=w*(mobile?.54:.56)+(pointer.x-.5)*w*.12;
    const cy=h*(mobile?.48:.45)+(pointer.y-.45)*h*.07;
    const pulse=Math.sin(phase*.8)*.025;
    // Rear translucent volume.
    blob(cx+w*.12,cy-h*.12,Math.min(w*.24,330)*(.98+pulse),Math.min(h*.29,245),phase,1,.62);
    // Main folded mass: asymmetrical, broad enough to become the scene, not a small ornament.
    blob(cx,cy,Math.min(w*.31,430)*(1+pulse),Math.min(h*.34,285),phase*.82,0,.94);
    // A second liquid lobe gives the sculpture a continuous, folded silhouette.
    blob(cx-w*.17,cy+h*.12,Math.min(w*.19,270),Math.min(h*.24,205)*(1-pulse),phase*.9,2,.82);
    ribbon(cx,cy,Math.min(w*.34,470),Math.min(h*.38,320),phase*.72,-.16,.85);
    // Thin light filaments connect the volumes and respond to the pointer.
    for(let k=0;k<3;k++){
      const offset=(k-1)*h*.105;
      ctx.beginPath();
      for(let i=0;i<=90;i++){
        const p=i/90,x=w*(.12+p*.78);
        const y=cy+offset+Math.sin(p*5.2+phase*1.1+k)*h*.045+Math.sin(p*10-phase*.7)*h*.012;
        if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.strokeStyle=["rgba(255,255,255,.72)","rgba(77,99,255,.55)","rgba(255,94,138,.58)"][k];
      ctx.lineWidth=k===0?2:1.2;ctx.stroke();
    }
    // Local pressure field: a glassy lens and ripples under the pointer.
    if(fine){
      const radius=120+press*95;
      const lens=ctx.createRadialGradient(px,py,2,px,py,radius);
      lens.addColorStop(0,"rgba(255,255,255,.42)");lens.addColorStop(.22,"rgba(255,255,255,.16)");lens.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle=lens;ctx.beginPath();ctx.arc(px,py,radius,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(px,py,radius*.7,radius*.23,phase*.18,0,Math.PI*2);
      ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=1.2;ctx.stroke();
    }
    // Wake trails from clicks/touches dissipate into the sculpture.
    for(let i=wakes.length-1;i>=0;i--){
      const q=wakes[i];q.life-=dt*0.55;q.r+=dt*95;
      if(q.life<=0){wakes.splice(i,1);continue;}
      ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);
      ctx.strokeStyle="rgba(255,255,255,"+(q.life*.62)+")";ctx.lineWidth=1.5;ctx.stroke();
      ctx.beginPath();ctx.arc(q.x,q.y,q.r*.72,0,Math.PI*2);
      ctx.strokeStyle="rgba(77,99,255,"+(q.life*.35)+")";ctx.lineWidth=2;ctx.stroke();
    }
    if(!reduced)raf=requestAnimationFrame(draw);
  };
  resize();draw(0);
  const ro=new ResizeObserver(resize);ro.observe(hero);
  if(fine){
    hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();pointer.tx=(e.clientX-r.left)/r.width;pointer.ty=(e.clientY-r.top)/r.height;});
    hero.addEventListener("pointerdown",e=>{if(e.target.closest("a,button"))return;pointer.down=true;const r=hero.getBoundingClientRect();wakes.push({x:e.clientX-r.left,y:e.clientY-r.top,r:8,life:1});});
    window.addEventListener("pointerup",()=>{pointer.down=false;});
    hero.addEventListener("click",e=>{if(e.target.closest("a,button"))return;const r=hero.getBoundingClientRect();wakes.push({x:e.clientX-r.left,y:e.clientY-r.top,r:4,life:1});if(!raf&&!reduced)raf=requestAnimationFrame(draw);});
  }else{
    hero.addEventListener("touchmove",e=>{const t=e.touches[0],r=hero.getBoundingClientRect();pointer.tx=(t.clientX-r.left)/r.width;pointer.ty=(t.clientY-r.top)/r.height;},{passive:true});
  }
  if(reduced){ctx.clearRect(0,0,w,h);draw(0);}
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else if(!document.hidden&&!reduced&&!raf)raf=requestAnimationFrame(draw);});
})();
