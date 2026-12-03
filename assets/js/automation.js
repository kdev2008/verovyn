/* Verovyn v13 · automation showcase (live flows, live feed, priorities). Sample data only. */
(function(){'use strict';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const shown=el=>!!(el&&el.offsetParent!==null);
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>';

/* ---- live automation flows ---- */
function flow(root){
 const st=$$('.ax-st',root),ln=$$('.ax-log .ln',root),bar=$('.ax-pg .tr i',root),cnt=$('.ax-pg span',root),done=$('.ax-done',root);
 st.forEach(s=>{const nd=$('.nd',s);if(nd&&!$('svg',nd))nd.insertAdjacentHTML('beforeend',CHECK)});
 let tok=0,vis=false;
 function reset(){st.forEach(s=>s.classList.remove('on','done'));ln.forEach(l=>l.classList.remove('show'));done&&done.classList.remove('show');if(bar)bar.style.width='0%';if(cnt)cnt.textContent='Starting…'}
 function full(){st.forEach(s=>{s.classList.remove('on');s.classList.add('done')});ln.forEach(l=>l.classList.add('show'));done&&done.classList.add('show');if(bar)bar.style.width='100%';if(cnt)cnt.textContent='Complete'}
 async function play(){const my=++tok;if(reduce){full();return}reset();await sleep(500);
  for(let i=0;i<st.length;i++){if(my!==tok)return;
   if(i>0){st[i-1].classList.remove('on');st[i-1].classList.add('done')}
   st[i].classList.add('on');if(cnt)cnt.textContent='Step '+(i+1)+' of '+st.length;
   await sleep(650);if(my!==tok)return;
   if(ln[i])ln[i].classList.add('show');if(bar)bar.style.width=((i+1)/st.length*100)+'%';
   await sleep(1150)}
  if(my!==tok)return;st[st.length-1].classList.remove('on');st[st.length-1].classList.add('done');
  if(cnt)cnt.textContent='Complete';done&&done.classList.add('show');
  await sleep(5200);if(my!==tok)return;if(vis&&shown(root))play()}
 root._ax={start(){if(shown(root)){play()}},stop(){tok++}};
 new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting;if(vis&&shown(root))play();else tok++}),{threshold:.2}).observe(root);
 reset()}
$$('.ax-flow').forEach(flow);
/* restart the visible flow when its tab is chosen */
document.addEventListener('click',e=>{if(!e.target.closest('[role=tab]'))return;setTimeout(()=>{$$('.ax-flow').forEach(f=>{if(!f._ax)return;if(shown(f))f._ax.start();else f._ax.stop()})},40)});

/* ---- live activity feed ---- */
const FEED=[
 ['EOB_DeltaDental_0412.pdf','38 lines extracted · posting prepared','bl','Automated'],
 ['Patient K · eligibility','Breakdown filled · PDF sent','ok','Verified'],
 ['Claim 10491','Scrubbed · attachment added','ok','Submitted'],
 ['Deposit · Tuesday','Matched to 12 EOBs','ok','Reconciled'],
 ['Claim 10477 · denial','Appeal drafted for review','wn','Specialist'],
 ['Patient M · walk-in','Urgent check started','wn','Priority'],
 ['A/R · 61–90 days','Worklist re-ranked','bl','Automated'],
 ['Payment posting','12 of 12 patients posted','ok','Verified'],
 ['Prior auth · MRI','Status pulled from payer','bl','In progress'],
 ['Month-end report','PDF ready in your portal','ok','Delivered']];
$$('.ax-feed').forEach(fd=>{let i=0,timer=null;const max=+fd.dataset.max||5;
 function row(x){const d=document.createElement('div');d.className='ln new';d.innerHTML='<span class="lt"><b></b><small></small></span><span class="sb '+x[2]+'"></span>';d.querySelector('b').textContent=x[0];d.querySelector('small').textContent=x[1];d.querySelector('.sb').textContent=x[3];return d}
 for(let k=0;k<max;k++){const d=row(FEED[(FEED.length-max+k)%FEED.length]);d.classList.remove('new');fd.prepend(d)}
 function tick(){if(!shown(fd))return;const d=row(FEED[i++%FEED.length]);fd.prepend(d);while(fd.children.length>max)fd.lastElementChild.remove()}
 if(reduce)return;
 new IntersectionObserver(es=>es.forEach(e=>{clearInterval(timer);if(e.isIntersecting)timer=setInterval(tick,2400)}),{threshold:.2}).observe(fd)});

/* ---- client priorities (interactive demo) ---- */
$$('.ax-pri').forEach(list=>{const tip=list.parentElement.querySelector('.ax-tip');
 list.addEventListener('click',e=>{const b=e.target.closest('.ax-star');if(!b)return;const row=b.closest('.ln');const on=!row.classList.contains('pri');
  row.classList.toggle('pri',on);b.setAttribute('aria-pressed',on);const sb=row.querySelector('.sb');
  if(on){sb.dataset.was=sb.className+'|'+sb.textContent;sb.className='sb wn';sb.textContent='Priority';list.prepend(row)}
  else{const w=(sb.dataset.was||'sb bl|Queued').split('|');sb.className=w[0];sb.textContent=w[1];const firstNon=$$('.ln:not(.pri)',list).filter(x=>x!==row)[0];firstNon?list.insertBefore(row,firstNon):list.appendChild(row)}
  if(!reduce){row.classList.remove('new');void row.offsetWidth;row.classList.add('new')}
  if(tip){const n=row.querySelector('b').textContent;tip.innerHTML=CHECK.replace('<svg','<svg style="width:16px;height:16px;color:var(--teal2)"')+'<span></span>';tip.querySelector('span').innerHTML=on?'<b>Queue updated.</b> '+'':'<b>Priority removed.</b> ';tip.querySelector('span').append(on?n+' moved to the top · specialist notified':n+' back in the normal queue')}})});
})();
