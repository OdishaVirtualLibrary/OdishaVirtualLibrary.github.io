/* OVL exam interface layer 2026-12-25 (Tapas order: sabu re apply).
   Interface ONLY: questions, timers, scoring, registration, leaderboard,
   paid gate, unlock and results are untouched. Chooser shows first time
   only; choice remembered; small toggle afterwards. */
(function(){
"use strict";
if(window.__ovlIface)return;window.__ovlIface=1;
var mode="";try{mode=localStorage.getItem("ovl_iface_mode")||""}catch(e){}
var css=[
".ovl-iface-bar{position:fixed;right:10px;bottom:10px;z-index:99990;display:flex;gap:6px}",
".ovl-iface-bar button{border:0;border-radius:999px;padding:8px 12px;font:700 12px system-ui;cursor:pointer;background:#1d4ed8;color:#fff;box-shadow:0 4px 14px #0004}",
".ovl-iface-modal{position:fixed;inset:0;z-index:99999;background:#000a;display:flex;align-items:center;justify-content:center;padding:14px}",
".ovl-iface-box{background:#fff;color:#111827;max-width:720px;width:100%;max-height:calc(100dvh - 28px);overflow:auto;border-radius:18px;padding:20px;font-family:system-ui}",
".ovl-iface-box h2{margin:0 0 6px}.ovl-iface-choice{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}@media(max-width:560px){.ovl-iface-choice{grid-template-columns:1fr}}",
".ovl-iface-pick{border:3px solid #cbd5e1;border-radius:14px;padding:16px;cursor:pointer;background:#f8fafc}.ovl-iface-pick.on{border-color:#2563eb;background:#eff6ff}",
".ovl-iface-start{width:100%;border:0;border-radius:12px;padding:14px;background:#2563eb;color:#fff;font:800 16px system-ui;cursor:pointer}",
/* TCS pattern skin */
"body.ovl-iface-tcs .qcard,body.ovl-iface-tcs .ovlb-q{border:1px solid #cbd5e1!important;border-radius:4px!important;background:#fff!important;color:#111827!important;box-shadow:none!important}",
"body.ovl-iface-tcs .opt,body.ovl-iface-tcs .ovlb-opt{border:1px solid #94a3b8!important;border-radius:4px!important;background:#f8fafc!important;color:#111827!important;text-align:left}",
"body.ovl-iface-tcs .opt.right,body.ovl-iface-tcs .ovlb-opt.ok{background:#dcfce7!important;border-color:#16a34a!important}",
"body.ovl-iface-tcs .opt.wrong,body.ovl-iface-tcs .ovlb-opt.no{background:#fee2e2!important;border-color:#dc2626!important}",
/* Modern skin */
"body.ovl-iface-modern .qcard,body.ovl-iface-modern .ovlb-q{border:1px solid #dbeafe!important;border-radius:16px!important;box-shadow:0 8px 24px #1e3a8a14!important}",
"body.ovl-iface-modern .opt,body.ovl-iface-modern .ovlb-opt{border:2px solid #cbd5e1!important;border-radius:12px!important;text-align:left}",
"body.ovl-iface-modern .opt.right,body.ovl-iface-modern .ovlb-opt.ok{background:#dcfce7!important;border-color:#16a34a!important}",
"body.ovl-iface-modern .opt.wrong,body.ovl-iface-modern .ovlb-opt.no{background:#fee2e2!important;border-color:#dc2626!important}",
/* palette panel (batch/practice players) */
".ovl-iface-pal{position:sticky;top:8px;z-index:50;background:#fff;color:#111827;border:1px solid #dbeafe;border-radius:14px;padding:12px;margin:10px 0;font-family:system-ui}",
"body.ovl-iface-dark .ovl-iface-pal{background:#111827;color:#e5e7eb}",
".ovl-iface-pal .grid{display:flex;flex-wrap:wrap;gap:6px;max-height:132px;overflow:auto}",
".ovl-iface-pal button{width:38px;height:38px;border:0;border-radius:9px;color:#fff;font-weight:800;cursor:pointer;background:#2563eb}",
".ovl-iface-pal button.ans{background:#16a34a}.ovl-iface-pal button.wrong{background:#dc2626}",
".ovl-iface-pal .counts{font-size:13px;margin:6px 0}",
"body.ovl-iface-dark{background:#0b1220!important;color:#e5e7eb!important}",
"body.ovl-iface-dark .qcard,body.ovl-iface-dark .ovlb-q{background:#111827!important;color:#e5e7eb!important}",
"body.ovl-iface-dark .opt,body.ovl-iface-dark .ovlb-opt{background:#1f2937!important;color:#e5e7eb!important}"
].join("\n");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function apply(m){mode=m;document.body.classList.remove("ovl-iface-tcs","ovl-iface-modern");
 document.body.classList.add("ovl-iface-"+m);
 try{localStorage.setItem("ovl_iface_mode",m)}catch(e){}
 var b=document.getElementById("ovlIfaceToggle");
 if(b)b.textContent="Interface: "+(m==="tcs"?"TCS":"Modern");}
function isTest(){return !!document.querySelector(".qcard,.ovlb-q,#palBody,#qCard,#ovlQuestions,#ovlbApp,body.exam-on")||document.body.classList.contains("exam-on")}
function chooser(){
 if(document.getElementById("ovlIfaceModal"))return;
 var m=document.createElement("div");m.className="ovl-iface-modal";m.id="ovlIfaceModal";
 m.innerHTML='<div class="ovl-iface-box"><h2>Choose Your Exam Interface</h2>'
 +'<p>Same test, same timer, same scoring — pick the screen you prefer.</p>'
 +'<div class="ovl-iface-choice">'
 +'<div class="ovl-iface-pick" data-m="modern"><h3>OVL Modern</h3><p>New Pattern · Modern look · Same engine</p></div>'
 +'<div class="ovl-iface-pick on" data-m="tcs"><h3>TCS Pattern</h3><p>Old Pattern · Real TCS iON feel · Same engine</p></div></div>'
 +'<p><small>Your choice is remembered for the next test.</small></p>'
 +'<button class="ovl-iface-start">Start Test →</button>'
 +'<p style="text-align:center"><small>Powered by Odisha Virtual Library</small></p></div>';
 document.body.appendChild(m);
 var sel="tcs";
 m.querySelectorAll(".ovl-iface-pick").forEach(function(p){p.onclick=function(){
  sel=p.getAttribute("data-m");
  m.querySelectorAll(".ovl-iface-pick").forEach(function(x){x.classList.toggle("on",x===p)});};});
 m.querySelector(".ovl-iface-start").onclick=function(){apply(sel);m.remove();};
}
function bar(){
 if(document.getElementById("ovlIfaceBar"))return;
 var d=document.createElement("div");d.className="ovl-iface-bar";d.id="ovlIfaceBar";
 d.innerHTML='<button id="ovlIfaceDark" type="button">Dark</button>'
  +'<button id="ovlIfaceToggle" type="button">Interface: '+(mode==="modern"?"Modern":"TCS")+'</button>';
 document.body.appendChild(d);
 d.querySelector("#ovlIfaceToggle").onclick=function(){apply(mode==="tcs"?"modern":"tcs")};
 d.querySelector("#ovlIfaceDark").onclick=function(){document.body.classList.toggle("ovl-iface-dark")};
}
var palSig="";
function palette(){
 var cards=[].slice.call(document.querySelectorAll(".qcard,.ovlb-q"));
 var host=document.getElementById("ovlQuestions")||document.getElementById("ovlbApp");
 if(!cards.length||!host)return;
 var sig=cards.length+"|"+cards.map(function(c){return c.querySelector(".opt.wrong,.ovlb-opt.no")?"w":c.querySelector(".opt.right,.ovlb-opt.ok")?"a":"-"}).join("");
 if(sig===palSig&&document.getElementById("ovlIfacePal"))return;palSig=sig;
 var old=document.getElementById("ovlIfacePal");if(old)old.remove();
 var ans=0,wrong=0;
 cards.forEach(function(c){if(c.querySelector(".opt.right,.ovlb-opt.ok"))ans++;
  if(c.querySelector(".opt.wrong,.ovlb-opt.no"))wrong++;});
 var p=document.createElement("div");p.className="ovl-iface-pal";p.id="ovlIfacePal";
 p.innerHTML="<b>QUESTION PALETTE</b><div class='counts'>Answered "+ans+" · Wrong "+wrong
  +" · Not Answered "+(cards.length-ans)+" / "+cards.length+"</div><div class='grid'></div>"
  +"<small>Green Answered · Red Wrong · Blue Not Visited</small>";
 var g=p.querySelector(".grid");
 cards.forEach(function(c,i){var b=document.createElement("button");b.type="button";b.textContent=i+1;
  if(c.querySelector(".opt.wrong,.ovlb-opt.no"))b.className="wrong";
  else if(c.querySelector(".opt.right,.ovlb-opt.ok"))b.className="ans";
  b.onclick=function(){c.scrollIntoView({behavior:"smooth",block:"start"})};
  g.appendChild(b);});
 host.insertBefore(p,host.firstChild);
}
var timer=null;
function refresh(){if(!isTest())return;bar();palette();
 if(!mode)chooser();else apply(mode);}
function boot(){refresh();
 new MutationObserver(function(){clearTimeout(timer);timer=setTimeout(refresh,400)})
  .observe(document.body,{childList:true,subtree:true});
 document.addEventListener("click",function(){setTimeout(palette,60)},true);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
