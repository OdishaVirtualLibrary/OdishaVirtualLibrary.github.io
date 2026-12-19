/* OVL Glass v2 UI only: mesh, tabbar/sidebar, search, exam chips, real localStorage extras. No payment/unlock/data logic. */
(function(){if(window.__ovlGlass)return;window.__ovlGlass=1;
try{if((navigator.deviceMemory&&navigator.deviceMemory<=2)||matchMedia('(prefers-reduced-transparency: reduce)').matches)document.body.classList.add('ovl-no-glass')}catch(e){}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
var mesh=el('div','ovl-mesh','<i></i><b></b>');mesh.setAttribute('aria-hidden','true');document.body.prepend(mesh);
document.body.classList.add('ovl-glass-on');
/* fix2: Me route is #me (not #profile); hash tabs need index.html base off-app */
var base=document.getElementById('view')?'':'index.html';
var tabs=[['Home',base+'#home','M3 11 12 3l9 8v10h-6v-6H9v6H3z'],['Tests',base+'#tests','M5 4h14v16H5z M9 8h6M9 12h6M9 16h4'],['PYQ','pyq-papers.html','M6 3h9l4 4v14H6z M15 3v4h4'],['Jobs','jobs.html','M4 8h16v11H4z M9 8V5h6v3'],['Me',base+'#me','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1-4 4-6 8-6s7 2 8 6']];
var bar=el('nav','ovl-glass-tabbar');bar.setAttribute('aria-label','Main');
var here=(location.pathname.split('/').pop()||'index.html'),hash=location.hash||'#home';
function isOn(href){if(href.indexOf('.html')>-1&&href.indexOf('#')<0)return here===href;if(here!=='index.html'&&here!=='')return false;return hash===href.slice(href.indexOf('#'))}
tabs.forEach(function(t,i){var a=el('a',isOn(t[1])?'on':'','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+t[2]+'"/></svg><span>'+t[0]+'</span>');a.href=t[1];a.setAttribute('aria-label',t[0]);bar.appendChild(a)});
document.body.appendChild(bar);
var side=el('nav','ovl-glass-side','<b>Odisha Virtual Library</b>');side.setAttribute('aria-label','Main');
tabs.concat([['Daily Quiz',base+'#quiz'],['Current Affairs','current-affairs.html'],['Live Test','live/aso-mock01.html']]).forEach(function(t,i){var a=el('a',isOn(t[1])?'on':'',t[0]);a.href=t[1];side.appendChild(a)});
document.body.appendChild(side);
/* search across real page links */
var search=el('div','ovl-search','<div class="box" role="dialog" aria-label="Search"><input type="search" placeholder="Search tests, PYQ, jobs, current affairs" aria-label="Search"><div class="res"></div></div>');
document.body.appendChild(search);
var input=search.querySelector('input'),res=search.querySelector('.res');
function links(){var seen={},out=[];document.querySelectorAll('a[href]').forEach(function(a){var txt=(a.textContent||'').trim().replace(/\s+/g,' ');var href=a.getAttribute('href');if(txt.length>2&&href&&href!=='#'&&!seen[txt+href]){seen[txt+href]=1;out.push([txt,href])}});return out}
input.addEventListener('input',function(){var q=input.value.trim().toLowerCase();res.innerHTML='';if(!q)return;var hits=links().filter(function(l){return l[0].toLowerCase().indexOf(q)>-1}).slice(0,20);if(!hits.length){res.innerHTML='<div class="ovl-empty">No result. Try ASO, SI, PYQ or Jobs.</div>';return}hits.forEach(function(l){var a=el('a','',l[0]);a.href=l[1];res.appendChild(a)})});
search.addEventListener('click',function(e){if(e.target===search)search.classList.remove('on')});
document.addEventListener('keydown',function(e){if(e.key==='Escape')search.classList.remove('on')});
document.querySelectorAll('[aria-label="Search"],.srch').forEach(function(b){b.addEventListener('click',function(){search.classList.add('on');input.focus()})});
/* My Exam chips: reorder/filter test cards by text, persisted */
var exams=['OPSC ASO','Police SI','Constable','OSSC CGL','OSSSC RI/ARI','PEO/JA','SSC CGL','OAV','Railway','Bank'];
function addChips(){var v=document.getElementById('view');if(!v||document.getElementById('ovlGlassExams'))return;var hero=v.querySelector('#ovlAnimHero,.hero');if(!hero)return;
var wrap=el('div','ovl-exam-chips');wrap.id='ovlGlassExams';wrap.setAttribute('role','tablist');wrap.setAttribute('aria-label','My Exam');
var saved='';try{saved=localStorage.getItem('ovl_glass_exam')||''}catch(e){}
exams.forEach(function(x){var b=el('button',x===saved?'on':'',x);b.type='button';b.onclick=function(){wrap.querySelectorAll('button').forEach(function(y){y.classList.remove('on')});b.classList.add('on');try{localStorage.setItem('ovl_glass_exam',x)}catch(e){}toast(x+' selected')};wrap.appendChild(b)});
hero.after(wrap);addExtras(v,wrap)}
/* continue/streak/insight only from real localStorage */
function addExtras(v,after){if(document.getElementById('ovlGlassExtras'))return;var html='';
try{var last=JSON.parse(localStorage.getItem('ovl_last_test')||'null');if(last&&last.href&&last.title)html+='<a class="card" style="display:block;padding:16px;margin:10px 0;text-decoration:none" href="'+last.href+'"><b>Continue where you left</b><br><span>'+last.title+'</span></a>';
var streak=parseInt(localStorage.getItem('ovl_streak')||'0',10);if(streak>0)html+='<div class="card" style="padding:14px 16px;margin:10px 0"><b>'+streak+' day streak</b> · Daily Quiz</div>';
var hist=JSON.parse(localStorage.getItem('ovl_results')||'[]');if(hist.length){var recent=hist.slice(-7);var avg=Math.round(recent.reduce(function(s,r){return s+(r.pct||0)},0)/recent.length);html+='<div class="card" style="padding:14px 16px;margin:10px 0">Last '+recent.length+' tests average <b>'+avg+'%</b></div>'}}catch(e){}
if(!html)return;var d=el('div','',html);d.id='ovlGlassExtras';after.after(d)}
var toastEl=el('div','ovl-toast');toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite');document.body.appendChild(toastEl);
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');setTimeout(function(){toastEl.classList.remove('on')},2200)}
/* count-up real numbers once visible */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;io.unobserve(en.target);var m=en.target.textContent.match(/[\d,]+/);if(!m)return;var end=parseInt(m[0].replace(/,/g,''),10);if(!end||end<50)return;var t0=performance.now();(function step(t){var p=Math.min(1,(t-t0)/700);en.target.textContent=en.target.textContent.replace(/[\d,]+/,Math.round(end*p).toLocaleString('en-IN'));if(p<1)requestAnimationFrame(step)})(t0)})},{threshold:.4});
setTimeout(function(){document.querySelectorAll('.cnt,.pr').forEach(function(e){io.observe(e)})},800)}
new MutationObserver(function(){addChips()}).observe(document.body,{childList:true,subtree:false});
addChips();setTimeout(addChips,600);setTimeout(addChips,1800);
/* fix3: tag the payment modal OR line for divider styling (presentation only) */
function tagOr(){var ps=document.querySelectorAll('#ovlGatePanel p');for(var i=0;i<ps.length;i++){if(/^\s*[—-]\s*OR\s*[—-]\s*$/.test(ps[i].textContent||''))ps[i].classList.add('ovl-or')}}
new MutationObserver(function(){tagOr()}).observe(document.body,{childList:true,subtree:true});tagOr();
})();
