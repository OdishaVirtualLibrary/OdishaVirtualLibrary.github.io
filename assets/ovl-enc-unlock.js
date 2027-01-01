/* OVL merged encrypted paid content unlock (pay link works phase1+phase2; upload THIS as assets/ovl-enc-unlock.js)
   OVL encrypted paid content unlock (2026-12-19 loophole fix WS2).
   Full data lives in assets/<batch>-enc.js, AES-GCM encrypted with a per-batch
   content secret. The secret is never in the repo: after a verified unlock code
   (ECDSA ovlCheck for the batch or a combo that includes it) the payment Worker
   returns a device-masked content code via /content-code (same pattern as
   Skill Test / SSC CGL / All-in-One), or the student pastes that 12-char code.
   A fake localStorage value or fake code cannot decrypt (GCM auth fails). */
(function(){
"use strict";
var B32="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function u8(s){return new TextEncoder().encode(s)}
function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
/* SHA-256 (sync, for device mask — same construction as skill/ssc pages) */
function sha256(ascii){function rr(v,a){return (v>>>a)|(v<<(32-a))}
 var mp=Math.pow,mw=mp(2,32),i,j,result="";
 var words=[],ab=ascii.length*8;
 var hash=sha256.h=sha256.h||[],k=sha256.k=sha256.k||[],pc=k.length;
 var isComposite={};for(var candidate=2;pc<64;candidate++){if(!isComposite[candidate]){for(i=0;i<313;i+=candidate)isComposite[i]=candidate;hash[pc]=(mp(candidate,.5)*mw)|0;k[pc++]=(mp(candidate,1/3)*mw)|0}}
 ascii+="\x80";while(ascii.length%64-56)ascii+="\x00";
 for(i=0;i<ascii.length;i++){j=ascii.charCodeAt(i);if(j>>8)return null;words[i>>2]|=j<<((3-i)%4)*8}
 words[words.length]=(ab/mw)|0;words[words.length]=ab;
 for(j=0;j<words.length;){var w=words.slice(j,j+=16),oh=hash;hash=hash.slice(0,8);
  for(i=0;i<64;i++){var w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4];
   var t1=hash[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hash[5])^((~e)&hash[6]))+k[i]
     +(w[i]=(i<16)?w[i]:(w[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);
   var t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
   hash=[(t1+t2)|0].concat(hash);hash[4]=(hash[4]+t1)|0}
  for(i=0;i<8;i++)hash[i]=(hash[i]+oh[i])|0}
 for(i=0;i<8;i++){for(j=3;j+1;j--){var b=(hash[i]>>(j*8))&255;result+=((b<16)?"0":"")+b.toString(16)}}
 return result}
function hexBytes(h){var a=new Uint8Array(h.length/2);for(var i=0;i<a.length;i++)a[i]=parseInt(h.substr(i*2,2),16);return a}
function hmacSha256(key,msg){ /* key/msg: latin1 strings, returns Uint8Array */
 function bytes(s){var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a}
 function str(a){var s="";for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return s}
 var k=bytes(key);if(k.length>64)k=hexBytes(sha256(key));
 var ip=new Uint8Array(64),op=new Uint8Array(64);
 for(var i=0;i<64;i++){var b=k[i]||0;ip[i]=b^0x36;op[i]=b^0x5c}
 var inner=sha256(str(ip)+msg);
 return hexBytes(sha256(str(op)+str(hexBytes(inner))))}
function devMask(bind,dev){var h=hmacSha256(bind,dev),m=[];for(var i=0;i<12;i++)m.push(h[i]&31);return m}
function xorCode(code,mask){var o="";for(var i=0;i<12;i++)o+=B32[B32.indexOf(code[i])^mask[i]];return o}
function normContent(s){s=String(s||"").toUpperCase().replace(/O/g,"0").replace(/[IL]/g,"1").replace(/U/g,"V").replace(/[^0-9A-Z]/g,"");
 if(s.length!==12)return null;for(var i=0;i<12;i++)if(B32.indexOf(s[i])<0)return null;return s}
async function deviceId(){try{if(window.ovlDeviceId)return await window.ovlDeviceId()}catch(e){}
 try{var id=localStorage.getItem("ovl_device_id");if(id)return id;
  id="OVL-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase();
  localStorage.setItem("ovl_device_id",id);return id}catch(e){return "OVL-UNKNOWN"}}
async function aesKey(batchId,S){var h=await crypto.subtle.digest("SHA-256",u8("OVL-ENC-v1|"+batchId+"|"+S));
 return crypto.subtle.importKey("raw",h,{name:"AES-GCM"},false,["decrypt"])}
async function decryptEnc(batchId,S,enc){try{
 var key=await aesKey(batchId,S);
 var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(enc.iv)},key,b64(enc.ct));
 var txt=await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
 return JSON.parse(txt)}catch(e){return null}}
var loadedAssets={};
function loadAsset(src){if(loadedAssets[src])return loadedAssets[src];
 loadedAssets[src]=new Promise(function(res,rej){var sc=document.createElement("script");
  sc.src=src;sc.onload=function(){res(true)};sc.onerror=function(){rej(new Error("load"))};
  document.head.appendChild(sc)});return loadedAssets[src]}
window.OVL_ENC={decryptEnc:decryptEnc,loadAsset:loadAsset,normContent:normContent,
 unmask:function(bind,dev,code){var c=normContent(code);return c?xorCode(c,devMask(bind,dev)):null},
 deviceId:deviceId};
window.OVL_ENC_BOOT=function(cfg){
 var batchId=cfg.batchId,bind=cfg.bind,candidates=[batchId].concat(cfg.combos||[]);
 if(candidates.indexOf("all-batch-combo")<0)candidates.push("all-batch-combo");
 var DEV="",done=false,banner=null,msgEl=null;
 function showBanner(text){if(done)return;
  if(!banner){banner=document.createElement("div");banner.id="ovlEncLock";
   banner.style.cssText="position:relative;z-index:9999;margin:10px auto;max-width:760px;background:#fff8ec;border:2px solid #b8860b;border-radius:14px;padding:14px 16px;font-family:system-ui,sans-serif;color:#3a2a1a;text-align:center";
   banner.innerHTML='<div style="font-size:18px;font-weight:800">🔒 FREE Demo — Full content locked</div>'
    +'<p style="margin:6px 0">'+(cfg.demoText||"Free demo questions are open below. Full access unlocks after verified payment for this batch.")+'</p>'
    +'<p style="margin:6px 0;font-size:13px"><b>Already paid? Do NOT pay again.</b> It opens automatically on the paid device. New device hele unlock code paste karantu, nahale payment screenshot + Device ID Telegram ku pathaantu — FREE replacement miliba:</p>'
    +'<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><input id="ovlEncCode" placeholder="Paste unlock code" autocomplete="off" style="flex:1;min-width:200px;max-width:420px;padding:10px;border:1px solid #c9a86a;border-radius:10px">'
    +'<button id="ovlEncBtn" style="padding:10px 18px;border:0;border-radius:10px;background:#7b1e1e;color:#fff;font-weight:700;cursor:pointer">Unlock</button></div>'
    +'<p style="margin:8px 0 2px;font-size:13px">Device ID: <b id="ovlEncDev">…</b> · <a href="'+(cfg.payBase!=null?cfg.payBase:(location.pathname.indexOf("/batch/")>=0?"../":""))+'index.html?pay='+batchId+'">Pay &amp; Unlock</a> · <a target="_blank" href="https://t.me/bunnytapas">Telegram @bunnytapas</a></p>'
    +'<p id="ovlEncMsg" style="margin:4px 0;font-size:13px"></p>';
   var host=document.body;host.insertBefore(banner,host.firstChild);
   msgEl=banner.querySelector("#ovlEncMsg");
   banner.querySelector("#ovlEncBtn").onclick=function(){manual(banner.querySelector("#ovlEncCode").value)};
  }
  var d=banner.querySelector("#ovlEncDev");if(d&&DEV)d.textContent=DEV;
  if(text&&msgEl)msgEl.textContent=text;}
 function succeed(data,S){done=true;try{localStorage.setItem("ovl_enc_s_"+batchId,S)}catch(e){}
  if(banner)banner.remove();cfg.onUnlock(data)}
 async function trySecret(S){if(!S||done)return false;
  try{await loadAsset(cfg.asset)}catch(e){return false}
  var enc=window[cfg.global];if(!enc)return false;
  var data=await decryptEnc(batchId,S,enc);
  if(data){succeed(data,S);return true}return false}
 async function tryContentCode(raw){var c=normContent(raw);if(!c)return false;
  return trySecret(xorCode(c,devMask(bind,DEV)))}
 async function fetchContentCode(code){try{
   var body={deviceId:DEV,batchId:batchId,code:String(code||"").trim().replace(/\s+/g,"")};
   try{if(window.ovlIdentity){var idn=window.ovlIdentity();body.email=idn.email;body.phone=idn.phone}}catch(e){}
   var r=await fetch("https://ovl-payments.bunnytapas.workers.dev/content-code",
     {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
   var out=await r.json().catch(function(){return{}});
   if(!r.ok||!out.contentCodes)return false;
   var cc=out.contentCodes[batchId]||out.contentCodes[cfg.contentKey||batchId];
   if(!cc){for(var k in out.contentCodes){cc=out.contentCodes[k];break}}
   return cc?tryContentCode(cc):false}catch(e){return false}}
 async function verifiedStoredCodes(){var out=[];
  try{var t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");
   var seen={};
   for(var id in t){if(t[id]&&!seen[t[id]]){seen[t[id]]=1;out.push(t[id])}}
  }catch(e){}
  if(!window.ovlCheck)return [];
  var ok=[];
  for(var i=0;i<out.length;i++){for(var j=0;j<candidates.length;j++){
   try{if(await window.ovlCheck(DEV,candidates[j],out[i])){ok.push(out[i]);break}}catch(e){}}}
  return ok}
 async function manual(raw){raw=String(raw||"").trim();if(!raw)return;
  showBanner("Checking…");
  if(normContent(raw)&&raw.replace(/[^0-9A-Za-z]/g,"").length===12){
   if(await tryContentCode(raw))return;
   /* 12-char could still be a content code for another device: fall through */
  }
  if(window.ovlCheck){for(var j=0;j<candidates.length;j++){
   try{if(await window.ovlCheck(DEV,candidates[j],raw)){
     try{var t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");
      t[candidates[j]]=raw;t[batchId]=raw;
      localStorage.setItem("ovl_unlocked",JSON.stringify(t));
      if(window.ovlBackupUnlocks)window.ovlBackupUnlocks()}catch(e){}
     if(await fetchContentCode(raw))return;
     showBanner("✅ Code verified, but content code server se nahi mila. Internet check karke page refresh karo, ya Device ID Telegram par bhejo.");
     return}}catch(e){}}}
  showBanner("❌ Code ei device sahita mileuni. Device ID "+DEV+" @bunnytapas ku pathaantu.")}
 (async function boot(){DEV=await deviceId();
  showBanner("Checking your unlock\u2026 already paid? Do not pay again.");var _pl=banner&&banner.querySelector('a[href*="?pay="]');if(_pl)_pl.style.display='none';
  try{if(window.ovlRestoreFresh)await Promise.race([window.ovlRestoreFresh(),new Promise(function(r){setTimeout(r,20000)})]);
   else if(window.OVL_RESTORE_READY)await Promise.race([window.OVL_RESTORE_READY,new Promise(function(r){setTimeout(r,20000)})]);
   else if(window.ovlRestoreFromIdb)await window.ovlRestoreFromIdb()}catch(e){}
  try{var S=localStorage.getItem("ovl_enc_s_"+batchId);
   if(S&&await trySecret(S))return}catch(e){}
  try{var pendKeys=[batchId].concat(cfg.combos||[]).concat(["all-batch-combo","combo-all"]);
   for(var pi=0;pi<pendKeys.length;pi++){var p=localStorage.getItem("ovl_pending_code_"+pendKeys[pi]);
    if(p&&await tryContentCode(p)){try{localStorage.removeItem("ovl_pending_code_"+pendKeys[pi])}catch(e){}return}}}catch(e){}
  var codes=await verifiedStoredCodes();
  for(var i=0;i<codes.length;i++){if(await fetchContentCode(codes[i]))return}
  if(codes.length){for(var ri=0;ri<codes.length;ri++){if(await fetchContentCode(codes[ri]))return}showBanner("✅ Unlock verified hai, lekin full content load nahi hua. Page refresh karo; phir bhi na khule to Device ID Telegram par bhejo. Do NOT pay again.");return}
  /* check finished, still locked: only now show the pay link */
  if(_pl)_pl.style.display='';if(msgEl)msgEl.textContent="";
 })();
 return {tryContentCode:tryContentCode,trySecret:trySecret};
};
})();
