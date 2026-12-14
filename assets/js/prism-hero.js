/* Prism hero — pointer field, tactile material control and evolving sculpture. */
(() => {
  const hero = document.querySelector(".prism-hero");
  if (!hero) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const stage = hero.querySelector(".prism-stage");
  const handle = hero.querySelector("[data-prism-handle]");
  const transform = hero.querySelector("[data-prism-transform]");
  const label = hero.querySelector("[data-transform-label]");
  const canvas = hero.querySelector("[data-prism-particles]");
  let pointer = {x:.5,y:.5};
  let raf = 0;

  const setField = (x,y) => {
    pointer = {x,y};
    hero.style.setProperty("--pointer-x", (x*100).toFixed(1)+"%");
    hero.style.setProperty("--pointer-y", (y*100).toFixed(1)+"%");
    hero.style.setProperty("--prism-x", ((x-.5)*-22).toFixed(1)+"px");
    hero.style.setProperty("--prism-y", ((y-.5)*-17).toFixed(1)+"px");
    hero.style.setProperty("--prism-rotate", ((x-.5)*1.6).toFixed(2)+"deg");
  };
  if (fine && !reduced) {
    hero.addEventListener("pointermove", event => {
      if (handle && (event.target===handle || handle.contains(event.target))) return;
      if (raf) cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{
        const r=hero.getBoundingClientRect();
        setField((event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height);
      });
    });
    hero.addEventListener("pointerleave",()=>setField(.5,.5));
  }

  transform?.addEventListener("click",()=>{
    const active=hero.classList.toggle("is-evolved");
    transform.setAttribute("aria-pressed",String(active));
    if(label) label.textContent=active?"REVENIR À LA FORME INITIALE":"FAIRE ÉVOLUER LA MATIÈRE";
  });

  if(handle){
    let drag=null;
    handle.addEventListener("pointerdown",event=>{
      const r=hero.getBoundingClientRect();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,baseX:pointer.x,baseY:pointer.y};
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("is-dragging");
    });
    handle.addEventListener("pointermove",event=>{
      if(!drag||drag.id!==event.pointerId)return;
      const r=hero.getBoundingClientRect();
      const dx=(event.clientX-drag.x)/r.width;
      const dy=(event.clientY-drag.y)/r.height;
      setField(Math.max(0,Math.min(1,drag.baseX+dx*1.7)),Math.max(0,Math.min(1,drag.baseY+dy*1.7)));
    });
    const stop=()=>{drag=null;handle.classList.remove("is-dragging")};
    handle.addEventListener("pointerup",stop);
    handle.addEventListener("pointercancel",stop);
  }

  if(canvas && !reduced){
    const ctx=canvas.getContext("2d");
    if(ctx){
      let w=0,h=0,points=[],frame=0,last=0;
      const resize=()=>{
        const rect=hero.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.6);
        w=rect.width;h=rect.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        ctx.setTransform(dpr,0,0,dpr,0,0);
        const count=Math.max(24,Math.min(64,Math.round(w/24)));
        points=Array.from({length:count},(_,i)=>({
          x:Math.random()*w,y:Math.random()*h,
          vx:(Math.random()-.5)*.16,vy:(Math.random()-.5)*.16,
          r:Math.random()*1.5+.45,phase:Math.random()*Math.PI*2,
          hue:i%5===0?78:(i%3===0?330:225)
        }));
      };
      const draw=time=>{
        if(time-last<32){frame=requestAnimationFrame(draw);return}
        last=time;ctx.clearRect(0,0,w,h);
        const px=pointer.x*w,py=pointer.y*h;
        points.forEach((p,i)=>{
          const dx=px-p.x,dy=py-p.y,d=Math.hypot(dx,dy);
          if(d<210&&d>0){const force=(1-d/210)*.012;p.vx+=dx*force*.012;p.vy+=dy*force*.012}
          p.x+=p.vx;p.y+=p.vy;p.vx*=.992;p.vy*=.992;
          if(p.x<-20)p.x=w+20;if(p.x>w+20)p.x=-20;
          if(p.y<-20)p.y=h+20;if(p.y>h+20)p.y=-20;
          for(let j=i+1;j<points.length;j++){
            const q=points[j],dd=Math.hypot(p.x-q.x,p.y-q.y);
            if(dd<115){
              ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
              ctx.strokeStyle="rgba(220,224,255,"+((1-dd/115)*.14)+")";ctx.lineWidth=.7;ctx.stroke();
            }
          }
          const alpha=.24+.2*(Math.sin(time*.0007+p.phase)+1)/2;
          ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
          ctx.fillStyle=p.hue===78?"rgba(215,255,54,"+alpha+")":(p.hue===330?"rgba(255,154,201,"+alpha+")":"rgba(220,226,255,"+alpha+")");
          ctx.fill();
        });
        frame=requestAnimationFrame(draw);
      };
      resize();frame=requestAnimationFrame(draw);
      window.addEventListener("resize",resize,{passive:true});
      document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else{last=0;frame=requestAnimationFrame(draw)}});
    }
  }

  // Preserve the homepage skill filters: matching projects come forward, others remain visible.
  const filters=[...document.querySelectorAll("[data-skill-filter]")];
  const cards=[...document.querySelectorAll(".project-card[data-skills]")];
  const status=document.querySelector("[data-project-filter-status]");
  const reset=document.querySelector("[data-project-filter-reset]");
  const labels={gestion:"GESTION DE PROJET",evenementiel:"ÉVÉNEMENTIEL",communication:"COMMUNICATION",visuel:"CRÉATION VISUELLE"};
  let activeFilter=null;
  const renderFilters=()=>{
    let count=0;
    cards.forEach(card=>{
      const skills=(card.dataset.skills||"").split(/\\s+/);
      const matches=!activeFilter||skills.includes(activeFilter);
      card.hidden=false;
      card.classList.toggle("is-filtered-match",Boolean(activeFilter&&matches));
      card.classList.toggle("is-filtered-back",Boolean(activeFilter&&!matches));
      if(matches)count++;
    });
    filters.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.skillFilter===activeFilter)));
    if(status)status.textContent=activeFilter?labels[activeFilter]+" · "+count+(count===1?" PROJET":" PROJETS"):"TOUS LES PROJETS · "+count;
    if(reset)reset.hidden=!activeFilter;
  };
  filters.forEach(button=>button.addEventListener("click",()=>{
    activeFilter=activeFilter===button.dataset.skillFilter?null:button.dataset.skillFilter;
    renderFilters();
    if(activeFilter)document.querySelector("#projets")?.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
  }));
  reset?.addEventListener("click",()=>{activeFilter=null;renderFilters()});
  renderFilters();

  // Transition chambers respond as the visitor enters each one.
  const chambers=[...document.querySelectorAll("[data-world-transition]")];
  if("IntersectionObserver" in window&&chambers.length){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.target.classList.toggle("is-active",entry.isIntersecting));
    },{threshold:.18,rootMargin:"-8% 0px -8% 0px"});
    chambers.forEach(chamber=>observer.observe(chamber));
  }

})();