/* Hero interactions: one pointer-driven response, no particle loop or competing RAF animations. */
(() => {
 const hero=document.querySelector(".prism-hero"); if(!hero)return;
 const composition=hero.querySelector(".prism-composition");
 const title=hero.querySelector(".hero-title");
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const fine=window.matchMedia("(hover: hover) and (pointer: fine)").matches;
 if(fine&&!reduced){
   let frame=0,lastX=.5,lastY=.5;
   hero.addEventListener("pointermove",e=>{
     lastX=e.clientX/window.innerWidth;lastY=e.clientY/window.innerHeight;
     if(frame)return;
     frame=requestAnimationFrame(()=>{
       hero.style.setProperty("--px",(lastX-.5).toFixed(3));
       hero.style.setProperty("--py",(lastY-.5).toFixed(3));
       frame=0;
     });
   },{passive:true});
   hero.addEventListener("pointerleave",()=>{
     hero.style.setProperty("--px","0");hero.style.setProperty("--py","0");
     composition?.classList.remove("is-hovered");
   });
 }
 if(composition){
   composition.addEventListener("pointerenter",()=>composition.classList.add("is-hovered"));
   composition.addEventListener("pointerleave",()=>composition.classList.remove("is-hovered"));
 }
 if(title){
   title.addEventListener("pointerenter",()=>hero.classList.add("title-is-hovered"));
   title.addEventListener("pointerleave",()=>hero.classList.remove("title-is-hovered"));
 }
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
   if(status)status.textContent=active?labels[active]+" · "+count+(count===1?" PROJET":" PROJETS"):"TOUS LES PROJETS · "+count;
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