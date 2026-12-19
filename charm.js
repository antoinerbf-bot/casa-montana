
(()=>{const ct=s=>{const l=document.documentElement.lang;return ({"Les gestes": ["The gestures", "Na gníomhartha"], "La musique": ["The music", "An ceol"], "La maison": ["The house", "An teach"], "Lire le film": ["Play film", "Seinn an scannán"], "Mettre le film en pause": ["Pause film", "Cuir an scannán ar sos"], "Mettre le défilement en pause": ["Pause slideshow", "Cuir an taispeántas ar sos"], "Lancer le défilement": ["Start slideshow", "Tosaigh an taispeántas"], "Les rencontres": ["Encounters", "Cruinnithe"], "Les émotions": ["Emotions", "Na mothúcháin"], "À table": ["At the table", "Ag an mbord"], "Lecture": ["Play", "Seinn"], "Pause": ["Pause", "Sos"], "Indiquez la date, l’heure et le nombre de personnes souhaités. L’équipe devra confirmer votre demande.": ["Choose your preferred date, time and party size. The team must confirm your request.", "Roghnaigh an dáta, an t-am agus líon na n-aíonna. Caithfidh an fhoireann d’iarratas a dheimhniú."], "Envoi…": ["Sending…", "Á sheoladh…"], "Demande enregistrée. Référence ": ["Request received. Reference ", "Iarratas faighte. Tagairt "], ". Votre table reste à confirmer par l’établissement.": [". Your table is still awaiting confirmation from the venue.", ". Tá do bhord fós le deimhniú ag an ionad."], "Envoi impossible": ["Unable to send", "Níorbh fhéidir seoladh"], "Envoi impossible. Contactez la Casa.": ["Unable to send. Contact Casa directly.", "Níorbh fhéidir seoladh. Déan teagmháil le Casa go díreach."]})[s]?.[l==='en'?0:l==='ga'?1:-1]||s};let cleanup=()=>{};function init(){cleanup();const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const disposers=[];const items=[...document.querySelectorAll('[data-reveal]')];if(!reduce&&'IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('awaiting');io.unobserve(e.target)}}),{threshold:.09});items.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.92)el.classList.add('awaiting');io.observe(el)});disposers.push(()=>io.disconnect())}const drift=[...document.querySelectorAll('[data-drift]')];let raf=0;function scroll(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;drift.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)el.style.setProperty('--drift',Math.max(-16,Math.min(16,(innerHeight/2-r.top-r.height/2)*.04))+'px')})})}if(!reduce){addEventListener('scroll',scroll,{passive:true});scroll();disposers.push(()=>{removeEventListener('scroll',scroll);cancelAnimationFrame(raf)})}
const track=document.querySelector('.stroll-track'),section=document.querySelector('.casa-stroll');if(track&&section){let paused=reduce,visible=false,interacting=false;const pause=section.querySelector('[data-pause]');function move(d){const atEnd=track.scrollLeft+track.clientWidth>=track.scrollWidth-12;const atStart=track.scrollLeft<12;const step=track.querySelector('figure').offsetWidth+24;track.scrollTo({left:d>0&&atEnd?0:d<0&&atStart?track.scrollWidth:track.scrollLeft+d*step,behavior:reduce?'instant':'smooth'})}section.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.step)));function setPause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?ct("Lancer le défilement"):ct("Mettre le défilement en pause"))}pause.onclick=()=>{paused=!paused;setPause()};setPause();let frame=0,last=0,carry=0;const original=[...track.children];if(!reduce){original.forEach(el=>{const clone=el.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.dataset.loopClone='true';track.appendChild(clone)})}function animate(now){const delta=last?Math.min(now-last,45):0;last=now;if(!paused&&visible&&!interacting&&!document.hidden&&original.length){const span=track.children[original.length]?.offsetLeft-track.children[0].offsetLeft;if(Number.isFinite(span)&&span>0){carry+=delta*.04;if(carry>=1){track.scrollLeft+=Math.floor(carry);carry-=Math.floor(carry);}if(track.scrollLeft>=span)track.scrollLeft-=span}}frame=requestAnimationFrame(animate)}frame=requestAnimationFrame(animate);const io=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(es=>visible=es[0].isIntersecting,{threshold:.15}):null;if(io)io.observe(track);else visible=true;section.addEventListener('pointerenter',()=>interacting=true);section.addEventListener('pointerleave',()=>interacting=false);section.addEventListener('focusin',()=>interacting=true);section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget))interacting=false});disposers.push(()=>{cancelAnimationFrame(frame);io?.disconnect();track.querySelectorAll('[data-loop-clone]').forEach(x=>x.remove())})}cleanup=()=>disposers.forEach(f=>f())}let progressFrame=0;function reading(){if(progressFrame)return;progressFrame=requestAnimationFrame(()=>{progressFrame=0;const h=document.documentElement.scrollHeight-innerHeight;document.documentElement.style.setProperty('--reading',h>0?Math.max(0,Math.min(1,scrollY/h)):0)})}window.addEventListener('scroll',reading,{passive:true});window.addEventListener('resize',reading);reading();window.initCharm=init;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();

/* V10: choose the atmosphere before planning a visit. Progressive enhancement. */
(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const locale=document.documentElement.lang;
  const strings={
    fr:{choose:'Choisissez votre moment',cta:'Organiser ce moment',desc:['Se retrouver autour d’une table, prolonger les conversations et partager les bons moments.','Une parenthèse à deux, pour prendre le temps de se retrouver.','Une pause après le travail, en bonne compagnie, à deux pas du centre de Wavre.']},
    en:{choose:'Choose your occasion',cta:'Plan this visit',desc:['Meet around a table, let conversations linger and share a good moment.','A moment for two, with time to enjoy each other’s company.','Unwind after work in good company, near the centre of Wavre.']},
    ga:{choose:'Roghnaigh d’ócáid',cta:'Pleanáil an chuairt seo',desc:['Buail le cairde timpeall an bhoird, bí ag comhrá agus bain sult as an am le chéile.','Nóiméad do bheirt, le ham taitneamh a bhaint as comhluadar a chéile.','Lig do scíth tar éis na hoibre i gcuideachta mhaith, gar do lár Wavre.']}
  }[locale]||null;
  function boot(){
    const grid=document.querySelector('.occasion-grid');
    if(grid && strings && !grid.classList.contains('enhanced')){
      const cards=[...grid.querySelectorAll('a.occasion')];
      if(cards.length===3){
        const photos=cards.map(a=>a.querySelector('img'));
        photos.forEach(img=>{img.sizes='(max-width:760px) 90vw, 88vw'});
        const warmUp=()=>photos.forEach(img=>{img.loading='eager'});
        if('IntersectionObserver' in window){
          const preload=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){warmUp();preload.disconnect()}},{rootMargin:'1400px'});
          preload.observe(grid);
        }else warmUp();
        const controls=document.createElement('div');controls.className='occasion-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label',strings.choose);
        const panel=document.createElement('div');panel.className='occasion-detail';
        const heading=document.createElement('h3');const description=document.createElement('p');const link=document.createElement('a');
        link.className='gold-button';link.textContent=strings.cta+' ↗';
        panel.append(heading,description,link);
        const names=cards.map(a=>a.querySelector('span').textContent.replace(/^\s*\d+\s*\/\s*/,'').replace(/↗/g,'').trim());
        const buttons=cards.map((card,i)=>{
          const b=document.createElement('button');b.type='button';b.textContent=names[i];b.addEventListener('click',()=>choose(i));controls.append(b);return b;
        });
        function choose(index){
          photos[index].loading='eager';
          cards.forEach((card,i)=>{card.classList.toggle('is-active',i===index);card.setAttribute('aria-hidden','true');card.tabIndex=-1;buttons[i].setAttribute('aria-pressed',String(i===index));});
          heading.textContent=names[index];description.textContent=strings.desc[index];link.href=cards[index].href;
        }
        grid.append(controls,panel);choose(0);grid.classList.add('enhanced');
      }
    }
    if(!reduced){
      const hero=document.querySelector('.cinema');let requested=false;
      if(hero&&matchMedia('(min-width:761px)').matches){
        const update=()=>{requested=false;const y=Math.min(Math.max(0,scrollY),hero.offsetHeight);hero.style.setProperty('--cinema-drift',Math.min(22,y*.055)+'px')};
        const schedule=()=>{if(!requested){requested=true;requestAnimationFrame(update)}};
        window.addEventListener('scroll',schedule,{passive:true});schedule();
      }
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
