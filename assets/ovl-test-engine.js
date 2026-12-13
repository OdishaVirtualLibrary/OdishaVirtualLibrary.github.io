/* OVL Test Engine v2 staging — instructions → exam → result, one interface for all tests */
(function(){let T,flat=[],cur=0,ans={},mark={},visited={},sec=0,timer=null,left=0,started=0,lang="en";
const $=s=>document.querySelector(s);
function save(){localStorage.setItem("ovl_test_"+T.testId,JSON.stringify({ans,mark,visited,cur,left}))}
function load(){try{return JSON.parse(localStorage.getItem("ovl_test_"+T.testId))}catch(e){return null}}
window.OVLTest={async start(url,el){T=await(await fetch(url)).json();flat=[];
 T.sections.forEach((s,si)=>s.questions.forEach(q=>flat.push({...q,sec:si,secName:s.name})));
 el.innerHTML=`<div class="card"><span class="badge">${T.exam}</span><h1>${T.title}</h1>
 <p>${flat.length} Questions · ${flat.length*T.marksCorrect} Marks · ${T.durationMin} Minutes · −${T.marksWrong} per wrong</p>
 <h3>Instructions / ନିର୍ଦ୍ଦେଶ</h3><ul><li>Timer starts on Start. Auto-submit when time ends.</li>
 <li>Mark for Review, Clear Response, Save & Next available. Palette shows answered/marked.</li>
 <li>Answers auto-save — refresh resumes the test.</li></ul>
 <label><input type="checkbox" id="ovlAgree"> ମୁଁ ସମସ୍ତ ନିର୍ଦ୍ଦେଶ ପଢ଼ିଛି / I have read the instructions.</label>
 <div class="actions"><button class="btn gold" id="ovlStart" disabled>Start Test</button></div></div>`;
 $("#ovlAgree").onchange=e=>$("#ovlStart").disabled=!e.target.checked;
 $("#ovlStart").onclick=()=>exam(el)},
 };
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function exam(el){const saved=load();if(saved){ans=saved.ans||{};mark=saved.mark||{};visited=saved.visited||{};cur=saved.cur||0;left=saved.left||T.durationMin*60}else left=T.durationMin*60;
 started=Date.now();
 el.innerHTML=`<div class="ovl-top"><span class="title">${T.title}</span><span class="ovl-timer" id="ovlTimer"></span>
 <button class="btn gold" id="ovlPalBtn">▦ Palette</button><button class="btn" id="ovlSubmit" style="background:#fff;color:var(--maroon)">Submit</button></div>
 <div class="ovl-wrap"><div class="tabs" id="ovlTabs"></div><div id="ovlQ"></div></div>
 <div class="palette" id="ovlPal"><div class="palette-box"><h3>Question Palette</h3><div id="ovlCounts"></div>
 <div class="pgrid" id="ovlGrid"></div><div class="legend">
 <div><span class="dot" style="background:var(--grey)"></span>Not visited</div>
 <div><span class="dot" style="background:var(--red)"></span>Not answered</div>
 <div><span class="dot" style="background:var(--green)"></span>Answered</div>
 <div><span class="dot" style="background:var(--purple)"></span>Marked for review</div></div>
 <button class="btn ghost" id="ovlPalClose">Close</button></div></div>
 <div class="modal" id="ovlConfirm"><div class="modal-box"><h3>Submit test?</h3><div id="ovlSummary"></div>
 <div class="actions"><button class="btn ghost" id="ovlCancel">Continue</button><button class="btn" id="ovlYes">Submit</button></div></div></div>`;
 const tabs=$("#ovlTabs");T.sections.forEach((s,i)=>{const b=document.createElement("button");b.className="tab"+(i===sec?" on":"");b.textContent=s.name;
  b.onclick=()=>{sec=i;cur=flat.findIndex(q=>q.sec===i);render(el)};tabs.appendChild(b)});
 $("#ovlPalBtn").onclick=()=>{palette();$("#ovlPal").classList.add("open")};
 $("#ovlPalClose").onclick=()=>$("#ovlPal").classList.remove("open");
 $("#ovlSubmit").onclick=()=>{$("#ovlSummary").innerHTML=summary();$("#ovlConfirm").classList.add("open")};
 $("#ovlCancel").onclick=()=>$("#ovlConfirm").classList.remove("open");
 $("#ovlYes").onclick=()=>result(el);
 timer=setInterval(()=>{left--;const t=$("#ovlTimer");if(t){t.textContent=fmt(Math.max(left,0));t.classList.toggle("danger",left<=300)}
  if(left%5===0)save();if(left<=0){clearInterval(timer);result(el)}},1000);
 $("#ovlTimer").textContent=fmt(left);render(el)}
function counts(){let a=0,m=0,v=0;flat.forEach((q,i)=>{if(ans[i]!==undefined)a++;if(mark[i])m++;if(visited[i])v++});
 return{answered:a,marked:m,notAnswered:v-a,notVisited:flat.length-v}}
function summary(){const c=counts();return `<table><tr><td>Answered</td><td>${c.answered}</td></tr>
 <tr><td>Not answered</td><td>${c.notAnswered}</td></tr><tr><td>Marked</td><td>${c.marked}</td></tr>
 <tr><td>Not visited</td><td>${c.notVisited}</td></tr></table>`}
function palette(){$("#ovlCounts").innerHTML=summary();const g=$("#ovlGrid");g.innerHTML="";
 flat.forEach((q,i)=>{const b=document.createElement("button");b.textContent=i+1;
  b.className="pnum"+(ans[i]!==undefined&&mark[i]?" ansmark":mark[i]?" mark":ans[i]!==undefined?" ans":visited[i]?" notans":"");
  b.onclick=()=>{cur=i;sec=q.sec;$("#ovlPal").classList.remove("open");render(document.querySelector("#ovlApp")||document.body)};g.appendChild(b)})}
function render(el){visited[cur]=1;const q=flat[cur];sec=q.sec;
 document.querySelectorAll(".tab").forEach((t,i)=>t.classList.toggle("on",i===sec));
 const opts=(q.options[lang]||q.options.en).map((o,i)=>`<button class="opt${ans[cur]===i?" sel":""}" data-i="${i}">${"ABCD"[i]}. ${o}</button>`).join("");
 $("#ovlQ").innerHTML=`<div class="card"><span class="badge">Q ${cur+1} / ${flat.length}</span>
 <span class="badge">+${T.marksCorrect} / −${T.marksWrong}</span><h2>${q.q[lang]||q.q.en}</h2>${opts}
 <div class="actions"><button class="btn ghost" id="ovlPrev">Previous</button>
 <button class="btn ghost" id="ovlClear">Clear Response</button>
 <button class="btn" id="ovlMark">Mark for Review & Next</button>
 <button class="btn gold" id="ovlNext">Save & Next</button></div></div>`;
 document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ans[cur]=+b.dataset.i;save();render(el)});
 $("#ovlPrev").onclick=()=>{if(cur>0)cur--;save();render(el)};
 $("#ovlClear").onclick=()=>{delete ans[cur];save();render(el)};
 $("#ovlMark").onclick=()=>{mark[cur]=1;if(cur<flat.length-1)cur++;save();render(el)};
 $("#ovlNext").onclick=()=>{if(cur<flat.length-1)cur++;save();render(el)};save()}
function result(el){clearInterval(timer);localStorage.removeItem("ovl_test_"+T.testId);
 let correct=0,wrong=0,skipped=0;flat.forEach((q,i)=>{if(ans[i]===undefined)skipped++;else if(ans[i]===q.answer)correct++;else wrong++});
 const score=(correct*T.marksCorrect-wrong*T.marksWrong).toFixed(2);
 const acc=(correct+wrong)?Math.round(correct/(correct+wrong)*100):0;
 const secs=T.sections.map((s,si)=>{let c=0,w=0,sk=0;flat.forEach((q,i)=>{if(q.sec!==si)return;
   if(ans[i]===undefined)sk++;else if(ans[i]===q.answer)c++;else w++});
  return `<tr><td>${s.name}</td><td>${c}</td><td>${w}</td><td>${sk}</td></tr>`}).join("");
 const sols=flat.map((q,i)=>{const st=ans[i]===undefined?"skipped":ans[i]===q.answer?"correct":"wrong";
  return `<div class="card sol" data-st="${st}" data-mark="${mark[i]?1:0}"><b>Q${i+1}.</b> ${q.q.en}
  ${(q.options.en).map((o,j)=>`<div class="opt${j===q.answer?" correct":j===ans[i]?" wrong":""}">${"ABCD"[j]}. ${o}</div>`).join("")}
  <p>${(q.explanation&&(q.explanation.en||q.explanation))||""}</p></div>`}).join("");
 el.innerHTML=`<div class="ovl-wrap"><div class="card"><h1>Result — ${T.title}</h1>
 <p style="font-size:22px"><b>Score: ${score}</b> · Correct ${correct} · Wrong ${wrong} · Skipped ${skipped} · Accuracy ${acc}%</p>
 <table><tr><th>Section</th><th>Correct</th><th>Wrong</th><th>Skipped</th></tr>${secs}</table>
 <div class="tabs">${["all","correct","wrong","skipped","marked"].map(f=>`<button class="tab" data-f="${f}">${f}</button>`).join("")}</div>
 <div class="actions no-print"><button class="btn" onclick="location.reload()">Reattempt</button>
 <button class="btn gold" onclick="window.print()">Download PDF</button>
 <a class="btn ghost" style="text-align:center;text-decoration:none" href="https://t.me/share/url?url=https://odishavirtuallibrary.in&text=I scored ${score} in ${encodeURIComponent(T.title)} on OVL">Share on Telegram</a></div>
 <p>More tests: Telegram @Target_ASO · Contact @bunnytapas</p></div>${sols}</div>`;
 document.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{const f=b.dataset.f;
  document.querySelectorAll(".sol").forEach(s=>s.style.display=(f==="all"||s.dataset.st===f||(f==="marked"&&s.dataset.mark==="1"))?"":"none")})}
})();
