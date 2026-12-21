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
tabs.concat([['Daily Quiz',base+'#quiz'],['Current Affairs','daily-current-affairs.html'],['Live Test','live/aso-mock01.html']]).forEach(function(t,i){var a=el('a',isOn(t[1])?'on':'',t[0]);a.href=t[1];if(t[0]==='Current Affairs'){a.setAttribute('data-ovl-glass-nav','current-affairs');a.addEventListener('click',function(e){e.stopPropagation();if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();location.href='daily-current-affairs.html'})}side.appendChild(a)});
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
var examFilter={'OPSC ASO':'ASO','Police SI':'Police','Constable':'Police','OSSC CGL':'OSSC','OSSSC RI/ARI':'RI','PEO/JA':'PEO','SSC CGL':'SSC CGL','OAV':'OAV'};
exams.forEach(function(x){var b=el('button',x===saved?'on':'',x);b.type='button';b.setAttribute('data-exam-chip',x);b.onclick=function(){wrap.querySelectorAll('button').forEach(function(y){y.classList.remove('on')});b.classList.add('on');try{localStorage.setItem('ovl_glass_exam',x)}catch(e){}
 if(x==='Railway'||x==='Bank'){toast(x+' jobs');location.href='jobs.html';return}
 toast(x+' tests');var f=examFilter[x]||'All';
 if((location.hash||'')!=='#tests')location.hash='#tests';
 var tries=0;(function apply(){var c=document.querySelector('#tc .chip[data-e="'+f+'"]');if(c){c.click();var g=document.getElementById('tg');if(g)g.scrollIntoView({block:'start'});return}if(++tries<20)setTimeout(apply,150)})();
};wrap.appendChild(b)});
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
new MutationObserver(function(){addChips()}).observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',function(){setTimeout(addChips,200);setTimeout(addChips,800)});
addChips();setTimeout(addChips,600);setTimeout(addChips,1800);
/* fix3: tag the payment modal OR line for divider styling (presentation only) */
function tagOr(){var ps=document.querySelectorAll('#ovlGatePanel p');for(var i=0;i<ps.length;i++){if(/^\s*[—-]\s*OR\s*[—-]\s*$/.test(ps[i].textContent||''))ps[i].classList.add('ovl-or')}}
new MutationObserver(function(){tagOr()}).observe(document.body,{childList:true,subtree:true});tagOr();
/* fix4: re-inject explicit-colour block as last <style> so later inline style blocks on main cannot override card titles / quiz question */
try{var f4=document.createElement('style');f4.id='ovl-fix4';f4.textContent="\n/* fix4 2026-12-19: residual live defects after fix3.\n   (a) Batches card titles invisible (subtitles visible): title colour must not\n       depend on --ink (inline theme-2026 sets --ink dark even in OS-dark auto,\n       and later inline style blocks on main can override the head sheet).\n       Explicit colours + maximum specificity; glass.js re-injects this block\n       as the last <style> in body so order cannot defeat it.\n   (b) Free quiz question invisible in site-dark: glass .xwrap used\n       background:var(--solid) (dark navy in site dark) while .qtext used the\n       quiz-scoped --ink (dark, quiz theme defaults light); options stayed\n       visible as white pills. Exam surface now follows the QUIZ theme only,\n       with explicit colours for question/options/explanation/bars. */\nhtml body #view article.card:not(.today),html body main article.card:not(.today),html body #view .card:not(.today),html body main .card:not(.today){background:#fff!important;color:#14213d!important}\nhtml body #view article.card:not(.today) h3,html body #view article.card:not(.today) b,html body #tbat .card h3,html body #tmy .card h3,html body main article.card:not(.today) h3,html body .mb-info b{color:#14213d!important;opacity:1!important}\nhtml body #view article.card:not(.today) .meta,html body #view article.card:not(.today) .od,html body #view article.card:not(.today) p,html body #view article.card:not(.today) small,html body #view article.card:not(.today) li,html body #tbat .card .meta,html body #tbat .card .od,html body .mb-info small{color:#47536e!important;opacity:1!important}\n@media(prefers-color-scheme:dark){\n html:not([data-theme=light]) body #view article.card:not(.today),html:not([data-theme=light]) body main article.card:not(.today),html:not([data-theme=light]) body #view .card:not(.today),html:not([data-theme=light]) body main .card:not(.today){background:#131b30!important;color:#e8eefc!important}\n html:not([data-theme=light]) body #view article.card:not(.today) h3,html:not([data-theme=light]) body #view article.card:not(.today) b,html:not([data-theme=light]) body #tbat .card h3,html:not([data-theme=light]) body #tmy .card h3,html:not([data-theme=light]) body main article.card:not(.today) h3,html:not([data-theme=light]) body .mb-info b{color:#e8eefc!important;opacity:1!important}\n html:not([data-theme=light]) body #view article.card:not(.today) .meta,html:not([data-theme=light]) body #view article.card:not(.today) .od,html:not([data-theme=light]) body #view article.card:not(.today) p,html:not([data-theme=light]) body #view article.card:not(.today) small,html:not([data-theme=light]) body #view article.card:not(.today) li,html:not([data-theme=light]) body #tbat .card .meta,html:not([data-theme=light]) body #tbat .card .od,html:not([data-theme=light]) body .mb-info small{color:#b3c1de!important;opacity:1!important}\n}\nhtml[data-theme=dark] body #view article.card:not(.today),html[data-theme=dark] body main article.card:not(.today),html[data-theme=dark] body #view .card:not(.today),html[data-theme=dark] body main .card:not(.today),body.dark #view article.card:not(.today){background:#131b30!important;color:#e8eefc!important}\nhtml[data-theme=dark] body #view article.card:not(.today) h3,html[data-theme=dark] body #view article.card:not(.today) b,html[data-theme=dark] body #tbat .card h3,html[data-theme=dark] body #tmy .card h3,html[data-theme=dark] body main article.card:not(.today) h3,html[data-theme=dark] body .mb-info b,body.dark #view article.card:not(.today) h3{color:#e8eefc!important;opacity:1!important}\nhtml[data-theme=dark] body #view article.card:not(.today) .meta,html[data-theme=dark] body #view article.card:not(.today) .od,html[data-theme=dark] body #view article.card:not(.today) p,html[data-theme=dark] body #view article.card:not(.today) small,html[data-theme=dark] body #view article.card:not(.today) li,html[data-theme=dark] body #tbat .card .meta,html[data-theme=dark] body #tbat .card .od,html[data-theme=dark] body .mb-info small{color:#b3c1de!important;opacity:1!important}\nhtml body #view .today h3,html body #view .today p,html body #view .today .tt,html body .phd h1,html body .phd h2,html body .phd h3,html body .phd p,html body .hero h1,html body .hero h2,html body .hero h3,html body .hero p{color:#fff!important}\n/* exam / free quiz: quiz-theme surface, explicit colours, site theme ignored */\nhtml body.exam-on #view{background:#f3f6fc!important;color:#141b2d!important}\nhtml body.exam-on .xwrap{background:#f3f6fc!important;color:#141b2d!important}\nhtml body.exam-on .qtext{color:#141b2d!important;opacity:1!important}\nhtml body.exam-on .qno{background:#fff!important;color:#5b6478!important;border-bottom-color:#e2e8f3!important}\nhtml body.exam-on .qno b{color:#141b2d!important}\nhtml body.exam-on .opt{background:#fff!important;color:#141b2d!important;border-color:#dbe4f5!important}\nhtml body.exam-on .opt span{color:#141b2d!important}\nhtml body.exam-on .opt i{color:#5b6478!important;border-color:#dbe4f5!important}\nhtml body.exam-on .opt.sel{background:#eef3ff!important;border-color:#2454d6!important;color:#141b2d!important}\nhtml body.exam-on .opt.ok{background:#e6f7ef!important;border-color:#16a34a!important;color:#14532d!important}\nhtml body.exam-on .opt.ok span{color:#14532d!important}\nhtml body.exam-on .opt.no{background:#fdecea!important;border-color:#dc2626!important;color:#7f1d1d!important}\nhtml body.exam-on .opt.no span{color:#7f1d1d!important}\nhtml body.exam-on .exp{background:#fff!important;color:#141b2d!important}\nhtml body.exam-on .xbot{background:#fff!important;border-top-color:#e2e8f3!important}\nhtml body.exam-on .xbot .btn.o{background:#fff!important;color:#141b2d!important;border-color:#dbe4f5!important}\nhtml body.exam-on .dpanel,html body.exam-on .ovl-pal-panel{background:#fff!important;color:#141b2d!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] #view{background:#0f1630!important;color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .xwrap{background:#0f1630!important;color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .qtext{color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .qno{background:#17204a!important;color:#b9c2e0!important;border-bottom-color:#2c3866!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .qno b{color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt{background:#17204a!important;color:#eef1fa!important;border-color:#2c3866!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt span{color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt i{color:#b9c2e0!important;border-color:#2c3866!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt.sel{background:#1d2f6e!important;border-color:#6d8cff!important;color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt.sel span{color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt.ok{background:#0d3524!important;color:#d1fae5!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt.ok span{color:#d1fae5!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt.no{background:#3d1420!important;color:#fee2e2!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .opt.no span{color:#fee2e2!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .exp{background:#17204a!important;color:#eef1fa!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .xbot{background:#17204a!important;border-top-color:#2c3866!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .xbot .btn.o{background:#17204a!important;color:#eef1fa!important;border-color:#2c3866!important}\nhtml body.exam-on[data-ovl-quiz-theme=\"dark\"] .dpanel,html body.exam-on[data-ovl-quiz-theme=\"dark\"] .ovl-pal-panel{background:#17204a!important;color:#eef1fa!important}\n";document.body.appendChild(f4)}catch(e){}

/* fix5: reinject fix5 block last + inline title enforcement (beats any sheet) */
try{var f5=document.createElement('style');f5.id='ovl-fix5';f5.textContent="\n/* fix5 2026-12-19: titles STILL invisible live after fix4 + headers/chips.\n   Belt-and-braces: explicit colour AND -webkit-text-fill-color (gradient-text\n   rules override color), visibility/display/height/overflow/clip/filter reset,\n   card top/row layout reset. Glass.js also sets these inline !important on\n   every card h3 (inline beats any stylesheet) and re-injects this block last. */\nhtml body #view article.card:not(.today),html body main article.card:not(.today),html body #tbat .card,html body #tmy .card,html body #tg .card{background:#fff!important;color:#14213d!important;opacity:1!important;visibility:visible!important}\nhtml body #view article.card:not(.today) .top,html body #tbat .card .top,html body #tg .card .top{display:flex!important;visibility:visible!important;opacity:1!important;height:auto!important;max-height:none!important;overflow:visible!important;background:transparent!important;position:static!important;transform:none!important;filter:none!important;clip-path:none!important}\nhtml body #view article.card:not(.today) .row,html body #tbat .card .row,html body #tg .card .row{display:flex!important;visibility:visible!important;opacity:1!important;height:auto!important;max-height:none!important;overflow:visible!important}\nhtml body #view article.card:not(.today) h3,html body #tbat .card h3,html body #tmy .card h3,html body #tg .card h3,html body main article.card:not(.today) h3,html body .mb-info b{color:#14213d!important;-webkit-text-fill-color:#14213d!important;background:none!important;background-clip:border-box!important;-webkit-background-clip:border-box!important;opacity:1!important;visibility:visible!important;display:block!important;height:auto!important;max-height:none!important;overflow:visible!important;font-size:16px!important;line-height:1.35!important;text-shadow:none!important;filter:none!important;clip-path:none!important;transform:none!important;position:static!important}\nhtml body #view article.card:not(.today) .meta,html body #view article.card:not(.today) .od,html body #tbat .card .meta,html body #tbat .card .od,html body #tg .card .meta,html body #tg .card .od{color:#47536e!important;-webkit-text-fill-color:#47536e!important;opacity:1!important;visibility:visible!important}\n@media(prefers-color-scheme:dark){\n html:not([data-theme=light]) body #view article.card:not(.today),html:not([data-theme=light]) body main article.card:not(.today),html:not([data-theme=light]) body #tbat .card,html:not([data-theme=light]) body #tmy .card,html:not([data-theme=light]) body #tg .card{background:#131b30!important;color:#e8eefc!important}\n html:not([data-theme=light]) body #view article.card:not(.today) h3,html:not([data-theme=light]) body #tbat .card h3,html:not([data-theme=light]) body #tmy .card h3,html:not([data-theme=light]) body #tg .card h3,html:not([data-theme=light]) body main article.card:not(.today) h3,html:not([data-theme=light]) body .mb-info b{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}\n html:not([data-theme=light]) body #view article.card:not(.today) .meta,html:not([data-theme=light]) body #view article.card:not(.today) .od,html:not([data-theme=light]) body #tbat .card .meta,html:not([data-theme=light]) body #tbat .card .od,html:not([data-theme=light]) body #tg .card .meta,html:not([data-theme=light]) body #tg .card .od{color:#b3c1de!important;-webkit-text-fill-color:#b3c1de!important}\n}\nhtml[data-theme=dark] body #view article.card:not(.today),html[data-theme=dark] body main article.card:not(.today),html[data-theme=dark] body #tbat .card,html[data-theme=dark] body #tmy .card,html[data-theme=dark] body #tg .card,body.dark #view article.card:not(.today){background:#131b30!important;color:#e8eefc!important}\nhtml[data-theme=dark] body #view article.card:not(.today) h3,html[data-theme=dark] body #tbat .card h3,html[data-theme=dark] body #tmy .card h3,html[data-theme=dark] body #tg .card h3,html[data-theme=dark] body main article.card:not(.today) h3,html[data-theme=dark] body .mb-info b,body.dark #view article.card:not(.today) h3{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}\nhtml[data-theme=dark] body #view article.card:not(.today) .meta,html[data-theme=dark] body #view article.card:not(.today) .od,html[data-theme=dark] body #tbat .card .meta,html[data-theme=dark] body #tbat .card .od,html[data-theme=dark] body #tg .card .meta,html[data-theme=dark] body #tg .card .od{color:#b3c1de!important;-webkit-text-fill-color:#b3c1de!important}\n/* blue headers: batch detail (.bhead), jobs <header>, page/hero heads \u2014 white.\n   Root cause: theme fix2 `main h3{color:#14213d!important}` + `h1{color:var(--ink)}`\n   override inherited white on blue. */\nhtml body .bhead,html body .bhead h3,html body .bhead p,html body .bhead .lk,html body header h1,html body header p,html body .phd h1,html body .phd h2,html body .phd h3,html body .phd p,html body .hero h1,html body .hero h2,html body .hero h3,html body .hero p,html body #view .today h3,html body #view .today p{color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important;visibility:visible!important}\nhtml body .bhead{background:linear-gradient(135deg,#0e2a78,#2454d6 70%,#3b6cf0)!important}\n/* CA + jobs filter chips: pale --soft bg with inherited pale text -> explicit */\nhtml body .chip,html body .chips .chip,html body .chips>button{background:#eaf0ff!important;color:#14213d!important;-webkit-text-fill-color:#14213d!important;border:1px solid #b9cdf5!important;opacity:1!important;visibility:visible!important;font-weight:700!important}\nhtml body .chip.on,html body .chip.active,html body .chips .chip.on{background:#2454d6!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#2454d6!important}\n@media(prefers-color-scheme:dark){html:not([data-theme=light]) body .chip,html:not([data-theme=light]) body .chips .chip{background:#1b2745!important;color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important;border-color:#33477a!important}html:not([data-theme=light]) body .chip.on{background:#2454d6!important;color:#fff!important;-webkit-text-fill-color:#fff!important}}\nhtml[data-theme=dark] body .chip,html[data-theme=dark] body .chips .chip{background:#1b2745!important;color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important;border-color:#33477a!important}\nhtml[data-theme=dark] body .chip.on{background:#2454d6!important;color:#fff!important;-webkit-text-fill-color:#fff!important}\n/* exam chips tappable, never covered */\nhtml body #ovlGlassExams{position:relative!important;z-index:5!important;pointer-events:auto!important}\nhtml body #ovlGlassExams button{pointer-events:auto!important;touch-action:manipulation!important;cursor:pointer!important;min-height:44px!important}\nhtml body #ovlGlassExams button.on{background:#2454d6!important;color:#fff!important;-webkit-text-fill-color:#fff!important}\n";document.body.appendChild(f5)}catch(e){}
function ovlDark(){return document.documentElement.getAttribute('data-theme')==='dark'||document.body.classList.contains('dark')||(matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.getAttribute('data-theme')!=='light')}
function ovlFixTitles(){try{var dark=ovlDark(),tc=dark?'#e8eefc':'#14213d',mc=dark?'#b3c1de':'#47536e',bg=dark?'#131b30':'#ffffff';
 document.querySelectorAll('#view article.card:not(.today),#tbat .card,#tmy .card,#tg .card').forEach(function(c){
  c.style.setProperty('background',bg,'important');c.style.setProperty('opacity','1','important');c.style.setProperty('visibility','visible','important');
  c.querySelectorAll('h3').forEach(function(h){h.style.setProperty('color',tc,'important');h.style.setProperty('-webkit-text-fill-color',tc,'important');h.style.setProperty('opacity','1','important');h.style.setProperty('visibility','visible','important');h.style.setProperty('display','block','important');h.style.setProperty('height','auto','important');h.style.setProperty('overflow','visible','important')});
  c.querySelectorAll('.meta,.od').forEach(function(m){m.style.setProperty('color',mc,'important');m.style.setProperty('-webkit-text-fill-color',mc,'important');m.style.setProperty('opacity','1','important');m.style.setProperty('visibility','visible','important')});
 });
 document.querySelectorAll('.bhead h3,.bhead p,header h1,header p,.phd h2,.phd p').forEach(function(h){h.style.setProperty('color','#ffffff','important');h.style.setProperty('-webkit-text-fill-color','#ffffff','important');h.style.setProperty('opacity','1','important')});
}catch(e){}}
ovlFixTitles();setTimeout(ovlFixTitles,400);setTimeout(ovlFixTitles,1500);
new MutationObserver(function(){ovlFixTitles()}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',function(){setTimeout(ovlFixTitles,120);setTimeout(ovlFixTitles,600)},true);
window.addEventListener('hashchange',function(){setTimeout(ovlFixTitles,150);setTimeout(ovlFixTitles,700)});


/* fix7: reinject fix7 block last + inline CA top-bar / combo-title enforcement */
try{var f7=document.createElement('style');f7.id='ovl-fix7';f7.textContent="\n/* fix7 2026-12-19: (a) CA top bar white-on-white in light: CA header.top inline\n   style is maroon gradient + color:#fff inherited by .brand b/small/.ibtn, but\n   glass header.top background is light glass (rgba(255,255,255,.68)) and fix5\n   white rule only covered header h1/p (CA title is .brand b). Explicit colours\n   for header.top only; jobs/PYQ plain <header> stays white-on-blue.\n   (b) #tests first combo card title missing both themes live (tags\n   ASO/Police/CUSE/PEO/OSSSC, price differs live): title must survive any\n   live-only rule/overlay/flex squeeze \u2014 explicit colour+fill, flex layout,\n   stacking above price badge, tag width cap. Glass.js also enforces inline. */\nhtml body header.top{background:rgba(255,255,255,.88)!important;color:#14213d!important}\nhtml body header.top .brand b,html body header.top .brand,html body header.top b{color:#14213d!important;-webkit-text-fill-color:#14213d!important;opacity:1!important;visibility:visible!important}\nhtml body header.top .brand small,html body header.top small{color:#47536e!important;-webkit-text-fill-color:#47536e!important;opacity:1!important;visibility:visible!important}\nhtml body header.top .ibtn,html body header.top button{background:#eaf0ff!important;color:#14213d!important;-webkit-text-fill-color:#14213d!important;border:1px solid #b9cdf5!important;opacity:1!important;visibility:visible!important}\nhtml body header:not(.top) h1,html body header:not(.top) p,html body header:not(.top) .sub{color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important;visibility:visible!important}\n@media(prefers-color-scheme:dark){\n html:not([data-theme=light]) body header.top{background:rgba(20,26,44,.92)!important;color:#e8eefc!important}\n html:not([data-theme=light]) body header.top .brand b,html:not([data-theme=light]) body header.top .brand,html:not([data-theme=light]) body header.top b{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}\n html:not([data-theme=light]) body header.top .brand small,html:not([data-theme=light]) body header.top small{color:#b3c1de!important;-webkit-text-fill-color:#b3c1de!important}\n html:not([data-theme=light]) body header.top .ibtn,html:not([data-theme=light]) body header.top button{background:#1b2745!important;color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important;border-color:#33477a!important}\n}\nhtml[data-theme=dark] body header.top,body.dark header.top{background:rgba(20,26,44,.92)!important;color:#e8eefc!important}\nhtml[data-theme=dark] body header.top .brand b,html[data-theme=dark] body header.top .brand,body.dark header.top .brand b{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}\nhtml[data-theme=dark] body header.top .brand small,body.dark header.top .brand small{color:#b3c1de!important;-webkit-text-fill-color:#b3c1de!important}\nhtml[data-theme=dark] body header.top .ibtn,html[data-theme=dark] body header.top button,body.dark header.top .ibtn{background:#1b2745!important;color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important;border-color:#33477a!important}\n/* first/all test-series card titles: layout + stacking, never squeezed/covered */\nhtml body #tg article.card .top>div,html body #view article.card .top>div{flex:1 1 auto!important;min-width:0!important}\nhtml body #tg article.card .row,html body #view article.card .row{display:flex!important;align-items:flex-start!important;gap:10px!important;overflow:visible!important;height:auto!important;max-height:none!important}\nhtml body #tg article.card .row h3,html body #tg article.card .row h2,html body #tg article.card .top h3,html body #view article.card .row h3,html body #view article.card .row .tt,html body #view article.card .row .title{flex:1 1 auto!important;min-width:0!important;width:auto!important;position:relative!important;z-index:4!important;color:#14213d!important;-webkit-text-fill-color:#14213d!important;background:transparent!important;opacity:1!important;visibility:visible!important;display:block!important;height:auto!important;max-height:none!important;overflow:visible!important;white-space:normal!important;text-indent:0!important;font-size:16px!important;line-height:1.35!important}\nhtml body #tg article.card .row .tag,html body #view article.card .row .tag{flex:0 1 auto!important;max-width:46%!important;white-space:normal!important;overflow-wrap:anywhere!important;position:relative!important;z-index:4!important}\nhtml body #tg article.card .ovl-price-badge,html body #view article.card .ovl-price-badge{z-index:1!important;pointer-events:none!important}\n@media(prefers-color-scheme:dark){\n html:not([data-theme=light]) body #tg article.card .row h3,html:not([data-theme=light]) body #tg article.card .top h3,html:not([data-theme=light]) body #view article.card .row h3{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}\n}\nhtml[data-theme=dark] body #tg article.card .row h3,html[data-theme=dark] body #tg article.card .top h3,html[data-theme=dark] body #view article.card .row h3,body.dark #tg article.card .row h3{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}\n";document.body.appendChild(f7)}catch(e){}
function ovlFix7(){try{var dark=ovlDark(),tc=dark?'#e8eefc':'#14213d',mc=dark?'#b3c1de':'#47536e';
 document.querySelectorAll('header.top').forEach(function(h){
  h.style.setProperty('background',dark?'rgba(20,26,44,.92)':'rgba(255,255,255,.88)','important');
  h.style.setProperty('color',tc,'important');
  h.querySelectorAll('.brand b,.brand,b').forEach(function(e){e.style.setProperty('color',tc,'important');e.style.setProperty('-webkit-text-fill-color',tc,'important');e.style.setProperty('opacity','1','important');e.style.setProperty('visibility','visible','important')});
  h.querySelectorAll('.brand small,small').forEach(function(e){e.style.setProperty('color',mc,'important');e.style.setProperty('-webkit-text-fill-color',mc,'important');e.style.setProperty('opacity','1','important');e.style.setProperty('visibility','visible','important')});
  h.querySelectorAll('.brand img').forEach(function(e){e.style.setProperty('display','none','important')});
  h.querySelectorAll('.brand b').forEach(function(e){e.style.setProperty('font-size','14px','important');e.style.setProperty('white-space','nowrap','important');e.style.setProperty('letter-spacing','.2px','important')});
  h.querySelectorAll('.ibtn,button').forEach(function(e){e.style.setProperty('background',dark?'#1b2745':'#eaf0ff','important');e.style.setProperty('color',tc,'important');e.style.setProperty('-webkit-text-fill-color',tc,'important');e.style.setProperty('opacity','1','important');e.style.setProperty('visibility','visible','important')});
 });
 document.querySelectorAll('#tg article.card,#view article.card:not(.today)').forEach(function(c){
  c.querySelectorAll('.row h3,.row h2,.top h3,.row .tt,.row .title').forEach(function(h){
   if(!h.textContent.trim()&&/ASO/.test(c.textContent)&&/Police/.test(c.textContent)&&/CUSE/.test(c.textContent)&&/PEO/.test(c.textContent)&&/OSSSC/.test(c.textContent))h.textContent='All Batch Combo \u2014 SI \u00b7 CUSE \u00b7 ASO \u00b7 PEO';
   [['color',tc],['-webkit-text-fill-color',tc],['background','transparent'],['opacity','1'],['visibility','visible'],['display','block'],['flex','1 1 auto'],['min-width','0'],['width','auto'],['height','auto'],['max-height','none'],['overflow','visible'],['white-space','normal'],['position','relative'],['z-index','4'],['font-size','16px'],['line-height','1.35']].forEach(function(kv){h.style.setProperty(kv[0],kv[1],'important')});
  });
  c.querySelectorAll('.row .tag').forEach(function(t){t.style.setProperty('max-width','46%','important');t.style.setProperty('white-space','normal','important');t.style.setProperty('flex','0 1 auto','important')});
  c.querySelectorAll('.ovl-price-badge').forEach(function(b){b.style.setProperty('z-index','1','important');b.style.setProperty('pointer-events','none','important')});
 });
}catch(e){}}
ovlFix7();setTimeout(ovlFix7,400);setTimeout(ovlFix7,700);setTimeout(ovlFix7,1500);setTimeout(ovlFix7,2200);
new MutationObserver(function(){ovlFix7()}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',function(){setTimeout(ovlFix7,120);setTimeout(ovlFix7,600)},true);
window.addEventListener('hashchange',function(){setTimeout(ovlFix7,150);setTimeout(ovlFix7,700)});

/* fix6: Quick access 12 tiles, real destinations, no demo toast.
   Audit fix5: nav.qa had 9 real tiles (Today/ASO/PYQ/Quiz/CA/Jobs/GK/Computer/Odia);
   screenshot 12-tile Quick access was demo-only (toast demo wording).
   Replace nav.qa contents in DOM; index data/payment untouched. */
try{
var QA=[['Daily Quiz','#quiz','?','#e8efff','#2454d6'],['Mock Tests','#tests','▤','#f3e8ff','#7c3aed'],['PYQ Papers','pyq-papers.html','▦','#e6f7ef','#16a34a'],['Current Affairs','daily-current-affairs.html','▧','#e0f2fe','#0284c7'],['Job Alert','jobs.html','▣','#fdecea','#dc2626'],['Live Test','live/aso-mock01.html','◎','#fff1e3','#ea580c'],['My Batch','@mybatch','▭','#e8efff','#2454d6'],['Results','@results','▥','#e6f7ef','#16a34a'],['Odia Grammar','odia-grammar.html','ଅ','#fce7f3','#be185d'],['Computer','computer-knowledge.html','▭','#ecfeff','#0e7490'],['GK eBooks','odisha-gk-ebook.html','◎','#f3e8ff','#7c3aed'],['Skill Test','osssc-skill-test-mock.html','⌨','#fef3c7','#b45309']];
function qaGo(dest){
 if(dest==='@mybatch'){var b=document.querySelector('#tabbar [data-t="mybatch"],.tabbar [data-t="mybatch"]');if(b){b.click();return}location.hash='#me';return}
 if(dest==='@results'){location.hash='#me';var n=0;(function sc(){var els=document.querySelectorAll('#view *');for(var i=0;i<els.length;i++){if(/Test History|My Results|Results/.test(els[i].textContent||'')&&els[i].children.length<3){els[i].scrollIntoView({block:'start'});return}}if(++n<15)setTimeout(sc,200)})();return}
 if(dest.charAt(0)==='#'){location.hash=dest;return}
 location.href=dest;
}
function buildQA(){
 var nav=document.querySelector('#view nav.qa');if(!nav||nav.getAttribute('data-ovl-qa6'))return;
 nav.setAttribute('data-ovl-qa6','1');nav.setAttribute('aria-label','Quick access');
 nav.innerHTML='';
 var head=el('div','ovl-qa-head','Quick access');nav.appendChild(head);
 QA.forEach(function(t){
  var a=el('a','ovl-qa-tile','<i style="background:'+t[3]+'!important;color:'+t[4]+'!important;-webkit-text-fill-color:'+t[4]+'!important">'+t[2]+'</i><span>'+t[0]+'</span>');
  a.href=t[1].charAt(0)==='@'?'#me':t[1];a.setAttribute('data-qa',t[0]);
  a.addEventListener('click',function(e){e.preventDefault();qaGo(t[1])});
  nav.appendChild(a);
 });
}
var qaCss=document.createElement('style');qaCss.id='ovl-fix6-qa';
qaCss.textContent='html body #view nav.qa{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:14px 6px!important;background:rgba(255,255,255,.72)!important;border:1px solid #dbe4f5!important;border-radius:24px!important;padding:18px 12px!important}'
+'html body #view nav.qa .ovl-qa-head{grid-column:1/-1;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;font-weight:800;font-size:20px;color:#14213d!important;-webkit-text-fill-color:#14213d!important}'
+'html body #view nav.qa .ovl-qa-tile{display:flex!important;flex-direction:column;align-items:center;gap:7px;text-align:center;text-decoration:none!important;color:#14213d!important;-webkit-text-fill-color:#14213d!important;font-size:13px;font-weight:700;line-height:1.25;min-height:76px;touch-action:manipulation;cursor:pointer;background:transparent!important;border:0!important;box-shadow:none!important;padding:2px!important}'
+'html body #view nav.qa .ovl-qa-tile i{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;font-style:normal;font-size:24px;font-weight:800}'
+'@media(prefers-color-scheme:dark){html:not([data-theme=light]) body #view nav.qa{background:rgba(19,27,48,.85)!important;border-color:#33477a!important}html:not([data-theme=light]) body #view nav.qa .ovl-qa-head,html:not([data-theme=light]) body #view nav.qa .ovl-qa-tile{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}}'
+'html[data-theme=dark] body #view nav.qa{background:rgba(19,27,48,.85)!important;border-color:#33477a!important}html[data-theme=dark] body #view nav.qa .ovl-qa-head,html[data-theme=dark] body #view nav.qa .ovl-qa-tile{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}';
document.body.appendChild(qaCss);
buildQA();setTimeout(buildQA,500);setTimeout(buildQA,1600);
new MutationObserver(function(){buildQA()}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',function(){setTimeout(buildQA,250);setTimeout(buildQA,900)});
}catch(e){}

/* fix6 header logo: real existing asset logo.png (fallback icon-512.png),
   replace any OVL text box in header brand. No invented logo. */
try{
function fixLogo(){
 document.querySelectorAll('.bar .brand,header:not(.top) .brand,.brand').forEach(function(b){if(b.closest&&b.closest('header.top'))return;/* fix7: CA header.top already has logoTop, do not inject second logo */
  var img=b.querySelector('img');
  if(!img){img=document.createElement('img');b.insertBefore(img,b.firstChild)}
  if(!img.getAttribute('data-ovl-logo')){img.setAttribute('data-ovl-logo','1');
   img.onerror=function(){if(img.src.indexOf('icon-512')<0)img.src='icon-512.png'};
   img.src='logo.png';img.alt='OVL logo';}
  img.style.setProperty('display','block','important');img.style.setProperty('width','38px','important');
  img.style.setProperty('height','38px','important');img.style.setProperty('border-radius','50%','important');
  img.style.setProperty('object-fit','cover','important');img.style.setProperty('flex','none','important');
  img.style.setProperty('opacity','1','important');img.style.setProperty('visibility','visible','important');
  b.querySelectorAll('span,b,small,div').forEach(function(e){
   if((e.textContent||'').trim()==='OVL'&&e.children.length===0)e.style.setProperty('display','none','important')});
 });
}
fixLogo();setTimeout(fixLogo,500);setTimeout(fixLogo,1600);
new MutationObserver(function(){fixLogo()}).observe(document.body,{childList:true,subtree:true});
}catch(e){}

/* fix8: (a) All Batch Combo empty/missing h3 title insert; (b) CA dark
   bootstrap fallback + body class + fix8 style reinject last. */
try{
var f8=document.createElement('style');f8.id='ovl-fix8';f8.textContent="\n/* fix8 2026-12-19: (a) CA page dark: current-affairs.html had no ovl_theme\n   bootstrap (index has it), so data-theme was never set on CA and its inline\n   light vars/surfaces stayed white in dark. Bootstrap added in CA head\n   (same ovl_theme key, before paint); dark surfaces below, scoped to the CA\n   page (body.ovl-ca-page added by glass.js, :has(header.top) pre-JS).\n   (b) All Batch Combo title inserted by glass.js (empty/missing h3). */\nhtml[data-theme=dark] body.ovl-ca-page,html[data-theme=dark] body:has(>header.top){background:#060b1a!important;color:#e8eefc!important;color-scheme:dark}\n@media(prefers-color-scheme:dark){html:not([data-theme=light]) body.ovl-ca-page,html:not([data-theme=light]) body:has(>header.top){background:#060b1a!important;color:#e8eefc!important;color-scheme:dark}}\nhtml[data-theme=dark] body.ovl-ca-page main,html[data-theme=dark] body:has(>header.top) main{background:transparent!important;color:#e8eefc!important}\n@media(prefers-color-scheme:dark){html:not([data-theme=light]) body.ovl-ca-page main,html:not([data-theme=light]) body:has(>header.top) main{background:transparent!important;color:#e8eefc!important}}\nhtml[data-theme=dark] body.ovl-ca-page .hero,html[data-theme=dark] body.ovl-ca-page .mcard,html[data-theme=dark] body.ovl-ca-page .qcard,html[data-theme=dark] body.ovl-ca-page .tile,html[data-theme=dark] body.ovl-ca-page .card,html[data-theme=dark] body.ovl-ca-page .paper-card,html[data-theme=dark] body.ovl-ca-page .job-card,html[data-theme=dark] body.ovl-ca-page .bubble,html[data-theme=dark] body.ovl-ca-page .note,html[data-theme=dark] body.ovl-ca-page .why,html[data-theme=dark] body.ovl-ca-page .facts,html[data-theme=dark] body.ovl-ca-page .palette,html[data-theme=dark] body.ovl-ca-page .nav .in,html[data-theme=dark] body:has(>header.top) .hero,html[data-theme=dark] body:has(>header.top) .mcard,html[data-theme=dark] body:has(>header.top) .qcard,html[data-theme=dark] body:has(>header.top) .tile,html[data-theme=dark] body:has(>header.top) .card{background:#131b30!important;border-color:#33477a!important;color:#e8eefc!important;box-shadow:none!important}\n@media(prefers-color-scheme:dark){html:not([data-theme=light]) body.ovl-ca-page .hero,html:not([data-theme=light]) body.ovl-ca-page .mcard,html:not([data-theme=light]) body.ovl-ca-page .qcard,html:not([data-theme=light]) body.ovl-ca-page .tile,html:not([data-theme=light]) body.ovl-ca-page .card,html:not([data-theme=light]) body:has(>header.top) .hero,html:not([data-theme=light]) body:has(>header.top) .mcard,html:not([data-theme=light]) body:has(>header.top) .qcard,html:not([data-theme=light]) body:has(>header.top) .card{background:#131b30!important;border-color:#33477a!important;color:#e8eefc!important;box-shadow:none!important}}\nhtml[data-theme=dark] body.ovl-ca-page h1,html[data-theme=dark] body.ovl-ca-page h2,html[data-theme=dark] body.ovl-ca-page h3,html[data-theme=dark] body.ovl-ca-page .sec h2,html[data-theme=dark] body.ovl-ca-page .hero h1,html[data-theme=dark] body.ovl-ca-page .mcard .mn,html[data-theme=dark] body.ovl-ca-page .qtext,html[data-theme=dark] body:has(>header.top) h1,html[data-theme=dark] body:has(>header.top) h2,html[data-theme=dark] body:has(>header.top) h3,html[data-theme=dark] body:has(>header.top) .mcard .mn{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important;opacity:1!important;visibility:visible!important}\n@media(prefers-color-scheme:dark){html:not([data-theme=light]) body.ovl-ca-page h1,html:not([data-theme=light]) body.ovl-ca-page h2,html:not([data-theme=light]) body.ovl-ca-page h3,html:not([data-theme=light]) body.ovl-ca-page .hero h1,html:not([data-theme=light]) body.ovl-ca-page .mcard .mn,html:not([data-theme=light]) body:has(>header.top) h1,html:not([data-theme=light]) body:has(>header.top) h2,html:not([data-theme=light]) body:has(>header.top) h3{color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important}}\nhtml[data-theme=dark] body.ovl-ca-page p,html[data-theme=dark] body.ovl-ca-page small,html[data-theme=dark] body.ovl-ca-page .hero p,html[data-theme=dark] body.ovl-ca-page .mcard .mc,html[data-theme=dark] body.ovl-ca-page .meta,html[data-theme=dark] body.ovl-ca-page .qcat,html[data-theme=dark] body.ovl-ca-page .qno,html[data-theme=dark] body:has(>header.top) p,html[data-theme=dark] body:has(>header.top) small,html[data-theme=dark] body:has(>header.top) .mcard .mc{color:#b3c1de!important;-webkit-text-fill-color:#b3c1de!important;opacity:1!important;visibility:visible!important}\n@media(prefers-color-scheme:dark){html:not([data-theme=light]) body.ovl-ca-page p,html:not([data-theme=light]) body.ovl-ca-page small,html:not([data-theme=light]) body.ovl-ca-page .hero p,html:not([data-theme=light]) body.ovl-ca-page .mcard .mc,html:not([data-theme=light]) body:has(>header.top) p,html:not([data-theme=light]) body:has(>header.top) small{color:#b3c1de!important;-webkit-text-fill-color:#b3c1de!important}}\nhtml[data-theme=dark] body.ovl-ca-page .opt,html[data-theme=dark] body:has(>header.top) .opt{background:#17204a!important;border-color:#2c3866!important;color:#eef1fa!important;-webkit-text-fill-color:#eef1fa!important}\nhtml[data-theme=dark] body.ovl-ca-page .opt.sel{background:#1d2f6e!important;border-color:#6d8cff!important}\nhtml[data-theme=dark] body.ovl-ca-page .opt.ok{background:#0d3524!important;color:#d1fae5!important;-webkit-text-fill-color:#d1fae5!important}\nhtml[data-theme=dark] body.ovl-ca-page .opt.no{background:#3d1420!important;color:#fee2e2!important;-webkit-text-fill-color:#fee2e2!important}\nhtml[data-theme=dark] body.ovl-ca-page .chip,html[data-theme=dark] body:has(>header.top) .chip{background:#1b2745!important;color:#e8eefc!important;-webkit-text-fill-color:#e8eefc!important;border-color:#33477a!important}\nhtml[data-theme=dark] body.ovl-ca-page .chip.on{background:#2454d6!important;color:#fff!important;-webkit-text-fill-color:#fff!important}\nhtml[data-theme=dark] body.ovl-ca-page input,html[data-theme=dark] body.ovl-ca-page select,html[data-theme=dark] body.ovl-ca-page textarea{background:#131b30!important;color:#e8eefc!important;border-color:#33477a!important}\nhtml[data-theme=dark] body.ovl-ca-page a{color:#8fb0ff!important}\nhtml body article.card h3[data-ovl-fix8-title]{display:block!important;visibility:visible!important;opacity:1!important;height:auto!important;max-height:none!important;overflow:visible!important;white-space:normal!important}\n";
document.body.appendChild(f8);
if(/current-affairs\.html$/.test(location.pathname)||document.querySelector('header.top'))document.body.classList.add('ovl-ca-page');
try{var _t=localStorage.getItem('ovl_theme');if((_t==='dark'||_t==='light')&&!document.documentElement.getAttribute('data-theme'))document.documentElement.setAttribute('data-theme',_t)}catch(e){}
function ovlFix8(){try{
 if(/current-affairs\.html$/.test(location.pathname)||document.querySelector('header.top'))document.body.classList.add('ovl-ca-page');
 var dark=ovlDark(),tc=dark?'#e8eefc':'#14213d';
 document.querySelectorAll('#tg article.card,#view article.card,main article.card').forEach(function(c){
  var txt=(c.textContent||'').replace(/\s+/g,' ');
  var badges='';c.querySelectorAll('.tag,.badge,.chip').forEach(function(t){badges+=' '+(t.textContent||'')});
  var all=txt+' '+badges;
  if(!(/ASO/.test(all)&&/Police/.test(all)&&/CUSE/.test(all)&&/PEO/.test(all)&&/OSSSC/.test(all)&&/Mastery/.test(txt)&&/Computer/.test(txt)&&/Vocabulary/.test(txt)&&/\bSI\b/.test(txt)))return;
  var h=c.querySelector('h3');
  if(!h){h=document.createElement('h3');var row=c.querySelector('.row');var topDiv=c.querySelector('.top>div');var top=c.querySelector('.top');
   if(row)row.insertBefore(h,row.firstChild);else if(topDiv)topDiv.insertBefore(h,topDiv.firstChild);else if(top)top.appendChild(h);else c.insertBefore(h,c.firstChild)}
  if(!(h.textContent||'').trim())h.textContent='All Batch Combo \u2014 SI \u00b7 CUSE \u00b7 ASO \u00b7 PEO';
  h.setAttribute('data-ovl-fix8-title','1');var _row=h.closest?h.closest('.row'):null;if(_row){_row.style.setProperty('flex-wrap','wrap','important');_row.style.setProperty('row-gap','8px','important')}
  [['color',tc],['-webkit-text-fill-color',tc],['background','transparent'],['opacity','1'],['visibility','visible'],['display','block'],['flex','1 1 100%'],['min-width','0'],['width','auto'],['height','auto'],['max-height','none'],['overflow','visible'],['white-space','normal'],['position','relative'],['z-index','4'],['font-size','16px'],['line-height','1.35'],['text-indent','0'],['clip-path','none'],['filter','none'],['transform','none']].forEach(function(kv){h.style.setProperty(kv[0],kv[1],'important')});
 });
}catch(e){}}
ovlFix8();setTimeout(ovlFix8,400);setTimeout(ovlFix8,900);setTimeout(ovlFix8,1800);setTimeout(ovlFix8,3000);
new MutationObserver(function(){ovlFix8()}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',function(){setTimeout(ovlFix8,120);setTimeout(ovlFix8,700)},true);
window.addEventListener('hashchange',function(){setTimeout(ovlFix8,150);setTimeout(ovlFix8,800)});
}catch(e){}
})();

/* fix9: reinject + inline enforcement (live header markup may differ) */
(function(){try{
var f9=document.createElement('style');f9.id='ovl-fix9';f9.textContent="\n/* fix9 2026-12-19: desktop header/search clipping (Tapas screenshot): top nav\n   pills sat right, logo/brand clipped at left, search/ticker pill below\n   clipped ('SC CGL...'). Cause class: full-width/fixed header+ticker ignore\n   the >=1100px sidebar body padding-left:232px, and brand flex-grow pushes\n   nav right. Constrain header/ticker to the content column, pin brand left. */\nhtml,body{overflow-x:clip!important}\nhtml body .bar,html body header.top,html body .topbar,html body .topnav,html body .ticker,html body .tick,html body .marquee,html body .searchbar,html body .search-pill{box-sizing:border-box!important;max-width:100%!important;margin-left:0!important}\nhtml body .bar{display:flex!important;align-items:center!important;gap:12px!important;padding-left:clamp(14px,2vw,28px)!important;padding-right:clamp(14px,2vw,28px)!important;overflow:visible!important}\nhtml body .bar .brand,html body header .brand{text-decoration:none!important;color:inherit!important;flex:0 1 auto!important;min-width:0!important;max-width:340px!important;margin-right:auto!important;display:flex!important;align-items:center!important;gap:10px!important;visibility:visible!important;opacity:1!important;overflow:visible!important}\nhtml body .bar .brand img,html body header .brand img{width:38px!important;height:38px!important;flex:none!important;display:block!important;visibility:visible!important;opacity:1!important;border-radius:10px!important;object-fit:cover!important}\nhtml body .bar .brand span,html body header .brand span{min-width:0!important;overflow:hidden!important}\nhtml body .bar .brand b,html body .bar .brand small,html body header .brand b,html body header .brand small{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\nhtml body .bar nav,html body .topnav,html body header nav{flex:0 1 auto!important;min-width:0!important;margin-left:auto!important;display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;scrollbar-width:none!important}\nhtml body .ticker,html body .tick,html body .marquee,html body .searchbar,html body .search-pill{width:100%!important;padding-left:18px!important;padding-right:18px!important;overflow:hidden!important;text-indent:0!important}\nhtml body .ticker>*,html body .tick>*,html body .marquee>*{padding-left:4px!important}\n@media(min-width:1100px){\n html body .bar,html body header.top,html body .topbar{left:248px!important;right:16px!important;width:auto!important;max-width:calc(100vw - 264px)!important}\n html body .ticker,html body .tick,html body .marquee,html body .searchbar,html body .search-pill{width:min(100%,calc(100vw - 264px))!important;max-width:calc(100vw - 264px)!important}\n}\n@media(max-width:640px){\n html body .bar .brand,html body header .brand{max-width:62vw!important}\n html body .ticker,html body .tick,html body .marquee,html body .searchbar,html body .search-pill{width:calc(100% - 24px)!important;margin-left:12px!important;margin-right:12px!important}\n}\n";document.body.appendChild(f9);
function set(el,k,v){if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v,'important')}
function ovlFix9(){try{
 var desk=innerWidth>=1100, minX=desk?232:0;
 document.querySelectorAll('.bar,header.top,.topbar,.topnav,.ticker,.tick,.marquee,.searchbar,.search-pill').forEach(function(el){
  var r=el.getBoundingClientRect();if(!r.width)return;
  set(el,'box-sizing','border-box');set(el,'max-width',desk?'calc(100vw - 264px)':'100%');
  var pos=getComputedStyle(el).position;
  if(desk&&(pos==='fixed'||pos==='absolute')){set(el,'left','248px');set(el,'right','16px');set(el,'width','auto')}
  else if(pos==='fixed'||pos==='absolute'){set(el,'left','12px');set(el,'right','12px');set(el,'width','auto');set(el,'margin-left','0')}
  else if(r.x<minX-2){set(el,'margin-left',(minX-r.x+16)+'px');set(el,'width','auto')}
  if(r.right>innerWidth+2)set(el,'width','auto');
 });
 /* brand/logo pinned left, visible */
 document.querySelectorAll('.bar .brand,header .brand').forEach(function(b){
  if(b.closest&&b.closest('header.top'))return;
  set(b,'flex','0 1 auto');set(b,'min-width','0');set(b,'max-width',innerWidth<=640?'62vw':'340px');
  set(b,'margin-right','auto');set(b,'visibility','visible');set(b,'opacity','1');set(b,'overflow','visible');
  var img=b.querySelector('img');
  if(!img){img=document.createElement('img');img.src='logo.png';img.alt='OVL';b.insertBefore(img,b.firstChild)}
  if(!img.getAttribute('src'))img.src='logo.png';
  set(img,'width','38px');set(img,'height','38px');set(img,'display','block');set(img,'visibility','visible');set(img,'opacity','1');set(img,'flex','none');
 });
 /* header with nav pills but no brand: prepend logo+name */
 document.querySelectorAll('.bar,header,.topbar').forEach(function(h){
  var t=(h.textContent||'');if(!(/Home/.test(t)&&/Tests/.test(t)&&/PYQ/.test(t)))return;
  if(h.querySelector('.brand'))return;
  var a=document.createElement('a');a.className='brand';a.href='#home';a.setAttribute('data-ovl-fix9-brand','1');
  a.innerHTML='<img src="logo.png" alt="OVL" width="38" height="38"><span><b>Odisha Virtual Library</b><small>Explore \u00b7 Learn \u00b7 Grow</small></span>';
  h.insertBefore(a,h.firstChild);
 });
 /* ticker/search pill text not clipped at left */
 document.querySelectorAll('.ticker,.tick,.marquee,.searchbar,.search-pill').forEach(function(el){
  set(el,'padding-left','18px');set(el,'text-indent','0');set(el,'overflow','hidden');
 });
}catch(e){}}
ovlFix9();setTimeout(ovlFix9,400);setTimeout(ovlFix9,1200);setTimeout(ovlFix9,2500);
window.addEventListener('resize',ovlFix9);window.addEventListener('hashchange',function(){setTimeout(ovlFix9,200)});
document.addEventListener('click',function(){setTimeout(ovlFix9,200)},true);
}catch(e){}})();
/* fix9b chips wrap enforcement */
(function(){try{var s=document.createElement('style');s.id='ovl-fix9b';s.textContent="html body .ovl-exam-chips,html body #ovlGlassExams{display:flex!important;flex-wrap:wrap!important;overflow-x:visible!important;max-width:100%!important;box-sizing:border-box!important;row-gap:8px!important}html body .ovl-exam-chips button,html body #ovlGlassExams button{flex:0 1 auto!important;max-width:100%!important;white-space:normal!important}";document.body.appendChild(s);
function fixChips(){document.querySelectorAll('.ovl-exam-chips,#ovlGlassExams').forEach(function(c){c.style.setProperty('flex-wrap','wrap','important');c.style.setProperty('overflow-x','visible','important');c.style.setProperty('max-width','100%','important')})}
fixChips();setTimeout(fixChips,600);setTimeout(fixChips,1800);window.addEventListener('resize',fixChips)}catch(e){}})();

/* fix10: remove DESIGN DEMO badge/pill anywhere (live-injected too) */
(function(){try{
function kill(){document.querySelectorAll('body *').forEach(function(el){
 if(el.children.length>2)return;
 var t=(el.textContent||'').trim().replace(/\s+/g,' ').toUpperCase();
 if(t==='DESIGN DEMO'||t==='DESIGN  DEMO'){el.remove();}
});}
kill();setTimeout(kill,300);setTimeout(kill,1000);setTimeout(kill,2500);
if(window.MutationObserver){var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;kill()},200)}).observe(document.body,{childList:true,subtree:true});}
window.addEventListener('hashchange',function(){setTimeout(kill,200)});
}catch(e){}})();

/* fix11: force logo.png in every header (replace OVL text box, any markup)
   + ticker full text no clip (.ovl-ticker was missed by fix9). */
(function(){try{
var s=document.createElement('style');s.id='ovl-fix11';s.textContent="html body .ovl-ticker,html body .ticker,html body .tick,html body .marquee{box-sizing:border-box!important;width:auto!important;max-width:calc(100% - 24px)!important;margin-left:12px!important;margin-right:12px!important;overflow:visible!important;padding-left:14px!important;padding-right:14px!important;text-indent:0!important}html body .ovl-ticker-track,html body .ticker-track,html body .marquee-track{display:flex!important;flex-wrap:wrap!important;width:auto!important;max-width:100%!important;animation:none!important;transform:none!important}html body .ovl-tick-group{display:flex!important;flex-wrap:wrap!important;max-width:100%!important}html body .ovl-tick{white-space:normal!important;overflow:visible!important;max-width:100%!important}html body img[data-ovl-fix11-logo]{display:block!important;width:38px!important;height:38px!important;flex:none!important;visibility:visible!important;opacity:1!important;border-radius:10px!important;object-fit:cover!important}@media(min-width:1100px){html body .ovl-ticker,html body .ticker{max-width:calc(100vw - 264px)!important}}";
document.body.appendChild(s);
function logoSrc(){return /\/live\//.test(location.pathname)?'../logo.png':'logo.png'}
function mkImg(){var i=document.createElement('img');i.src=logoSrc();i.alt='Odisha Virtual Library logo';i.width=38;i.height=38;i.setAttribute('data-ovl-fix11-logo','1');i.onerror=function(){if(i.src.indexOf('icon-512')<0)i.src=i.src.replace('logo.png','icon-512.png')};return i}
function fix11(){
 /* 1) any small leaf 'OVL' box in header/topbar/brand area -> logo img */
 document.querySelectorAll('header *, .bar *, .topbar *, .brand *, .logo-box, .ovl-box').forEach(function(e){
  if(e.tagName==='IMG'||e.children.length)return;
  if((e.textContent||'').trim()!=='OVL')return;
  var r=e.getBoundingClientRect();if(r.width>90||r.height>90)return;
  e.replaceWith(mkImg());
 });
 /* 2) every brand/header img forced to logo.png visible (incl header.top) */
 document.querySelectorAll('.brand img,header img,.bar img').forEach(function(img){
  var src=img.getAttribute('src')||'';
  if(!/logo\.png|icon-512/.test(src)){img.src=logoSrc();img.setAttribute('data-ovl-fix11-logo','1')}
  [['display','block'],['width','38px'],['height','38px'],['visibility','visible'],['opacity','1'],['flex','none'],['border-radius','10px'],['object-fit','cover']].forEach(function(kv){img.style.setProperty(kv[0],kv[1],'important')});
 });
 /* 3) brand with no img at all -> prepend logo */
 document.querySelectorAll('.brand').forEach(function(b){var h=b.closest('header,.bar,.topbar');if(!b.querySelector('img')&&!(h&&h.querySelector('img[data-ovl-fix11-logo]')))b.insertBefore(mkImg(),b.firstChild)});
 document.querySelectorAll('header,.bar,.topbar').forEach(function(h){var imgs=[].filter.call(h.querySelectorAll('img'),function(i){return /logo\.png|icon-512/.test(i.getAttribute('src')||'')||i.hasAttribute('data-ovl-logo')||i.hasAttribute('data-ovl-fix11-logo')});for(var i=0;i<imgs.length-1;i++)imgs[i].remove()});
 /* 4) ticker: no marquee clip, full text wraps */
 document.querySelectorAll('.ovl-ticker,.ticker,.tick,.marquee').forEach(function(el){
  [['box-sizing','border-box'],['width','auto'],['max-width',innerWidth>=1100?'calc(100vw - 264px)':'calc(100% - 24px)'],['margin-left','12px'],['margin-right','12px'],['overflow','visible'],['padding-left','14px'],['padding-right','14px'],['text-indent','0'],['transform','none']].forEach(function(kv){el.style.setProperty(kv[0],kv[1],'important')});
  el.querySelectorAll('.ovl-ticker-track,.ticker-track,.marquee-track,.ovl-tick-group').forEach(function(t){
   [['display','flex'],['flex-wrap','wrap'],['width','auto'],['max-width','100%'],['animation','none'],['transform','none']].forEach(function(kv){t.style.setProperty(kv[0],kv[1],'important')});
  });
  el.querySelectorAll('.ovl-tick,a,span').forEach(function(t){t.style.setProperty('white-space','normal','important');t.style.setProperty('overflow','visible','important')});
 });
}
fix11();setTimeout(fix11,300);setTimeout(fix11,900);setTimeout(fix11,2000);
if(window.MutationObserver){var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;fix11()},250)}).observe(document.body,{childList:true,subtree:true});}
window.addEventListener('resize',fix11);window.addEventListener('hashchange',function(){setTimeout(fix11,200)});
}catch(e){}})();

/* fix12 cumulative ticker dedupe (see theme fix12) */
(function(){try{var s=document.createElement('style');s.id='ovl-fix12';s.textContent='html body .ovl-tick-group[aria-hidden="true"]{display:none!important}';document.body.appendChild(s);}catch(e){}})();

/* fix13: All Batch Combo title — robust exact-title enforcement.
   Why fix8/12 missed live: detector only filled an EMPTY h3 and required all
   five badges + Mastery/Computer/Vocabulary/SI in one article.card; real card
   h3 already carries "All Batch Combo (All Quizzes + Batch)" (so never
   renamed to the exact title) and live first-card shape/tags differ
   (ALL EXAMS/LIVE). Now: match by gate link OR combo bullet OR badge set,
   any card shape, rename/insert exact title, dedupe, keep FREE Demo. */
(function(){try{
var TITLE='All Batch Combo \u2014 SI \u00b7 CUSE \u00b7 ASO \u00b7 PEO';
var s=document.createElement('style');s.id='ovl-fix13';
s.textContent='html body .card h3[data-ovl-fix13-title]{display:block!important;visibility:visible!important;opacity:1!important;flex:1 1 100%!important;white-space:normal!important;overflow:visible!important;position:relative!important;z-index:5!important}';
document.body.appendChild(s);
function dark(){return document.documentElement.getAttribute('data-theme')==='dark'||document.body.classList.contains('dark')||(matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.getAttribute('data-theme')!=='light')}
function isCombo(c){
 var t=(c.textContent||'').replace(/\s+/g,' ');
 if(c.querySelector('[data-gate-batch="all-batch-combo"]'))return true;
 if(/Mastery/.test(t)&&/Vocabulary/.test(t)&&(/All Batch Combo/.test(t)||(/ASO/.test(t)&&/CUSE/.test(t)&&/PEO/.test(t))))return true;
 if(/ALL EXAMS/i.test(t)&&/Mastery/.test(t)&&/Computer/.test(t))return true;
 return false;
}
function fix13(){try{
 var tc=dark()?'#e8eefc':'#14213d',seen=[];
 document.querySelectorAll('#tg article.card,#tg .card,#view article.card,#view .card,main article.card').forEach(function(c){
  if(seen.indexOf(c)>-1||!isCombo(c))return;seen.push(c);
  var heads=[].slice.call(c.querySelectorAll('h3,h2,.tt,.title'));
  var h=heads.filter(function(x){return /All Batch Combo/.test(x.textContent||'')||!(x.textContent||'').trim()})[0]||heads[0];
  if(!h){h=document.createElement('h3');var row=c.querySelector('.row');var top=c.querySelector('.top>div,.top');if(row)row.insertBefore(h,row.firstChild);else if(top)top.insertBefore(h,top.firstChild);else c.insertBefore(h,c.firstChild)}
  heads.forEach(function(x){if(x!==h&&/All Batch Combo/.test(x.textContent||''))x.remove()});
  if((h.textContent||'').trim()!==TITLE)h.textContent=TITLE;
  h.setAttribute('data-ovl-fix13-title','1');h.setAttribute('data-ovl-fix8-title','1');
  var row=h.closest?h.closest('.row'):null;if(row){row.style.setProperty('display','flex','important');row.style.setProperty('flex-wrap','wrap','important');row.style.setProperty('row-gap','8px','important');row.style.setProperty('overflow','visible','important')}
  [['color',tc],['-webkit-text-fill-color',tc],['background','transparent'],['opacity','1'],['visibility','visible'],['display','block'],['flex','1 1 100%'],['min-width','0'],['width','auto'],['max-width','100%'],['height','auto'],['max-height','none'],['overflow','visible'],['white-space','normal'],['text-overflow','clip'],['position','relative'],['z-index','5'],['font-size','16px'],['line-height','1.35'],['text-indent','0'],['clip-path','none'],['filter','none'],['transform','none']].forEach(function(kv){h.style.setProperty(kv[0],kv[1],'important')});
 });
}catch(e){}}
fix13();setTimeout(fix13,300);setTimeout(fix13,900);setTimeout(fix13,1800);setTimeout(fix13,3000);
if(window.MutationObserver){var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;fix13()},200)}).observe(document.body,{childList:true,subtree:true})}
window.addEventListener('hashchange',function(){setTimeout(fix13,150);setTimeout(fix13,700)});
document.addEventListener('click',function(){setTimeout(fix13,150);setTimeout(fix13,700)},true);
}catch(e){}})();

/* fix14: home All in One card blank/missing.
   Root cause: index home-organizer adds .ovl-hide to the All in One .promo
   (display:none!important), home Test Series slice P.slice(0,6) excludes
   product aio (7th) and freeApps() excludes it (price not in its list), so
   home had no visible/clickable All in One card. #tests card was fine.
   Fix: unhide + repair that promo (title/subtitle/price, gated Open link,
   FREE Demo link), idempotent, re-applied on mutation/hash/click. */
(function(){try{
var s=document.createElement('style');s.id='ovl-fix14';
s.textContent='html body #view>.promo.ovl-fix14-aio{display:flex!important;visibility:visible!important;opacity:1!important;align-items:center!important;gap:12px!important;flex-wrap:wrap!important}'
+'html body #view>.promo.ovl-fix14-aio b,html body #view>.promo.ovl-fix14-aio p{display:block!important;visibility:visible!important;opacity:1!important;white-space:normal!important;overflow:visible!important}'
+'html body #view>.promo.ovl-fix14-aio .btn{display:inline-flex!important;visibility:visible!important;opacity:1!important}'
+'@media(max-width:560px){html body #view>.promo.ovl-fix14-aio>div{flex:1 1 calc(100% - 76px)!important;min-width:200px!important}html body #view>.promo.ovl-fix14-aio .btn{flex:1 1 40%!important;justify-content:center!important}}';
document.body.appendChild(s);
function fix14(){try{
 document.querySelectorAll('#view>.promo,#view .promo').forEach(function(c){
  var link=c.querySelector('a[href*="all-in-one-11557-mcq.html"]');
  var t=(c.textContent||'').replace(/\s+/g,' ');
  if(!link&&!/All in One \u2014 11,557/.test(t))return;
  if(c.classList.contains('ovl-hide'))c.classList.remove('ovl-hide');
  if(!c.classList.contains('ovl-fix14-aio'))c.classList.add('ovl-fix14-aio');
  var b=c.querySelector('b'); if(b&&!/All in One/.test(b.textContent))b.textContent='All in One \u2014 11,557 MCQ';
  var p=c.querySelector('p'); if(p&&!/\u20b999/.test(p.textContent))p.textContent='Odia \u00b7 GK/GS \u00b7 Maths \u00b7 Reasoning \u00b7 English \u00b7 Computer \u2014 \u20b999 \u00b7 \ud83d\udd12 PAID';
  if(!link){link=document.createElement('a');link.className='btn gd';link.href='all-in-one-11557-mcq.html';link.textContent='Open';c.appendChild(link)}
  if(link.getAttribute('data-gate-batch')!=='all-in-one')link.setAttribute('data-gate-batch','all-in-one');
  if(!c.querySelector('a[href*="all-in-one-demo.html"]')){
   var d=document.createElement('a');d.className='btn o';d.href='all-in-one-demo.html';d.textContent='FREE Demo';
   d.style.cssText='background:#1e7b34;color:#fff;border-color:#1e7b34';
   c.appendChild(d);
  }
 });
 /* guard: #tests All in One card title visible (blank-logo report) */
 document.querySelectorAll('#view article.card').forEach(function(c){
  if(!c.querySelector('[data-gate-batch="all-in-one"]'))return;
  var h=c.querySelector('h3'); if(!h)return;
  if(!(h.textContent||'').trim())h.textContent='All in One \u2014 11,557 MCQ';
  h.style.setProperty('display','block','important');h.style.setProperty('visibility','visible','important');h.style.setProperty('opacity','1','important');
 });
}catch(e){}}
fix14();setTimeout(fix14,300);setTimeout(fix14,900);setTimeout(fix14,1800);setTimeout(fix14,3000);
if(window.MutationObserver){var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;fix14()},200)}).observe(document.body,{childList:true,subtree:true})}
window.addEventListener('hashchange',function(){setTimeout(fix14,150);setTimeout(fix14,700)});
document.addEventListener('click',function(){setTimeout(fix14,150);setTimeout(fix14,700)},true);
}catch(e){}})();

/* fix16 Round2: ticker trim 5 unique, sticky time logic, meta inject */
(function(){try{
function istNow(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}))}
function fix16(){
 /* ticker max 5 unique per group */
 document.querySelectorAll('.ovl-tick-group').forEach(function(g){
  var seen={},items=[].slice.call(g.children);
  items.forEach(function(it){var k=(it.textContent||'').trim();if(seen[k]){it.remove()}else seen[k]=1});
  [].slice.call(g.children).slice(5).forEach(function(it){it.remove()});
 });
 var tr=document.querySelector('.ovl-ticker-track');
 if(tr&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  tr.style.setProperty('animation-name','ovlTicker16','important');
  tr.style.setProperty('animation-duration','30s','important');
  tr.style.setProperty('animation-timing-function','linear','important');
  tr.style.setProperty('animation-iteration-count','infinite','important');
  tr.style.setProperty('flex-wrap','nowrap','important');tr.style.setProperty('width','max-content','important');
 }
 /* sticky */
 var b=document.getElementById('ovlP3Sticky');
 var today=istNow(),key='ovl_p3_sticky_off_'+today.getFullYear()+'-'+(today.getMonth()+1)+'-'+today.getDate();
 var closed=false;try{closed=!!localStorage.getItem(key)}catch(e){}
 var regEnd=new Date('2026-12-20T09:00:00+05:30'),resEnd=new Date('2026-12-20T18:30:00+05:30'),now=new Date();
 if(b){
  if(closed||now>resEnd){b.style.display='none';document.body.classList.remove('ovl-fix16-sticky')}
  else{
   var a=b.querySelector('.ovl-p3-sq');
   if(a){a.textContent=now<regEnd?'\ud83c\udfc6 Live Test FREE \u00b7 Register \u25b8':'\ud83c\udfc6 Live Test result 6 PM \u25b8';
    if(a.tagName==='A')a.href='live/aso-mock01.html';}
   var c=b.querySelector('.ovl-p3-sc');if(c)c.remove();
   var x=b.querySelector('.ovl-p3-sx');
   if(x&&!x.dataset.fix16){x.dataset.fix16='1';x.onclick=function(){b.remove();try{localStorage.setItem(key,'1')}catch(e){};document.body.classList.remove('ovl-fix16-sticky')}}
   document.body.classList.add('ovl-fix16-sticky');
  }
 }
 /* generic meta description if missing (batch players etc) */
 if(!document.querySelector('meta[name="description"]')){
  var m=document.createElement('meta');m.name='description';
  m.content='Odisha Virtual Library (OVL) exam practice MCQ with answers and explanations for Odisha government job aspirants.';
  document.head.appendChild(m);
 }
}
fix16();setTimeout(fix16,400);setTimeout(fix16,1200);setInterval(fix16,60000);
if(window.MutationObserver){var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;fix16()},250)}).observe(document.body,{childList:true,subtree:true})}
}catch(e){}})();

/* fix18: same Play-mode title-wrapper guard injected by JS (cache safety if
   theme.css is stale). CSS-only, no mutation loop with play clean(). */
(function(){try{var s=document.createElement('style');s.id='ovl-fix18';
s.textContent='body.ovl-play-mode #view article.card .top,body.ovl-play-mode #tg article.card .top{display:flex!important;visibility:visible!important;opacity:1!important}'
+'body.ovl-play-mode #view article.card .top>div,body.ovl-play-mode #tg article.card .top>div{display:block!important;visibility:visible!important;opacity:1!important;flex:1 1 auto!important;min-width:0!important}'
+'body.ovl-play-mode #view article.card .row,body.ovl-play-mode #tg article.card .row{display:flex!important;visibility:visible!important;opacity:1!important;flex-wrap:wrap!important}'
+'body.ovl-play-mode #view article.card h3,body.ovl-play-mode #tg article.card h3{display:block!important;visibility:visible!important;opacity:1!important}'
+'body.ovl-play-mode #view article.card .meta,body.ovl-play-mode #tg article.card .meta{display:block!important;visibility:visible!important;opacity:1!important}'
+'body.ovl-play-mode #view article.card .tag,body.ovl-play-mode #tg article.card .tag{display:none!important}'
+'body.ovl-play-mode #view .promo>div{display:block!important;visibility:visible!important;opacity:1!important}'
+'body.ovl-play-mode #view .promo b{display:block!important;visibility:visible!important;opacity:1!important}';
(document.body||document.documentElement).appendChild(s);}catch(e){}})();

/* fix17: SSB batch FREE (Tapas order 2026-12-20) — ungate SSB only */
(function(){try{
function fix17(){
 /* day cards + any link to ssb-day files: remove gate */
 document.querySelectorAll('a[href*="batch/ssb-day"]').forEach(function(a){
  a.removeAttribute('data-gate-batch');a.removeAttribute('data-ovl-temp-gate');a.removeAttribute('data-ovl-pay-param');
  if(a.style.display==='none')a.style.display='';
 });
 /* batch head when SSB selected */
 document.querySelectorAll('.bhead').forEach(function(h){
  if(!/SSB Junior Assistant/.test(h.textContent||''))return;
  h.querySelectorAll('.lk').forEach(function(e){e.textContent='🆓 FREE Batch';e.style.background='#16a34a';e.style.color='#fff'});
  h.querySelectorAll('a[data-gate-batch],a[data-open-batch="ssb"]').forEach(function(a){
   a.removeAttribute('data-gate-batch');a.removeAttribute('data-open-batch');
   a.href='batch/ssb-day51.html';a.textContent='🆓 Open FREE — Start Day 51 ▸';
  });
 });
 /* batch selector chips/cards mentioning SSB: FREE label, no price/lock text */
 document.querySelectorAll('button,a,div').forEach(function(e){
  if(e.children.length>3)return;
  var t=(e.textContent||'').trim();
  if(/^SSB$/.test(t)||/SSB Junior Assistant Batch/.test(t)){
   e.querySelectorAll('*').forEach(function(c){if(/🔒|PAID|₹/.test(c.textContent||'')&&c.children.length===0)c.textContent='🆓 FREE'});
  }
 });
}
fix17();setTimeout(fix17,300);setTimeout(fix17,900);
if(window.MutationObserver){var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;fix17()},200)}).observe(document.body,{childList:true,subtree:true})}
window.addEventListener('hashchange',function(){setTimeout(fix17,150);setTimeout(fix17,700)});
document.addEventListener('click',function(){setTimeout(fix17,150);setTimeout(fix17,700)},true);
}catch(e){}})();

/* fix17b: SSB free navigation — bypass batch/ gate intercept for ssb-day only */
(function(){try{
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[href*="batch/ssb-day"]'):null;
 if(!a)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 location.href=a.getAttribute('href');
},true);
}catch(e){}})();

/* fix20 popup: data-driven from data/popup.json (title,lines,link,startDate,endDate);
   home only, once per day per device (close or Watch), never over exam/payment/gate. */
(function(){try{
 var KEY='ovl_popup_';
 function today(){try{return new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})}catch(e){return new Date().toISOString().slice(0,10)}}
 function dismissed(id){try{return localStorage.getItem(KEY+id+'_'+today())==='1'}catch(e){return false}}
 function dismiss(id){try{localStorage.setItem(KEY+id+'_'+today(),'1')}catch(e){}var p=document.getElementById('ovlSiMarathonPop');if(p)p.remove()}
 function isHome(){var f=(location.pathname.split('/').pop()||'index.html');var h=location.hash||'';return (f===''||f==='index.html')&&(h===''||h==='#home')}
 function blocked(){
  if(document.body.classList.contains('exam-on'))return true;
  var sels=['#ovlProfileModal','.ovl-unlock-panel','.ovl-pay-modal','[id*="UnlockModal"]','[id*="PayModal"]','[class*="gate-modal"]','[role="dialog"][aria-modal="true"]'];
  for(var i=0;i<sels.length;i++){var e=document.querySelector(sels[i]);if(!e)continue;var cs=getComputedStyle(e),r=e.getBoundingClientRect();if(cs.display!=='none'&&cs.visibility!=='hidden'&&cs.opacity!=='0'&&r.width>0&&r.height>0)return true}
  return false;
 }
 var CFG=null;
 function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function show(){
  if(!CFG||!isHome()||dismissed(CFG.id||'popup')||blocked()||document.getElementById('ovlSiMarathonPop'))return;
  var t=today();if(CFG.startDate&&t<CFG.startDate)return;if(CFG.endDate&&t>CFG.endDate)return;
  var p=document.createElement('div');p.id='ovlSiMarathonPop';p.setAttribute('role','complementary');p.setAttribute('aria-label',CFG.title||'OVL update');
  p.innerHTML='<button type="button" class="ovl-si-x" aria-label="Close">✕</button>'
   +'<div class="ovl-si-kick">'+esc(CFG.kicker||'')+'</div>'
   +'<h2>'+esc(CFG.title||'')+'</h2>'
   +'<p>'+(CFG.lines||[]).map(esc).join('<br>')+'</p>'
   +'<a class="ovl-si-watch" href="'+esc(CFG.link)+'" target="_blank" rel="noopener">▶ '+esc(CFG.cta||'Watch Now')+'</a>';
  p.querySelector('.ovl-si-x').onclick=function(){dismiss(CFG.id||'popup')};
  p.querySelector('.ovl-si-watch').addEventListener('click',function(){setTimeout(function(){dismiss(CFG.id||'popup')},300)});
  document.body.appendChild(p);
 }
 function tick(){if(!isHome()||blocked()){var p=document.getElementById('ovlSiMarathonPop');if(p)p.remove();return}show()}
 fetch('data/popup.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){CFG=d;tick()}).catch(function(){});
 setInterval(tick,3000);
 window.addEventListener('hashchange',function(){setTimeout(tick,200)});
}catch(e){}})();
