/* Homepage has no pointer-driven hero effects while its static art direction is being set. */
(() => {
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const filters=[...document.querySelectorAll("[data-skill-filter]")];
 const cards=[...document.querySelectorAll(".project-card[data-skills]")];
 const status=document.querySelector("[data-project-filter-status]");
 const reset=document.querySelector("[data-project-filter-reset]");
 const labels={gestion:"GESTION DE PROJET",evenementiel:"ÉVÉNEMENTIEL",communication:"COMMUNICATION",visuel:"CRÉATION VISUELLE"};
 let active=null;
 const render=()=>{
   let count=0;
   cards.forEach(card=>{
     const skills=(card.dataset.skills||"").split(/\s+/);
     const match=!active||skills.includes(active);card.hidden=false;
     card.classList.toggle("is-filtered-match",Boolean(active&&match));
     card.classList.toggle("is-filtered-back",Boolean(active&&!match));if(match)count++;
   });
   filters.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.skillFilter===active)));
   if(status)status.textContent=active?labels[active]:"";
   if(reset)reset.hidden=!active;
 };
 filters.forEach(b=>b.addEventListener("click",()=>{
   active=active===b.dataset.skillFilter?null:b.dataset.skillFilter;render();
   if(active)document.querySelector("#projets")?.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
 }));
 reset?.addEventListener("click",()=>{active=null;render()});render();
 const chambers=[...document.querySelectorAll("[data-world-transition]")];
 if("IntersectionObserver"in window&&chambers.length){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle("is-active",entry.isIntersecting)),{threshold:.18,rootMargin:"-8% 0px -8% 0px"});
   chambers.forEach(chamber=>observer.observe(chamber));
 }
})();


/* One-time home opening: abstract graphic composition around the MC monogram. */
(() => {
 const intro=document.querySelector("[data-mc-intro]");
 if(!intro)return;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 let alreadySeen=false;
 try{alreadySeen=sessionStorage.getItem("mc-intro-seen")==="1";if(!alreadySeen)sessionStorage.setItem("mc-intro-seen","1");}catch(error){alreadySeen=false;}
 if(alreadySeen||reduce){intro.remove();return;}
 intro.classList.add("is-playing");
 window.setTimeout(()=>intro.classList.add("is-leaving"),1750);
 window.setTimeout(()=>intro.remove(),2450);
})();

/* Assises: reveal key figures, animate a reading timeline and alternate chapter rhythm. */
(() => {
 const page=document.querySelector(".project-assises");
 const article=page?.querySelector(".detail-body");
 if(!page||!article)return;
 const figures=document.createElement("section");
 figures.className="assises-keyfigures";
 figures.setAttribute("aria-label","Quelques chiffres clés des Assises");
 figures.innerHTML='<div class="assises-keyfigure"><strong data-count="48">0</strong><span>VISITES DE SITES</span></div><div class="assises-keyfigure"><strong data-count="3">0</strong><span>JOURS D’ÉVÉNEMENT<br>DES MOIS DE PRÉPARATION</span></div><div class="assises-keyfigure"><strong data-count="3">0</strong><span>NIVEAU ÉCO-MANIFESTATION</span></div>';
 article.before(figures);
 const children=[...article.children];const chapters=[];let current=null;
 children.forEach(node=>{
  if(node.tagName==="H2"){current=document.createElement("section");current.className="assises-chapter";article.insertBefore(current,node);current.append(node);chapters.push(current);}
  else if(current){current.append(node);}
 });
 chapters.forEach((chapter,index)=>{
  chapter.classList.add(index%2===0?"chapter-left":"chapter-right");
  chapter.querySelectorAll("figure.assises-photo").forEach((photo,i)=>photo.classList.add((index+i)%2===0?"photo-left":"photo-right"));
 });
 const rail=document.createElement("div");rail.className="assises-reading-rail";rail.setAttribute("aria-hidden","true");rail.innerHTML="<span></span>";article.append(rail);
 const line=rail.firstElementChild;
 const update=()=>{const rect=article.getBoundingClientRect();const span=Math.max(1,article.scrollHeight-window.innerHeight*.55);const progress=Math.max(0,Math.min(1,(window.innerHeight*.55-rect.top)/span));line.style.transform="scaleY("+progress+")";};
 window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);update();
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if("IntersectionObserver"in window&&!reduce){
  const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-in-view");reveal.unobserve(entry.target);}}),{threshold:.12,rootMargin:"0px 0px -7% 0px"});
  [...chapters,...figures.children,...article.querySelectorAll(".assises-photo")].forEach(item=>reveal.observe(item));
  const countObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;const node=entry.target,target=Number(node.dataset.count),start=performance.now(),duration=950;
   const tick=now=>{const p=Math.min(1,(now-start)/duration);node.textContent=String(Math.round(target*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);countObserver.unobserve(node);
  }),{threshold:.6});
  figures.querySelectorAll("[data-count]").forEach(node=>countObserver.observe(node));
 }else{[...chapters,...figures.children].forEach(item=>item.classList.add("is-in-view"));figures.querySelectorAll("[data-count]").forEach(node=>node.textContent=node.dataset.count);}
})();
