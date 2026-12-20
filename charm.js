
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

/* V11 — art-directed entrance and a client-side visit request.
   Booking is not submitted or confirmed; the guest copies the message and sends it themselves. */
(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData=!!navigator.connection?.saveData;
  const lang=document.documentElement.lang;
  function entrance(){
    const hero=document.querySelector('.cinema-v11'), portal=hero?.querySelector('.entry-portal'), video=hero?.querySelector('.entry-video'), toggle=hero?.querySelector('.entry-toggle'), film=hero?.querySelector('#casa-film'), filmToggle=hero?.querySelector('#film-toggle');
    if(!hero||!portal||!video||!toggle||!film)return;
    let inside=false, automatic=!reduced&&!saveData, visible=true, paused=false, timer=0;
    const caption=toggle.querySelector('span');
    toggle.hidden=false;
    const clear=()=>{clearTimeout(timer);timer=0;};
    function showInside(value){
      clear();inside=value;hero.classList.toggle('is-inside',inside);
      caption.textContent=inside?toggle.dataset.exterior:toggle.dataset.interior;
      if(inside)video.pause();
      else if(!reduced&&!saveData&&!paused&&visible){try{video.currentTime=0}catch{}video.play().catch(()=>{});}
    }
    function schedule(){
      clear();
      if(automatic&&visible&&!inside&&!paused)timer=setTimeout(()=>{automatic=false;showInside(true)},5200);
    }
    video.addEventListener('error',()=>{video.style.opacity='0'});
    toggle.addEventListener('click',()=>{automatic=false;showInside(!inside)});
    if(filmToggle)filmToggle.addEventListener('click',()=>{
      paused=!paused;
      if(paused){clear();video.pause()}
      else if(!inside&&visible){schedule();if(!video.ended)video.play().catch(()=>{})}
    });
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(es=>{
        visible=es[0].isIntersecting;
        if(!visible){clear();video.pause()}
        else if(!inside&&!paused&&!reduced&&!saveData){schedule();if(!video.ended)video.play().catch(()=>{})}
      },{threshold:.35});io.observe(hero);
    }
    if(automatic){video.muted=true;video.play().catch(()=>{});schedule();}
    if(!reduced&&matchMedia('(pointer:fine) and (min-width:761px)').matches){
      hero.addEventListener('pointermove',e=>{
        if(inside)return;
        const r=hero.getBoundingClientRect();
        portal.style.setProperty('--entry-y',((e.clientX-r.left)/r.width-.5)*3+'deg');
        portal.style.setProperty('--entry-x',(.5-(e.clientY-r.top)/r.height)*2+'deg');
      },{passive:true});
      hero.addEventListener('pointerleave',()=>{portal.style.setProperty('--entry-y','0deg');portal.style.setProperty('--entry-x','0deg')});
    }
  }
  const dict={
    fr:{title:'Préparer ma demande',intro:'Composez votre message, puis envoyez-le à l’équipe sur Instagram.',people:'Personnes',date:'Date souhaitée',time:'Heure souhaitée',occasion:'Occasion',options:['Choisir','Entre amis','À deux','Après le travail','Autre occasion'],copy:'Copier la demande',open:'Ouvrir Instagram ↗',preview:'Votre message à copier',success:'Message copié ! Ouvrez Instagram pour l’envoyer.',manual:'Sélectionnez et copiez le message ci-dessous, puis ouvrez Instagram.',note:'Aucune donnée n’est envoyée par ce formulaire. La disponibilité reste à confirmer par l’équipe.',message:(n,d,t,o)=>`Bonjour Casa Montana ! Je souhaiterais organiser une visite pour ${n} personne${n>1?'s':''}, le ${d} à ${t}${o?' ('+o+')':''}. Auriez-vous de la disponibilité ? Merci et à bientôt !`},
    en:{title:'Prepare my request',intro:'Compose your message, then send it to the team on Instagram.',people:'Guests',date:'Preferred date',time:'Preferred time',occasion:'Occasion',options:['Choose','With friends','Just two','After work','Other occasion'],copy:'Copy my request',open:'Open Instagram ↗',preview:'Your message to copy',success:'Message copied! Open Instagram to send it.',manual:'Select and copy the message below, then open Instagram.',note:'This form does not send any data. Availability must be confirmed by the team.',message:(n,d,t,o)=>`Hello Casa Montana! I would like to plan a visit for ${n} guest${n>1?'s':''} on ${d} at ${t}${o?' ('+o+')':''}. Would you have availability? Thank you!`},
    ga:{title:'Ullmhaigh m’iarratas',intro:'Ullmhaigh do theachtaireacht, ansin seol chuig an bhfoireann ar Instagram í.',people:'Aíonna',date:'Dáta inmhianaithe',time:'Am inmhianaithe',occasion:'Ócáid',options:['Roghnaigh','Le cairde','Beirt le chéile','Tar éis na hoibre','Ócáid eile'],copy:'Cóipeáil m’iarratas',open:'Oscail Instagram ↗',preview:'Do theachtaireacht le cóipeáil',success:'Cóipeáladh an teachtaireacht! Oscail Instagram lena seoladh.',manual:'Roghnaigh agus cóipeáil an teachtaireacht thíos, ansin oscail Instagram.',note:'Ní sheoltar aon sonraí leis an bhfoirm seo. Caithfidh an fhoireann infhaighteacht a dheimhniú.',message:(n,d,t,o)=>`Dia daoibh, Casa Montana! Ba mhaith liom cuairt a phleanáil do ${n} aoi ar ${d} ag ${t}${o?' ('+o+')':''}. An mbeadh áit ar fáil? Go raibh maith agaibh!`}
  };
  function planner(){
    const book=document.querySelector('.booking'),old=document.querySelector('#booking-form'),t=dict[lang];
    if(!book||!old||!t||window.CASA_BOOKING_API===true||book.querySelector('.visit-draft'))return;
    const section=document.createElement('div');section.className='visit-draft';
    const h=document.createElement('h3');h.textContent=t.title;
    const p=document.createElement('p');p.textContent=t.intro;
    const form=document.createElement('form');form.setAttribute('aria-label',t.title);
    const grid=document.createElement('div');grid.className='visit-draft-grid';
    function field(name,label,type){
      const wrap=document.createElement('div'),lab=document.createElement('label'),input=document.createElement(type==='select'?'select':'input');
      lab.htmlFor='visit-draft-'+name;lab.textContent=label;input.id=lab.htmlFor;input.name=name;if(type!=='select')input.type=type;
      wrap.append(lab,input);grid.append(wrap);return input;
    }
    const guests=field('guests',t.people,'number');guests.min=1;guests.max=20;guests.value=2;guests.required=true;guests.inputMode='numeric';
    const date=field('date',t.date,'date');date.required=true;
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
    date.min=parts.year+'-'+parts.month+'-'+parts.day;
    const time=field('time',t.time,'time');time.required=true;
    const occasion=field('occasion',t.occasion,'select');
    const keys=['','amis','deux','afterwork','occasion'];
    keys.forEach((key,i)=>{const option=document.createElement('option');option.value=key;option.textContent=t.options[i];occasion.append(option)});
    const q=new URLSearchParams(location.search).get('occasion');if(keys.includes(q))occasion.value=q;
    const actions=document.createElement('div');actions.className='draft-actions';
    const copy=document.createElement('button');copy.className='pill';copy.type='submit';copy.textContent=t.copy;
    const instagram=document.createElement('a');instagram.className='draft-open';instagram.href='https://www.instagram.com/casa.montana.wavre/';instagram.target='_blank';instagram.rel='noopener noreferrer';instagram.textContent=t.open;
    actions.append(copy,instagram);
    const preview=document.createElement('textarea');preview.hidden=true;preview.readOnly=true;preview.setAttribute('aria-label',t.preview);
    const status=document.createElement('p');status.className='visit-draft-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const note=document.createElement('p');note.className='draft-note';note.textContent=t.note;
    const localeNote=document.createElement('p');localeNote.className='visit-local-time';localeNote.textContent=({fr:'Heure locale de Wavre (Belgique).',en:'Local time in Wavre (Belgium).',ga:'Am áitiúil Wavre (an Bheilg).'})[lang];form.append(grid,localeNote,actions,preview,status,note);section.append(h,p,form);old.after(section);
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const n=Number(guests.value);
      const formatted=new Intl.DateTimeFormat(lang==='ga'?'ga-IE':lang==='en'?'en-GB':'fr-BE',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date.value+'T12:00:00Z'));
      preview.value=t.message(n,formatted,time.value,occasion.value?occasion.options[occasion.selectedIndex].textContent:'');
      preview.hidden=false;
      try{if(!navigator.clipboard)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(preview.value);status.textContent=t.success}
      catch{preview.focus();preview.select();status.textContent=t.manual}
    });
  }
  function menuObserver(){
    const links=[...document.querySelectorAll('.menu-jump a[href^="#"]')];
    if(!links.length||!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(entries=>{
      const active=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(active)links.forEach(a=>{if(a.hash===('#'+active.target.id))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    },{rootMargin:'-20% 0px -54% 0px',threshold:0});
    links.forEach(a=>{const section=document.getElementById(a.hash.slice(1));if(section)observer.observe(section)});
  }
  function boot(){entrance();planner();menuObserver();
    const nav=document.querySelector('.nav'),menu=nav?.querySelector('.menu'),links=nav?.querySelector('.navlinks');
    if(nav&&menu&&links)document.addEventListener('click',e=>{if(links.classList.contains('open')&&!nav.contains(e.target)){links.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
