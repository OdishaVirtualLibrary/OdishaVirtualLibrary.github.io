/* OVL Unlock v3 — public-key verification only. Private signing key is NOT on this site;
   it lives only in the owner's offline generator file. Codes are ECDSA P-256 signatures
   over "deviceId|batchId", base64url. Copy-paste code from Telegram. */
window.OVL_CONFIG={telegram:"https://t.me/bunnytapas",publicJwks:[{"ext":true,"kty":"EC","x":"dw2TgttDkkpIPBthdu03zU2RogMI8_DBwGit1BArnlg","y":"1k19bJSKikb1PjfqpUURxo9UwecvGxMh9nu7bGMm8-8","crv":"P-256"},{"ext": true, "kty": "EC", "x": "JVCm_OEAWSD0YiY6Rej9pqfBxO4haA6HVwi-vfP29Kk", "y": "ite-4kjx0tsKM9P-0mAn-2JvnTG4NVQkq-ECmMm_l8I", "crv": "P-256"}]};
function ovlRand(n){const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";crypto.getRandomValues(new Uint8Array(n)).forEach(b=>s+=c[b%c.length]);return s}
function idbSet(k,v){return new Promise(r=>{let done=false;const fin=()=>{if(!done){done=true;r()}};setTimeout(fin,1500);try{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{try{const tx=q.result.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);tx.oncomplete=fin;tx.onerror=fin}catch(e){fin()}};q.onerror=fin;q.onblocked=fin}catch(e){fin()}})}
function idbGet(k){return new Promise(r=>{let done=false;const fin=v=>{if(!done){done=true;r(v)}};setTimeout(()=>fin(undefined),4000);try{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{try{const g=q.result.transaction("kv").objectStore("kv").get(k);g.onsuccess=()=>fin(g.result);g.onerror=()=>fin(undefined)}catch(e){fin(undefined)}};q.onerror=()=>fin(undefined);q.onblocked=()=>fin(undefined)}catch(e){fin(undefined)}})}
let _ovlDeviceP=null;
function ovlDeviceId(){if(_ovlDeviceP)return _ovlDeviceP;_ovlDeviceP=(async()=>{let id=null;try{id=localStorage.getItem("ovl_device_id")}catch(e){}
 if(!id){try{const m=document.cookie.match(/(?:^|; )ovl_device_id=([^;]+)/);if(m)id=decodeURIComponent(m[1])}catch(e){}}
 if(!id){try{id=await idbGet("ovl_device_id")}catch(e){}}
 if(!id){try{id=await idbGet("ovl_device_id")}catch(e){}}
 if(!id){id="OVL-"+ovlRand(4)+"-"+ovlRand(4)}
 try{localStorage.setItem("ovl_device_id",id)}catch(e){}
 try{var _dom=/(^|\.)odishavirtuallibrary\.in$/.test(location.hostname)?";domain=.odishavirtuallibrary.in":"";document.cookie="ovl_device_id="+encodeURIComponent(id)+";max-age=31536000;path=/;SameSite=Lax"+_dom}catch(e){}
 idbSet("ovl_device_id",id).catch(()=>{});return id})();return _ovlDeviceP}
window.ovlDeviceId=ovlDeviceId;
function ovlB64uToBytes(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out}
async function ovlCheck(deviceId,batchId,code){for(const jwk of (OVL_CONFIG.publicJwks||[OVL_CONFIG.publicJwk])){try{
 const key=await crypto.subtle.importKey("jwk",jwk,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
 if(await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,ovlB64uToBytes(code),new TextEncoder().encode(deviceId+"|"+batchId)))return true;
}catch(e){}}return false}
const OVL_PRICES={"aso-batch":99,"si-batch":79,"osssc-batch":129,"peo-batch":129,"grammar-bank":59,"odia-byakarana":29,"computer-4007":29,"skill-test":79,"monthly-ca":29,"top400-gk":29,"odisha-ca-2026":39,"combo-all":349,"all-batch-combo":549,"combined-fresher":199,"all-in-one":99,"mega-pack":59,"gk-master":49,"oav-grammar-bank":49,"math-reasoning-english-set":119,"mre-computer-combo":159,"english-vocabulary-ebook":49,"odisha-gk-ebook":79,"mega-50000":149,"ssc-cgl":159,"ssb-batch":79};
const OVL_PAY_WORKER="https://ovl-payments.bunnytapas.workers.dev";
/* Unlock sync (2026-12-15): website payment must open in app and vice versa.
   Identity = Gmail login (Firebase token, verified in Worker) or first-open
   form email/phone recorded at payment; /sync re-issues codes for THIS device. */
function ovlIdentity(){let email="",phone="";try{const p=JSON.parse(localStorage.getItem("ovl_profile")||"null")||{};email=String(p.email||"").trim().toLowerCase();phone=String(p.phone||"").replace(/\D/g,"")}catch(e){}
 if(!email||!phone){try{const u=JSON.parse(localStorage.getItem("ovl_user")||"null")||{};const id=String(u.id||u.email||u.phone||"");if(!email&&/@/.test(id))email=id.trim().toLowerCase();if(!phone)phone=String(u.phone||id).replace(/\D/g,"")}catch(e){}}
 phone=phone.replace(/^91(?=\d{10}$)/,"");return{email,phone}}
window.ovlIdentity=ovlIdentity;
/* Restore fix 2026-12-16: mirror unlocks+payment ids in IndexedDB too, so
   clearing localStorage alone does not re-lock a paid student (same origin). */
let _ovlQueue=Promise.resolve();
function ovlSerial(fn){const p=_ovlQueue.then(()=>fn(),()=>fn());_ovlQueue=p.then(()=>{},()=>{});return p}
function ovlBackupUnlocks(){try{idbSet("ovl_unlocked",localStorage.getItem("ovl_unlocked")||"{}");idbSet("ovl_payment_ids",localStorage.getItem("ovl_payment_ids")||"[]")}catch(e){}}
async function _ovlRestoreFromIdb(){try{
 const cur=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");
 const bak=JSON.parse(await idbGet("ovl_unlocked")||"{}");let added=0;
 for(const b in bak){if(!cur[b]){cur[b]=bak[b];added++}}
 if(added)localStorage.setItem("ovl_unlocked",JSON.stringify(cur));
 const pids=JSON.parse(localStorage.getItem("ovl_payment_ids")||"[]");
 const bakP=JSON.parse(await idbGet("ovl_payment_ids")||"[]");
 const merged=[...new Set([...pids,...bakP])];
 if(merged.length!==pids.length)localStorage.setItem("ovl_payment_ids",JSON.stringify(merged));
 if(added&&window.ovlSyncBatchFlags)ovlSyncBatchFlags();
 ovlBackupUnlocks();return added;
}catch(e){return 0}}
const ovlRestoreFromIdb=()=>ovlSerial(_ovlRestoreFromIdb);window.ovlRestoreFromIdb=ovlRestoreFromIdb;window.ovlBackupUnlocks=ovlBackupUnlocks;
async function _ovlSyncUnlocks(extra){try{
 const deviceId=await ovlDeviceId();let idToken="";
 try{if(window.ovlGetIdToken)idToken=await window.ovlGetIdToken()||""}catch(e){}
 const idn=ovlIdentity();
 const body=Object.assign({deviceId,idToken,email:idn.email,phone:idn.phone},extra||{});
 if(!idToken&&!body.paymentId){try{const _p=JSON.parse(localStorage.getItem("ovl_payment_ids")||"[]");if(_p.length)body.paymentId=_p[_p.length-1]}catch(e){}}
 if(!idToken&&!body.paymentId&&!body.email&&!body.phone)return{ok:false,error:"no identity yet"};
 const attempts=[body];
 if(body.phone&&/^\d{10}$/.test(body.phone))attempts.push(Object.assign({},body,{phone:"91"+body.phone}));
 let r=null,out={};
 for(const att of attempts){
  r=await ovlFetchTimeout(OVL_PAY_WORKER+"/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(att)},15000);
  out=await r.json().catch(()=>({}));
  if(r.ok&&out.codes&&Object.keys(out.codes).length)break;
 }
  /* identity-matched claim only: no retry without email/phone (loophole fix 23 Dec) */
 if(!r||!r.ok||!out.codes)return{ok:false,error:out.error||"sync failed"};
 const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");let added=0;
 for(const b in out.codes){if(t[b]!==out.codes[b])added++;t[b]=out.codes[b]}
 localStorage.setItem("ovl_unlocked",JSON.stringify(t));ovlBackupUnlocks();
 if(added){try{await _ovlVerifyStored()}catch(e){}}
 for(const k in (out.contentCodes||{}))localStorage.setItem("ovl_pending_code_"+k,out.contentCodes[k]);
 if(window.ovlSyncBatchFlags)ovlSyncBatchFlags();
 return{ok:true,batches:out.batches||[],added};
}catch(e){return{ok:false,error:"network"}}}
const ovlSyncUnlocks=(extra)=>ovlSerial(()=>_ovlSyncUnlocks(extra));window.ovlSyncUnlocks=ovlSyncUnlocks;
function ovlLoadCheckout(){return new Promise(res=>{if(typeof Razorpay!=="undefined")return res(true);let done=false;const fin=v=>{if(!done){done=true;res(v)}};setTimeout(()=>fin(typeof Razorpay!=="undefined"),15000);const sc=document.createElement("script");sc.src="https://checkout.razorpay.com/v1/checkout.js";sc.onload=()=>fin(typeof Razorpay!=="undefined");sc.onerror=()=>fin(false);document.head.appendChild(sc)})}
async function ovlFetchTimeout(url,opts,ms){const ctl=("AbortController" in window)?new AbortController():null;const t=ctl?setTimeout(()=>ctl.abort(),ms||15000):null;try{return await fetch(url,Object.assign({},opts,ctl?{signal:ctl.signal}:{}))}finally{if(t)clearTimeout(t)}}
async function ovlPayOnline(batch,msgEl){if(window.__ovlPaying)return;window.__ovlPaying=true;const _btn=document.getElementById("ovlPayBtn");if(_btn){_btn.disabled=true;_btn.style.opacity=".65"}const _done=()=>{window.__ovlPaying=false;window.__ovlPayDismissAt=Date.now();if(_btn){_btn.disabled=false;_btn.style.opacity="";_btn.textContent=_btn.textContent.replace("⏳ Opening payment…","💳 Pay Online — Automatic Unlock")}};if(!msgEl)msgEl={textContent:""};msgEl.textContent="Opening payment…";if(_btn)_btn.textContent="⏳ Opening payment…";try{msgEl.scrollIntoView&&msgEl.scrollIntoView({block:"center"})}catch(e){}
 try{const deviceId=await ovlDeviceId();const r=await ovlFetchTimeout(OVL_PAY_WORKER+"/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({batchId:batch.batchId,deviceId},ovlIdentity()))},15000);
 const o=await r.json();if(!r.ok){_done();msgEl.textContent="❌ "+(o.error||"Order failed")+" — please pay via QR and send it on Telegram.";return}
 if(!o.key_id||!o.order_id||!o.amount){_done();msgEl.textContent="❌ Order could not be created — tap again, or pay via QR.";return}if(!(await ovlLoadCheckout())){_done();msgEl.textContent="❌ Payment page could not load — check your internet and tap again, or pay via QR.";return}const rzp=new Razorpay({key:o.key_id,amount:o.amount,currency:"INR",order_id:o.order_id,name:"Odisha Virtual Library",image:"https://odishavirtuallibrary.in/logo.png",description:batch.name,theme:{color:"#7b1e2b"},
 handler:async resp=>{msgEl.textContent="Payment received, unlocking…";try{
  const v=await ovlFetchTimeout(OVL_PAY_WORKER+"/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(resp)},20000);
  const out=await v.json();
  if(v.ok&&await window.ovlVerify(deviceId,batch.batchId,out.code)){try{for(const k in (out.contentCodes||{}))localStorage.setItem("ovl_pending_code_"+k,out.contentCodes[k])}catch(e){}try{const _p=JSON.parse(localStorage.getItem("ovl_payment_ids")||"[]");if(resp.razorpay_payment_id&&!_p.includes(resp.razorpay_payment_id)){_p.push(resp.razorpay_payment_id);localStorage.setItem("ovl_payment_ids",JSON.stringify(_p))}}catch(e){}
  msgEl.textContent="✅ Payment success — Unlocked!";ovlSyncUnlocks({paymentId:resp.razorpay_payment_id}).finally(()=>setTimeout(()=>location.reload(),900))}
  else{_done();msgEl.textContent="Payment done but unlock failed. Payment ID: "+resp.razorpay_payment_id+" — please send it to @bunnytapas."}}catch(e){_done();msgEl.textContent="Payment done, network issue. Payment ID: "+resp.razorpay_payment_id+" — please send it to @bunnytapas and it will be unlocked."}},
 modal:{escape:false,backdropclose:false,ondismiss:()=>{_done();msgEl.textContent="Payment cancelled. The QR option is also available."}}});rzp.on("payment.failed",r=>{_done();msgEl.textContent="❌ Payment failed"+(r&&r.error&&r.error.description?": "+r.error.description:"")+" — please try again or pay via QR."});rzp.open();setTimeout(()=>{if(window.__ovlPaying&&!document.querySelector(".razorpay-container")){msgEl.textContent="Payment page is not opening — check your internet and tap again, or pay via QR.";_done()}},20000);
 }catch(e){_done();msgEl.textContent="❌ Network error — please pay via QR and send it on Telegram."}}
window.ovlPayOnline=ovlPayOnline;
async function ovlVerify(deviceId,batchId,code){code=(code||"").trim().replace(/\s+/g,"");
 let okBatch=null;
 if(await ovlCheck(deviceId,batchId,code))okBatch=batchId;
 else if((batchId==="math-reasoning-english-set"||batchId==="computer-4007")&&await ovlCheck(deviceId,"mre-computer-combo",code))okBatch="mre-computer-combo"; else if(["aso-batch","si-batch","osssc-batch"].includes(batchId)&&await ovlCheck(deviceId,"combined-fresher",code))okBatch="combined-fresher"; else if(["aso-batch","si-batch","osssc-batch","peo-batch"].includes(batchId)&&await ovlCheck(deviceId,"combo-all",code))okBatch="combo-all"; else if(batchId!=="all-batch-combo"&&await ovlCheck(deviceId,"all-batch-combo",code))okBatch="all-batch-combo";
 if(okBatch){const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");t[okBatch]=code;if(okBatch==="combo-all"||okBatch==="all-batch-combo"||okBatch==="mre-computer-combo"||okBatch==="combined-fresher")t[batchId]=code;localStorage.setItem("ovl_unlocked",JSON.stringify(t));if(window.ovlBackupUnlocks)ovlBackupUnlocks();return true}
 return false}
/* TASK2 loophole fix 2026-12-19: stored codes are verified by ECDSA signature
   on load; fake localStorage values are purged and never unlock anything. */
window.OVL_VERIFIED={};
async function _ovlVerifyStored(){try{try{await _ovlRestoreFromIdb()}catch(e){}const deviceId=await ovlDeviceId();const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");const keep=Object.assign({},t);const verified=Object.assign({},window.OVL_VERIFIED||{});
 for(const k in t){const code=String(t[k]||"").trim().replace(/\s+/g,"");if(!code)continue;let credited=null;
  for(const cand of [k,"combo-all","all-batch-combo","mre-computer-combo","combined-fresher"]){if(await ovlCheck(deviceId,cand,code)){credited=cand;break}}
  if(credited){verified[credited]=true;verified[k]=true;if(credited===k||credited==="combo-all"||credited==="all-batch-combo"||credited==="mre-computer-combo")keep[k]=code;if(!keep[credited])keep[credited]=code}}
 window.OVL_VERIFIED=verified;
 try{const now=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");for(const k in now){if(now[k]&&!keep[k])keep[k]=now[k]}localStorage.setItem("ovl_unlocked",JSON.stringify(keep))}catch(e){}
 if(window.ovlBackupUnlocks)ovlBackupUnlocks();
 if(window.ovlSyncBatchFlags)ovlSyncBatchFlags();
 try{document.dispatchEvent(new CustomEvent("ovl-verified",{detail:Object.keys(verified)}))}catch(e){}
 return verified}catch(e){return window.OVL_VERIFIED||{}}}
const ovlVerifyStored=()=>ovlSerial(_ovlVerifyStored);window.ovlVerifyStored=ovlVerifyStored;window.ovlCheck=ovlCheck;
window.OVL_VERIFIED_READY=ovlVerifyStored();
window.OVL_RESTORE_READY=window.OVL_VERIFIED_READY.then(async()=>{try{const out=await ovlSyncUnlocks();if(out&&out.added)await ovlVerifyStored();return out}catch(e){return{ok:false}}});
/* Fresh restore on every panel open (2027-01-01): OVL_RESTORE_READY is a
   one-time page-load promise; if it settled before payment/identity existed,
   the panel used to render Pay Online instantly and only then re-sync.
   ovlRestoreFresh re-runs IDB restore + stored-code verify + /sync + verify,
   deduped while in flight, so payment UI renders only after a real check. */
let _ovlRestoreFreshP=null;
function ovlRestoreFresh(){if(_ovlRestoreFreshP)return _ovlRestoreFreshP;
 _ovlRestoreFreshP=(async()=>{try{await window.OVL_VERIFIED_READY}catch(e){}
  try{if(window.ovlRestoreFromIdb)await ovlRestoreFromIdb()}catch(e){}
  try{await ovlVerifyStored()}catch(e){}
  let out={ok:false};try{out=await ovlSyncUnlocks()}catch(e){}
  try{await ovlVerifyStored()}catch(e){}
  if(window.ovlSyncBatchFlags)ovlSyncBatchFlags();
  return out})();
 _ovlRestoreFreshP.then(()=>{_ovlRestoreFreshP=null},()=>{_ovlRestoreFreshP=null});
 return _ovlRestoreFreshP}
window.ovlRestoreFresh=ovlRestoreFresh;
function ovlIsUnlocked(batchId){try{const v=window.OVL_VERIFIED||{};return !!(v[batchId]||v["all-batch-combo"]||(["aso-batch","si-batch","osssc-batch","peo-batch"].includes(batchId)&&v["combo-all"])||(["aso-batch","si-batch","osssc-batch"].includes(batchId)&&v["combined-fresher"])||((batchId==="math-reasoning-english-set"||batchId==="computer-4007")&&v["mre-computer-combo"]))}catch(e){return false}}
async function ovlUnlockPanel(el,batch,onRestored){el.innerHTML='<div class="card" style="text-align:center;padding:28px 16px"><div style="font-size:34px">⏳</div><h2>Checking your unlock\u2026</h2><p>Already paid? Please wait a few seconds \u2014 <b>do not pay again</b>.</p></div>';try{await Promise.race([ovlRestoreFresh(),new Promise(r=>setTimeout(r,20000))])}catch(e){}if(typeof ovlIsUnlocked==="function"&&ovlIsUnlocked(batch.batchId)){el.innerHTML='<div class="card"><h2>\u2705 Unlock restored!</h2><p>Opening your batch\u2026</p></div>';setTimeout(()=>{if(typeof onRestored==="function")onRestored();else location.reload()},600);return}const id=await ovlDeviceId();
 const dispPrice=OVL_PRICES[batch.batchId]||batch.price;const price=dispPrice>0?("₹"+dispPrice):"Price: Contact @bunnytapas";
 const _idn=ovlIdentity();const _esc=s=>String(s||"").replace(/["<>]/g,"");
 el.innerHTML=`<div class="card"><h2>🔒 ${batch.name}</h2>
 <div style="background:#e8f7ee;border:2px solid #1e7b34;border-radius:14px;padding:14px;margin:10px 0;text-align:left">
  <b style="color:#14532d">✅ Already paid for this batch? Do NOT pay again.</b>
  <p style="font-size:14px;margin:6px 0">Payment bele deithiba Phone / Email dia, batch FREE re restore heba:</p>
  <input type="tel" id="ovlRestorePhone" maxlength="13" placeholder="Mobile number (payment wala)" autocomplete="tel" value="${_esc(_idn.phone)}" style="width:100%;box-sizing:border-box;padding:11px;border:1px solid #9fc7ab;border-radius:10px;margin:4px 0">
  <input type="email" id="ovlRestoreEmail" maxlength="80" placeholder="Email ID (payment wala)" autocomplete="email" value="${_esc(_idn.email)}" style="width:100%;box-sizing:border-box;padding:11px;border:1px solid #9fc7ab;border-radius:10px;margin:4px 0">
  <div class="actions"><button type="button" class="btn" id="ovlRestoreBtn" style="background:#1e7b34;color:#fff">↻ Restore My Batch — FREE</button></div>
  <p id="ovlRestoreMsg" style="font-size:14px;margin:6px 0"></p>
 </div>
 <p style="text-align:center;font-weight:800;margin:14px 0 4px">— New student? Pay below —</p>
 <p><b>${price}</b></p>
 ${dispPrice>0?`<div class="actions"><button type="button" class="btn gold" id="ovlPayBtn">💳 Pay Online ₹${dispPrice} — Automatic Unlock</button></div><p style="font-size:13px">UPI / Card / NetBanking — automatic unlock after payment.</p><p>— OR —</p>`:""}
 <p>Step 1 – Pay: Scan the QR and pay.</p>
 <img class="qr" src="assets/phonepe-qr.png" alt="PhonePe QR – Odisha Virtual Library">
 <p>Step 2 – Your Device ID:</p><div class="device-id">${id}</div>
 <div class="actions"><button type="button" class="btn ghost" id="ovlCopy">Copy Device ID</button>
 <a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" href="${OVL_CONFIG.telegram}">Step 3 – Send on Telegram</a></div>
 <p style="font-size:14px">Message: "Payment done for ${batch.name}. Device ID: ${id}. Screenshot attached."</p>
 <p>Step 4 – Paste Unlock Code (copy it from Telegram and paste here):</p><input type="text" id="ovlCodeIn" maxlength="200" placeholder="Paste unlock code here" autocomplete="off">
 <div class="actions"><button type="button" class="btn" id="ovlUnlockBtn">Unlock</button></div>
 <p id="ovlMsg"></p><p style="font-size:14px">1 code = 1 device. A shared code will not work.</p></div>`;
 const _pb=el.querySelector("#ovlPayBtn");if(_pb)_pb.onclick=()=>ovlPayOnline(batch,el.querySelector("#ovlMsg"));
 const _rb=el.querySelector("#ovlRestoreBtn");
 if(_rb)_rb.onclick=async()=>{const ph=el.querySelector("#ovlRestorePhone").value.replace(/\D/g,"").replace(/^91(?=\d{10}$)/,"");
  const em=el.querySelector("#ovlRestoreEmail").value.trim().toLowerCase();
  const rm=el.querySelector("#ovlRestoreMsg");
  if(!ph&&!em){rm.textContent="Payment wala mobile number kimba email dia.";return}
  _rb.disabled=true;rm.textContent="⏳ Checking your payment… do not pay again.";
  try{const p=JSON.parse(localStorage.getItem("ovl_profile")||"{}")||{};if(ph)p.phone=ph;if(em)p.email=em;localStorage.setItem("ovl_profile",JSON.stringify(p))}catch(e){}
  try{await ovlRestoreFresh()}catch(e){}
  if(typeof ovlIsUnlocked==="function"&&ovlIsUnlocked(batch.batchId)){rm.textContent="✅ Unlock restored! Opening…";setTimeout(()=>{if(typeof onRestored==="function")onRestored();else location.reload()},600);return}
  _rb.disabled=false;
  rm.innerHTML="Ei phone/email re payment mililani. <b>Au thare payment karibani.</b> Payment screenshot + Device ID <b>"+id+"</b> Telegram <a target=\"_blank\" href=\""+OVL_CONFIG.telegram+"\">@bunnytapas</a> ku pathaantu — FREE replacement code miliba."};
 el.querySelector("#ovlCopy").onclick=()=>navigator.clipboard.writeText(id);
 el.querySelector("#ovlUnlockBtn").onclick=async()=>{const codeIn=el.querySelector("#ovlCodeIn").value;const ok=await window.ovlVerify(id,batch.batchId,codeIn);
  if(ok){el.querySelector("#ovlMsg").textContent="✅ Unlocked!";try{const r=await fetch(OVL_PAY_WORKER+"/content-code",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({deviceId:id,batchId:batch.batchId,code:(codeIn||"").trim().replace(/\s+/g,"")},ovlIdentity()))});const out=await r.json().catch(()=>({}));if(r.ok){for(const k in (out.contentCodes||{}))localStorage.setItem("ovl_pending_code_"+k,out.contentCodes[k])}}catch(e){}setTimeout(()=>location.reload(),800)}
  else el.querySelector("#ovlMsg").textContent="❌ Wrong code for this device. Check Device ID and try again."}}

/* Single unlock (owner 2026-12-13): day/mock files in batch/ have their own legacy
   Batch Password gate that only checks localStorage ovl_batch_<batch> against the
   SHA-256 hash already published inside those files. When the QR/Device-ID code
   has unlocked a batch (ovl_unlocked), seed that flag so the code alone opens the
   test - no second password. Runs on load (already-unlocked students) and after
   a fresh ovlVerify. Locked guests get nothing seeded. */
function ovlSyncBatchFlags(){try{
const t=window.OVL_VERIFIED||{};
const combo=!!t["combo-all"]||!!t["all-batch-combo"];const allCombo=!!t["all-batch-combo"];
const has=(...ids)=>ids.some(id=>!!t[id]);
const mainHash="7756c616a31c4bf49bce190cb403f931abb32f8eeadb7d13980dce41c4278d6e";
const cuseHash="0dde716c9de02f8d72467964d1cc60ea300ccee23ada63bbd4057af86ffb4276";
if(combo||has("aso-batch","aso","combined-fresher"))localStorage.setItem("ovl_batch_aso",mainHash);
if(combo||has("si-batch","si"))localStorage.setItem("ovl_batch_si",mainHash);
if(allCombo||has("ssb-batch","ssb"))localStorage.setItem("ovl_batch_ssb",mainHash);
if(combo||has("osssc-batch","osssc","cuse"))localStorage.setItem("ovl_batch_cuse",cuseHash);
if(combo||has("aso-batch","aso","combined-fresher"))localStorage.setItem("ovl_batch_aso_",mainHash);
if(allCombo||has("combined-fresher")){localStorage.setItem("ovl_batch_si",mainHash);localStorage.setItem("ovl_batch_cuse",cuseHash);}

}catch(e){}}
window.ovlSyncBatchFlags=ovlSyncBatchFlags;
ovlSyncBatchFlags();
const _ovlVerifyOrig=ovlVerify;
window.ovlVerify=async function(deviceId,batchId,code){const ok=await _ovlVerifyOrig(deviceId,batchId,code);if(ok){await ovlVerifyStored();ovlSyncBatchFlags()}return ok};
setTimeout(async()=>{const back=0;const out=await (window.OVL_RESTORE_READY||ovlSyncUnlocks());if((back>0||(out.ok&&out.added>0))&&!sessionStorage.getItem("ovl_synced_reload")){try{sessionStorage.setItem("ovl_synced_reload","1")}catch(e){}location.reload()}},0);

/* OVL interface layer loader 2026-12-25 (skin/palette only) */
(function(){try{if(window.__ovlIface)return;var c=document.currentScript&&document.currentScript.src||"";var base=c.replace(/ovl-[a-z-]+\.js.*$/,"");var s=document.createElement("script");s.src=(base||"assets/")+"ovl-interface.js?v=1";document.head.appendChild(s);}catch(e){}})();
