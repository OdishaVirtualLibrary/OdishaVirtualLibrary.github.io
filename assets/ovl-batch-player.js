/* OVL merged thin batch player (2026-12-19): phase1 day/mock pages auto-run via
   window.OVL_BATCH_CFG; phase2 PEO/Fresher/Set100 pages call window.OVL_BATCH_PLAYER(cfg).
   Upload THIS file as assets/ovl-batch-player.js instead of either phase copy. */
/* OVL thin batch player (2026-12-19 phase1 ASO/SI/CUSE encrypted bundles).
   Full questions live only in assets/<batch>-batch-enc.js (AES-256-GCM/gzip,
   ws2 pattern). This page carries a plain 30Q demo from the first set; the
   full set decrypts after verified unlock via assets/ovl-enc-unlock.js
   (OVL_ENC_BOOT -> worker /content-code device-masked content code, or a
   pasted code). Fake localStorage / fake code cannot decrypt (GCM fails). */
(function(){
"use strict";
if(!window.OVL_BATCH_CFG)return;
var cfg=window.OVL_BATCH_CFG;
var params=new URLSearchParams(location.search);
var file=(location.pathname.split("/").pop()||"").toLowerCase();
var currentSet=params.get("set")||cfg.set||file;
var unlockedData=null,score={done:0,right:0};
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function rich(s){ /* own OVL content; mock-variant questions carry HTML */
  return String(s==null?"":s).replace(/<script[\s\S]*?<\/script>/gi,"")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi,"");}
function setMeta(f){for(var i=0;i<(cfg.sets||[]).length;i++)
  if(cfg.sets[i].file===f)return cfg.sets[i];return null}
function renderQuestions(sections,isDemo){
  var host=$("ovlQuestions");host.innerHTML="";score={done:0,right:0};updateScore();
  var n=0;
  sections.forEach(function(sec){
    var h=document.createElement("h2");h.className="sec";h.textContent=sec.title||"Questions";
    if(sec.subtitle)h.textContent+=" — "+sec.subtitle;
    host.appendChild(h);
    (sec.questions||[]).forEach(function(q){
      n++;
      var card=document.createElement("section");card.className="qcard";
      var htmlQ='<div class="qhead"><span class="qnum">Q'+n+'</span>'
        +(q.topic?'<span class="topic">'+esc(q.topic)+'</span>':"")
        +(isDemo?'<span class="demo">FREE Demo</span>':"")+'</div>';
      if(q.passage)htmlQ+='<div class="passage">'+rich(q.passage)+'</div>';
      htmlQ+='<div class="qtext">'+rich(q.q)+'</div><div class="opts">';
      (q.options||[]).forEach(function(o,i){
        htmlQ+='<button type="button" class="opt" data-i="'+i+'"><b>'
          +"ABCDE"[i]+'.</b> '+rich(o)+'</button>';});
      htmlQ+='</div><div class="expl" hidden></div>';
      card.innerHTML=htmlQ;
      var answered=false;
      card.querySelectorAll(".opt").forEach(function(btn){
        btn.onclick=function(){
          if(answered)return;answered=true;
          var i=+btn.getAttribute("data-i"),ok=i===q.answer;
          score.done++;if(ok)score.right++;updateScore();
          card.querySelectorAll(".opt").forEach(function(b,j){
            b.disabled=true;
            if(j===q.answer)b.classList.add("right");
            else if(j===i)b.classList.add("wrong");});
          var ex=card.querySelector(".expl");ex.hidden=false;
          ex.innerHTML=(ok?"✅ Correct. ":"❌ Wrong. Correct answer: <b>"
            +"ABCDE"[q.answer]+". "+rich((q.options||[])[q.answer])+"</b>. ")
            +(q.explanation?rich(q.explanation):"");
        };});
      host.appendChild(card);
    });
  });
  if(!n)host.innerHTML='<p class="empty">No questions in this set.</p>';
}
function updateScore(){var el=$("ovlScore");
  if(el)el.textContent=score.done?("Score: "+score.right+" / "+score.done+" attempted"):"";}
function showSet(f){
  currentSet=f;
  var meta=setMeta(f);
  $("ovlTitle").textContent=(meta?meta.title:cfg.label)+" | Odisha Virtual Library";
  document.title=$("ovlTitle").textContent;
  var sel=$("ovlSetSel");if(sel)sel.value=f;
  if(unlockedData){
    var set=null;
    (unlockedData.sets||[]).forEach(function(s){if(s.file===f)set=s});
    if(set){$("ovlDemoNote").hidden=true;renderQuestions(set.sections,false);return;}
    $("ovlDemoNote").hidden=false;
    $("ovlDemoNote").textContent="Set not found in bundle: "+f;
  }
  /* locked: plain demo = first 30Q of first set */
  $("ovlDemoNote").hidden=false;
  $("ovlDemoNote").textContent="🔒 FREE Demo — first 30 questions of "
    +((cfg.demo&&cfg.demo.title)||"the first set")
    +". Full set unlocks after verified payment for "+cfg.label+".";
  if(cfg.demo)renderQuestions([{title:cfg.demo.title,questions:cfg.demo.questions}],true);
}
function buildSelector(){
  var sel=$("ovlSetSel");if(!sel)return;
  sel.innerHTML="";
  (cfg.sets||[]).forEach(function(s){
    var o=document.createElement("option");o.value=s.file;
    o.textContent=s.title+" ("+s.count+"Q)";sel.appendChild(o);});
  sel.onchange=function(){showSet(sel.value);
    try{history.replaceState(null,"","?set="+encodeURIComponent(sel.value))}catch(e){}};
}
document.addEventListener("DOMContentLoaded",function(){
  buildSelector();showSet(currentSet);
  if(window.OVL_ENC_BOOT){
    OVL_ENC_BOOT({batchId:cfg.batchId,combos:["combo-all","combined-fresher"],
      bind:cfg.bind,asset:"../assets/"+cfg.asset+"?v="+cfg.ver,global:cfg.global,
      demoText:"FREE Demo — first 30 MCQs open below. Full "+cfg.label
        +" unlocks after verified payment (combo unlock bhi chalega).",
      onUnlock:function(d){unlockedData=d;showSet(currentSet);}});
  }
});
})();

/* OVL thin batch player (2026-12-19 encrypted bundles phase2: PEO / Combined
   Fresher / Set100 ASO-SI-OSSSC). Full questions live only in the encrypted
   bundle asset; this page shows a FREE 30Q demo (shared demo asset) until
   OVL_ENC_BOOT verifies an unlock/combo code and decrypts the bundle. */
(function(){
"use strict";
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
 if(text!=null)e.textContent=text;return e}
function norm(q){return{q:q.q||"",o:q.o||q.options||[],
 a:(q.a!=null?q.a:q.answer),e:q.e||q.explanation||"",img:q.img||"",
 topic:q.topic||"",source:q.source||""}}
function renderQuestions(host,qs,meta){
 host.innerHTML="";var answered={},correct=0,attempted=0;
 var bar=el("div","ovlb-bar");
 var score=el("span","ovlb-score","Attempted 0 / "+qs.length);
 var submit=el("button","ovlb-submit","Submit Test");submit.type="button";
 bar.appendChild(score);bar.appendChild(submit);host.appendChild(bar);
 var result=el("div","ovlb-result");result.style.display="none";host.appendChild(result);
 qs.forEach(function(raw,qi){var q=norm(raw);
  var card=el("div","ovlb-q");
  card.appendChild(el("div","ovlb-qt","Q"+(qi+1)+". "+q.q));
  if(q.img&&/^data:image\//.test(q.img)){var im=document.createElement("img");
   im.src=q.img;im.alt="";im.className="ovlb-img";card.appendChild(im)}
  var exp=el("div","ovlb-exp");exp.style.display="none";
  q.o.forEach(function(opt,oi){
   var b=el("button","ovlb-opt",String.fromCharCode(65+oi)+". "+opt);b.type="button";
   b.onclick=function(){if(answered[qi]!=null)return;answered[qi]=oi;attempted++;
    var ok=(oi===q.a);if(ok)correct++;
    card.querySelectorAll(".ovlb-opt").forEach(function(x,xi){
     x.disabled=true;
     if(xi===q.a)x.classList.add("ok");else if(xi===oi)x.classList.add("no")});
    exp.style.display="block";
    exp.textContent=(ok?"✅ Correct. ":"❌ Wrong. Correct answer: "+
     String.fromCharCode(65+q.a)+". "+(q.o[q.a]||"")+" ")+(q.e||"");
    score.textContent="Attempted "+attempted+" / "+qs.length;};
   card.appendChild(b)});
  card.appendChild(exp);host.appendChild(card)});
 submit.onclick=function(){
  var neg=(meta&&meta.negative)||0,per=(meta&&meta.correct)||1;
  var wrong=attempted-correct,marks=correct*per-wrong*neg;
  result.style.display="block";
  result.textContent="🏆 Result: "+correct+" correct, "+wrong+" wrong, "+
   (qs.length-attempted)+" not attempted · Score "+marks+
   (neg?" (+"+per+" / −"+neg+")":"")+" / "+(qs.length*per);
  result.scrollIntoView({behavior:"smooth"})};
}
window.OVL_BATCH_PLAYER=function(cfg){
 var host=document.getElementById("ovlbApp");
 var title=document.getElementById("ovlbTitle");
 if(title&&cfg.title)title.textContent=cfg.title;
 function showDemo(){
  var demo=window[cfg.demoGlobal]||[];
  host.innerHTML="";
  var h=el("div","ovlb-demohead","🎁 FREE Demo — "+demo.length+
   " sample questions. Full "+cfg.label+" unlock ke baad khulega.");
  host.appendChild(h);
  var inner=el("div");host.appendChild(inner);
  if(demo.length)renderQuestions(inner,demo,null);
  else inner.appendChild(el("p",null,"Demo loading… page refresh karo."));
 }
 function showFull(data){
  var entry=data&&data.files&&data.files[cfg.file];
  host.innerHTML="";
  if(!entry){host.appendChild(el("p",null,
   "✅ Unlock verified, lekin ye set bundle me nahi mila. Page refresh karo; phir bhi na khule to Device ID Telegram @bunnytapas par bhejo."));
   return}
  if(title&&entry.title)title.textContent=entry.title;
  if(entry.kind==="fresher"&&entry.sections){
   var tabs=el("div","ovlb-tabs");host.appendChild(tabs);
   var inner=el("div");host.appendChild(inner);
   entry.sections.forEach(function(sec,si){
    var b=el("button","ovlb-tab",sec.title+" ("+sec.questions.length+"Q)");
    b.type="button";
    b.onclick=function(){tabs.querySelectorAll(".ovlb-tab").forEach(function(x){
      x.classList.remove("on")});b.classList.add("on");
     renderQuestions(inner,sec.questions,sec)};
    tabs.appendChild(b);if(si===0)b.click()});
  }else{
   renderQuestions(host,entry.questions||[],null);
  }
 }
 /* demo asset (plain 30Q, shared per product) */
 var sc=document.createElement("script");sc.src=cfg.demoAsset;
 sc.onload=showDemo;sc.onerror=showDemo;document.head.appendChild(sc);
 if(window.OVL_ENC_BOOT){
  window.OVL_ENC_BOOT({batchId:cfg.batchId,combos:cfg.combos||[],bind:cfg.bind,
   asset:cfg.asset,global:cfg.global,payBase:"../",
   demoText:"FREE Demo — 30 sample questions open below. Full "+cfg.label+
    " verified unlock ke baad khulega.",
   onUnlock:showFull});
 }
};
})();

/* Interface layer loader (2026-12-25): skin+palette only */
(function(){var s=document.createElement("script");s.src="../assets/ovl-interface.js?v=1";document.head.appendChild(s);})();
