if (window.self !== window.top) document.documentElement.classList.add("is-project-preview");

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
    const title = creativeCarousel.closest(".creative-gallery")?.querySelector(".creative-gallery-intro h1");
    if (title && title.dataset.lettersReady !== "true") {
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const fragment = document.createDocumentFragment();
        [...(node.nodeValue || "")].forEach(char => {
          if (char.trim() === "") fragment.append(document.createTextNode(char));
          else {
            const letter = document.createElement("span");
            letter.className = "hero-letter";
            letter.textContent = char;
            fragment.append(letter);
          }
        });
        node.parentNode.replaceChild(fragment, node);
      });
      title.dataset.lettersReady = "true";
    }
    const counter = creativeCarousel.querySelector(".creative-counter b");
    const progress = creativeCarousel.querySelector(".creative-progress i");
    const prev = creativeCarousel.querySelector(".creative-arrow-prev");
    const next = creativeCarousel.querySelector(".creative-arrow-next");
    let active = 0;
    const gallery = creativeCarousel.closest(".creative-gallery, .crous-project-gallery");
    const atmosphere = gallery?.querySelector(".creative-atmosphere");
    const context = gallery?.querySelector("[data-creative-context]");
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
      if (gallery) { gallery.dataset.active = String(active % 3); gallery.dataset.theme = slides[active].dataset.theme || "ink"; }
      if (context) context.textContent = slides[active].dataset.context || "";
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
    let wheelTotal = 0;
    let lastWheelStep = 0;
    creativeCarousel.addEventListener("wheel", (event) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 2) return;
      event.preventDefault();
      wheelTotal += delta;
      const now = Date.now();
      if (Math.abs(wheelTotal) >= 38 && now - lastWheelStep > 480) {
        move(wheelTotal > 0 ? 1 : -1);
        wheelTotal = 0;
        lastWheelStep = now;
      }
    }, { passive: false });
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

  // TIAM: country archive populated with the team's real photographs.
  const countryGallery = document.querySelector("[data-tiam-country-gallery]");
  if (countryGallery) {
    const tiamPage = document.querySelector(".tiam-world");
    const base = (tiamPage?.dataset.baseurl || "").replace(/\/$/, "");
    const countryButtons = [...document.querySelectorAll(".tiam-country-list [data-country]")];
    const countryName = countryGallery.querySelector("[data-tiam-country-name]");
    const photoGrid = countryGallery.querySelector("[data-team-photo-grid]");
    const closeCountry = countryGallery.querySelector("[data-tiam-country-close]");
    const teams = {
      "BÉNIN": [["Bénin.png","Bénin"]],
      "ESPAGNE": [["Horta-espagne.png","Horta — Espagne"]],
      "POLOGNE": [["Wroclaw-pologne.png","Wrocław — Pologne"]],
      "BELGIQUE": [["belgique.png","Belgique"]],
      "FRANCE": [
        ["Blois.png","Blois"],["Boulogne.png","Boulogne"],
        ["Chécy.png","Chécy"],["Denain.png","Denain"],
        ["Les sables d'olonne.png","Les Sables-d’Olonne"],
        ["Orléans.png","Orléans"],["Paris XIV.png","Paris XIV"],
        ["nanterre.png","Nanterre"]
      ]
    };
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
      const country = button.dataset.country;
      const photos = teams[country] || [];
      button.classList.add("is-selected");
      button.setAttribute("aria-expanded", "true");
      if (countryName) countryName.textContent = country;
      if (photoGrid) {
        photoGrid.classList.toggle("is-single", photos.length === 1);
        photoGrid.replaceChildren();
        photos.forEach(([file, label]) => {
          const figure = document.createElement("figure");
          figure.className = "tiam-team-photo";
          const img = document.createElement("img");
          img.src = base + "/projets-a-deposer/03-tiam/06-photos-equipes/" + encodeURIComponent(file.normalize("NFD")).replace(/%2F/g, "/").replace(/'/g, "%27");
          img.alt = "Photo de l’équipe " + label + " au TIAM";
          img.loading = "lazy";
          const caption = document.createElement("figcaption");
          caption.textContent = label;
          figure.append(img, caption);
          photoGrid.append(figure);
        });
      }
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

/* Accueil : reprendre le mouvement lettre par lettre du grand titre sur le mot CONCRET. */
(() => {
  document.querySelectorAll(".intro h2 em").forEach(word => {
    if (word.dataset.lettersReady === "true") return;
    const text = word.textContent || "";
    word.textContent = "";
    [...text].forEach(char => {
      if (char.trim() === "") word.append(document.createTextNode(char));
      else {
        const letter = document.createElement("span");
        letter.className = "hero-letter";
        letter.textContent = char;
        word.append(letter);
      }
    });
    word.dataset.lettersReady = "true";
  });
})();

/* À propos : tracé progressif des tatouages et survol des titres comme sur l'accueil. */
(() => {
  const page = document.querySelector(".about-page");
  if (!page) return;
  const sections = [...page.querySelectorAll(".about-intro, .about-method, .about-toolbox, .about-path")];
  const layers = sections.flatMap(section => [...section.querySelectorAll(".tattoo-color")]);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    layers.forEach(layer => layer.classList.add("is-drawing"));
  } else {
    let frame = null;
    const updateTattooProgress = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewport = window.innerHeight || document.documentElement.clientHeight;
        sections.forEach(section => {
          const rect = section.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, (viewport * 0.72 - rect.top) / (viewport * 0.72 + rect.height * 0.62)));
          section.style.setProperty("--tattoo-progress", progress.toFixed(4));
          section.classList.toggle("is-tattoo-active", progress > 0.02 && progress < 0.98);
          section.querySelectorAll(".tattoo-color").forEach(layer => layer.style.setProperty("--tattoo-clip", ((1 - progress) * 100).toFixed(2) + "%"));
        });
      });
    };
    window.addEventListener("scroll", updateTattooProgress, {passive:true});
    window.addEventListener("resize", updateTattooProgress);
    updateTattooProgress();
  }
  page.querySelectorAll("h1,h2,h3").forEach(heading => {
    if (heading.dataset.lettersReady === "true") return;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const value = node.nodeValue;
      if (!value || !value.trim()) return;
      const fragment = document.createDocumentFragment();
      [...value].forEach(char => {
        if (char.trim() === "") fragment.append(document.createTextNode(char));
        else {
          const letter = document.createElement("span");
          letter.className = "about-hover-letter";
          letter.textContent = char;
          fragment.append(letter);
        }
      });
      node.parentNode.replaceChild(fragment, node);
    });
    heading.dataset.lettersReady = "true";
  });
})();


/* CROUS — animation de survol lettre par lettre du titre principal. */
(() => {
  const title = document.querySelector(".crous-hero h1");
  if (!title || title.dataset.lettersReady === "true") return;
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    [...(node.nodeValue || "")].forEach(char => {
      if (char.trim() === "") fragment.append(document.createTextNode(char));
      else {
        const letter = document.createElement("span");
        letter.className = "crous-hover-letter";
        letter.textContent = char;
        fragment.append(letter);
      }
    });
    node.parentNode.replaceChild(fragment, node);
  });
  title.dataset.lettersReady = "true";
})();

/* Titres des pages projets : survol lettre par lettre, sans inclinaison latérale. */
(() => {
  const selectors = [
    ".crous-story h2", ".crous-section-heading h2", ".crous-visual-note h2",
    ".media-hover-title", ".media-footer strong",
    ".tiam-section-head h2", ".tiam-process-heading h2", ".tiam-event-heading h2", ".tiam-shirt-lab-head h2"
  ];
  document.querySelectorAll(selectors.join(",")).forEach(heading => {
    if (heading.dataset.projectLettersReady === "true") return;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const value = node.nodeValue || "";
      if (!value.trim()) return;
      const fragment = document.createDocumentFragment();
      [...value].forEach(char => {
        if (char.trim() === "") fragment.append(document.createTextNode(char));
        else {
          const letter = document.createElement("span");
          letter.className = "project-hover-letter";
          letter.textContent = char;
          fragment.append(letter);
        }
      });
      node.parentNode.replaceChild(fragment, node);
    });
    heading.dataset.projectLettersReady = "true";
  });
})();

/* Contact : reprendre le survol standard des titres, sans rotation. */
(() => {
  const heading = document.querySelector(".contact h2");
  if (!heading || heading.dataset.contactLettersReady === "true") return;
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const value = node.nodeValue || "";
    if (!value.trim()) return;
    const fragment = document.createDocumentFragment();
    [...value].forEach(char => {
      if (char.trim() === "") fragment.append(document.createTextNode(char));
      else {
        const letter = document.createElement("span");
        letter.className = "contact-hover-letter";
        letter.textContent = char;
        fragment.append(letter);
      }
    });
    node.parentNode.replaceChild(fragment, node);
  });
  heading.dataset.contactLettersReady = "true";
})();

/* Média Orléans — curseurs de comparaison accessibles au clavier et au pointeur. */
(() => {
 document.querySelectorAll("[data-media-compare]").forEach(box=>{
  const range=box.querySelector('input[type="range"]');
  if(!range)return;
  const update=()=>box.style.setProperty("--compare",range.value+"%");
  range.addEventListener("input",update);update();
 });
})();


/* Média Orléans : le grand titre rejoint les survols lettre par lettre. */
(() => {
  const title=document.querySelector(".media-hero h1");
  if(!title || title.dataset.projectLettersReady==="true") return;
  const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{
    const value=node.nodeValue||"",fragment=document.createDocumentFragment();
    [...value].forEach(char=>{
      if(!char.trim())fragment.append(document.createTextNode(char));
      else{const span=document.createElement("span");span.className="project-hover-letter";span.textContent=char;fragment.append(span);}
    });
    node.parentNode.replaceChild(fragment,node);
  });
  title.dataset.projectLettersReady="true";
})();

/* Atelier TIAM : personnalisation du tee-shirt en direct. */
(() => {
  const editor=document.querySelector("[data-shirt-editor]");
  if(!editor)return;
  const base=editor.dataset.assetBase || "/portfolio/projets-a-deposer/03-tiam/";
  const editions={
    "18":[
      {name:"Logo final",src:base+"18e-edition/01-logos/Logo%20final.png"},
      {name:"Piste 01",src:base+"18e-edition/01-logos/test%201.svg"},
      {name:"Piste 02",src:base+"18e-edition/01-logos/Test%202.svg"}
    ],
    "19":[
      {name:"Logo final",src:base+"19e-edition/01-logos/Logo%20final.png"},
      {name:"Piste 01",src:base+"19e-edition/01-logos/Test%201.png"},
      {name:"Piste 02",src:base+"19e-edition/01-logos/Test%202.png"},
      {name:"Piste 03",src:base+"19e-edition/01-logos/Test%203.png"},
      {name:"Piste 04",src:base+"19e-edition/01-logos/Test%204.png"}
    ]
  };
  const edition=editor.querySelector("[data-shirt-edition]");
  const library=editor.querySelector("[data-shirt-logo-library]");
  const applied=editor.querySelector("[data-shirt-applied-logo]");
  const rotation=editor.querySelector("[data-shirt-rotation]");
  const size=editor.querySelector("[data-shirt-size]");
  const x=editor.querySelector("[data-shirt-x]");
  const y=editor.querySelector("[data-shirt-y]");
  const outputSize=editor.querySelector("[data-shirt-size-output]");
  const outputX=editor.querySelector("[data-shirt-x-output]");
  const outputY=editor.querySelector("[data-shirt-y-output]");
  const editionLabel=editor.querySelector("[data-shirt-edition-label]");
  const viewLabel=editor.querySelector("[data-shirt-view-label]");
  const renderLibrary=()=>{
    library.innerHTML="";
    editions[edition.value].forEach((logo,index)=>{
      const button=document.createElement("button");
      button.type="button";button.className="tiam-shirt-logo-choice"+(index===0?" is-selected":"");
      button.setAttribute("aria-label","Choisir "+logo.name);
      const img=document.createElement("img");img.src=logo.src;img.alt=logo.name;
      button.append(img);
      button.addEventListener("click",()=>{
        if(activeSide==="back"){backLogo.src=logo.src;backLogo.hidden=false;}else{applied.src=logo.src;}
        library.querySelectorAll("button").forEach(item=>item.classList.remove("is-selected"));
        button.classList.add("is-selected");
      });
      library.append(button);
      if(index===0)applied.src=logo.src;
    });
    editionLabel.textContent=edition.value==="18"?"18e ÉDITION":"19e ÉDITION";
  };
  const updateLogo=()=>{
    editor.style.setProperty("--logo-size",size.value+"%");
    editor.style.setProperty("--logo-x",x.value+"%");
    editor.style.setProperty("--logo-y",y.value+"%");
    outputSize.textContent=size.value+" %";outputX.textContent=x.value+" %";outputY.textContent=y.value+" %";
  };
  edition.addEventListener("change",renderLibrary);
  [size,x,y].forEach(input=>input.addEventListener("input",updateLogo));
  editor.querySelectorAll("[data-shirt-color]").forEach(button=>button.addEventListener("click",()=>{
    editor.style.setProperty("--shirt-color",button.dataset.shirtColor);
    editor.querySelectorAll("[data-shirt-color]").forEach(item=>item.classList.toggle("is-selected",item===button));
  }));
  editor.querySelector("[data-shirt-flip]").addEventListener("click",()=>{
    rotation.classList.toggle("is-back");viewLabel.textContent=rotation.classList.contains("is-back")?"FACE ARRIÈRE":"FACE AVANT";
  });
  editor.querySelector("[data-shirt-rotate]").addEventListener("click",()=>rotation.classList.toggle("is-tilted"));
  editor.querySelector("[data-shirt-reset]").addEventListener("click",()=>{
    edition.value="18";editor.style.setProperty("--shirt-color","#f8f8f5");rotation.classList.remove("is-back","is-tilted");rotation.style.setProperty("--shirt-yaw","0deg");if(yaw)yaw.value="0";if(backLogo){backLogo.hidden=true;backLogo.removeAttribute("src");}frontText.textContent="";backText.textContent="";
    size.value="34";x.value="50";y.value="47";viewLabel.textContent="FACE AVANT";
    editor.querySelectorAll("[data-shirt-color]").forEach(item=>item.classList.toggle("is-selected",item.dataset.shirtColor==="#f8f8f5"));
    renderLibrary();updateLogo();
  });
  const yaw=editor.querySelector("[data-shirt-yaw]");
  const stage=editor.querySelector(".tiam-shirt-stage");
  const backLogo=editor.querySelector("[data-shirt-back-logo]");
  const frontText=editor.querySelector("[data-shirt-text-front]");
  const backText=editor.querySelector("[data-shirt-text-back]");
  let activeSide="front";
  if(yaw){yaw.addEventListener("input",()=>{rotation.style.setProperty("--shirt-yaw",yaw.value+"deg");rotation.classList.remove("is-back","is-tilted");viewLabel.textContent=yaw.value>=90&&yaw.value<=270?"ROTATION / DOS":"ROTATION / FACE";});}
  if(stage){let dragging=false,startX=0,startYaw=0;stage.addEventListener("pointerdown",event=>{dragging=true;startX=event.clientX;startYaw=Number(yaw?.value||0);stage.setPointerCapture(event.pointerId);});stage.addEventListener("pointermove",event=>{if(!dragging||!yaw)return;const value=(startYaw+(event.clientX-startX)*.85+360)%360;yaw.value=String(Math.round(value));yaw.dispatchEvent(new Event("input"));});stage.addEventListener("pointerup",()=>dragging=false);stage.addEventListener("pointercancel",()=>dragging=false);}
  const setSide=side=>{
    activeSide=side;
    editor.querySelectorAll("[data-shirt-side]").forEach(b=>b.classList.toggle("is-selected",b.dataset.shirtSide===side));
  };
  editor.querySelectorAll("[data-shirt-side]").forEach(button=>button.addEventListener("click",()=>setSide(button.dataset.shirtSide)));
  const bindRange=(selector,property,suffix)=>editor.querySelector(selector)?.addEventListener("input",event=>editor.style.setProperty(property,event.target.value+suffix));
  bindRange("[data-shirt-sat]","--shirt-sat","%");
  bindRange("[data-shirt-bright]","--shirt-bright","%");
  const textInput=editor.querySelector("[data-shirt-text-input]");
  const textColor=editor.querySelector("[data-shirt-text-color]");
  const textSize=editor.querySelector("[data-shirt-text-size]");
  const font=editor.querySelector("[data-shirt-font]");
  const updateText=()=>{
    const target=activeSide==="back"?backText:frontText;
    target.textContent=textInput.value;
    target.style.setProperty("--shirt-text-color",textColor.value);
    target.style.setProperty("--shirt-text-size",textSize.value+"px");
    target.style.setProperty("--shirt-font",font.value);
  };
  [textInput,textColor,textSize,font].forEach(input=>input?.addEventListener("input",updateText));
  editor.querySelectorAll("[data-shirt-text-swatch]").forEach(button=>button.addEventListener("click",()=>{
    textColor.value=button.dataset.shirtTextSwatch;
    editor.querySelectorAll("[data-shirt-text-swatch]").forEach(item=>item.classList.toggle("is-selected",item===button));
    updateText();
  }));
  editor.querySelectorAll("[data-shirt-side]").forEach(button=>button.addEventListener("click",updateText));
  renderLibrary();updateLogo();
})();


  // Motto easter egg: persist the alternate art direction across non-project pages.
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const isProjectPage = Boolean(document.querySelector(".project-detail"));
  const applyAlternateUniverse = (enabled) => {
    if (isProjectPage) return;
    document.body.classList.toggle("alternate-universe", enabled);
    document.querySelectorAll("[data-theme-toggle]").forEach(button => {
      button.setAttribute("aria-pressed", String(enabled));
      button.setAttribute("aria-label", enabled ? "Revenir à l’univers visuel d’origine" : "Changer l’univers visuel du portfolio");
    });
  };
  if (!isProjectPage) {
    const savedTheme = localStorage.getItem("portfolio-alternate-universe") === "true";
    applyAlternateUniverse(savedTheme);
  }
  themeToggle?.addEventListener("click", () => {
    if (isProjectPage) return;
    const enabled = !document.body.classList.contains("alternate-universe");
    localStorage.setItem("portfolio-alternate-universe", String(enabled));
    applyAlternateUniverse(enabled);
  });

/* À propos : zone de survol élargie à l'emprise de chaque illustration.
   Dès l'entrée dans la zone du tatouage, tout son tracé s'illumine. */
(() => {
  const links=[
    [".about-method",".tattoo-scorpion-vector"],
    [".about-toolbox",".tattoo-koi-vector"],
    [".about-intro",".tattoo-phoenix-vector"],
    [".about-path",".tattoo-sunmoon-vector"]
  ];
  links.forEach(([sectionSelector,artSelector])=>{
    const section=document.querySelector(".about-page "+sectionSelector);
    const artwork=section?.querySelector(artSelector);
    if(!section||!artwork)return;
    const strokes=[...artwork.querySelectorAll("path,line,polyline,circle,ellipse")];
    const colourLayer=section.querySelector(".tattoo-color");
    const illuminate=()=>{section.classList.add("is-tattoo-active");strokes.forEach(stroke=>stroke.classList.add("is-tattoo-hover"));};
    const dim=()=>{section.classList.remove("is-tattoo-active");strokes.forEach(stroke=>stroke.classList.remove("is-tattoo-hover"));};
    section.addEventListener("pointerenter",illuminate);
    section.addEventListener("pointerleave",dim);
    section.addEventListener("focusin",illuminate);
    section.addEventListener("focusout",dim);
    if(colourLayer)colourLayer.style.pointerEvents="none";
  });
})();

/* TIAM : un clic sur un titre déclenche une brève séquence de couleurs. */
(() => {
 const headings=document.querySelectorAll(".tiam-world .tiam-section-head h2,.tiam-world .tiam-process-heading h2,.tiam-world .tiam-event-heading h2,.tiam-world .tiam-shirt-lab-head h2");
 headings.forEach(heading=>{
   heading.setAttribute("role","button");heading.setAttribute("tabindex","0");heading.setAttribute("aria-label","Animer les couleurs du titre");
   const pulse=()=>{heading.classList.remove("is-color-pulse");void heading.offsetWidth;heading.classList.add("is-color-pulse");window.setTimeout(()=>heading.classList.remove("is-color-pulse"),900);};
   heading.addEventListener("click",pulse);
   heading.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();pulse();}});
 });
})();
