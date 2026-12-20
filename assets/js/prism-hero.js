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
