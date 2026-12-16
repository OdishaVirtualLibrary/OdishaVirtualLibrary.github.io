/* OVL Unlock v3 — public-key verification only. Private signing key is NOT on this site;
   it lives only in the owner's offline generator file. Codes are ECDSA P-256 signatures
   over "deviceId|batchId", base64url. Copy-paste code from Telegram. */
window.OVL_CONFIG={telegram:"https://t.me/bunnytapas",publicJwks:[{"ext":true,"kty":"EC","x":"dw2TgttDkkpIPBthdu03zU2RogMI8_DBwGit1BArnlg","y":"1k19bJSKikb1PjfqpUURxo9UwecvGxMh9nu7bGMm8-8","crv":"P-256"},{"ext": true, "kty": "EC", "x": "JVCm_OEAWSD0YiY6Rej9pqfBxO4haA6HVwi-vfP29Kk", "y": "ite-4kjx0tsKM9P-0mAn-2JvnTG4NVQkq-ECmMm_l8I", "crv": "P-256"}]};
function ovlRand(n){const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";crypto.getRandomValues(new Uint8Array(n)).forEach(b=>s+=c[b%c.length]);return s}
function idbSet(k,v){return new Promise(r=>{let done=false;const fin=()=>{if(!done){done=true;r()}};setTimeout(fin,1500);try{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{try{const tx=q.result.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);tx.oncomplete=fin;tx.onerror=fin}catch(e){fin()}};q.onerror=fin;q.onblocked=fin}catch(e){fin()}})}
function idbGet(k){return new Promise(r=>{let done=false;const fin=v=>{if(!done){done=true;r(v)}};setTimeout(()=>fin(undefined),1500);try{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{try{const g=q.result.transaction("kv").objectStore("kv").get(k);g.onsuccess=()=>fin(g.result);g.onerror=()=>fin(undefined)}catch(e){fin(undefined)}};q.onerror=()=>fin(undefined);q.onblocked=()=>fin(undefined)}catch(e){fin(undefined)}})}
async function ovlDeviceId(){let id=null;try{id=localStorage.getItem("ovl_device_id")}catch(e){}
 if(!id){try{id=await idbGet("ovl_device_id")}catch(e){}}
 if(!id){id="OVL-"+ovlRand(4)+"-"+ovlRand(4)}
 try{localStorage.setItem("ovl_device_id",id)}catch(e){}
 idbSet("ovl_device_id",id).catch(()=>{});return id}
function ovlB64uToBytes(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out}
async function ovlCheck(deviceId,batchId,code){for(const jwk of (OVL_CONFIG.publicJwks||[OVL_CONFIG.publicJwk])){try{
 const key=await crypto.subtle.importKey("jwk",jwk,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
 if(await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,ovlB64uToBytes(code),new TextEncoder().encode(deviceId+"|"+batchId)))return true;
}catch(e){}}return false}
const OVL_PRICES={"aso-batch":99,"si-batch":79,"osssc-batch":159,"peo-batch":159,"grammar-bank":59,"odia-byakarana":29,"computer-4007":29,"skill-test":79,"monthly-ca":29,"top400-gk":29,"odisha-ca-2026":39,"combo-all":599,"all-batch-combo":799,"combined-fresher":399,"all-in-one":99,"mega-pack":59,"gk-master":49,"oav-grammar-bank":49,"math-reasoning-english-set":119,"mre-computer-combo":399,"english-vocabulary-ebook":49,"odisha-gk-ebook":79};
const OVL_PAY_WORKER="https://ovl-payments.bunnytapas.workers.dev";
/* Unlock sync (2026-12-15): website payment must open in app and vice versa.
   Identity = Gmail login (Firebase token, verified in Worker) or first-open
   form email/phone recorded at payment; /sync re-issues codes for THIS device. */
function ovlIdentity(){try{const p=JSON.parse(localStorage.getItem("ovl_profile")||"null")||{};return{email:(p.email||"").toLowerCase(),phone:(p.phone||"").replace(/\D/g,"")}}catch(e){return{email:"",phone:""}}}
/* Restore fix 2026-12-16: mirror unlocks+payment ids in IndexedDB too, so
   clearing localStorage alone does not re-lock a paid student (same origin). */
function ovlBackupUnlocks(){try{idbSet("ovl_unlocked",localStorage.getItem("ovl_unlocked")||"{}");idbSet("ovl_payment_ids",localStorage.getItem("ovl_payment_ids")||"[]")}catch(e){}}
async function ovlRestoreFromIdb(){try{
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
window.ovlRestoreFromIdb=ovlRestoreFromIdb;window.ovlBackupUnlocks=ovlBackupUnlocks;
async function ovlSyncUnlocks(extra){try{
 const deviceId=await ovlDeviceId();let idToken="";
 try{if(window.ovlGetIdToken)idToken=await window.ovlGetIdToken()||""}catch(e){}
 const idn=ovlIdentity();
 const body=Object.assign({deviceId,idToken,email:idn.email,phone:idn.phone},extra||{});
 if(!idToken&&!body.paymentId){try{const _p=JSON.parse(localStorage.getItem("ovl_payment_ids")||"[]");if(_p.length)body.paymentId=_p[_p.length-1]}catch(e){}}
 if(!idToken&&!body.paymentId)return{ok:false,error:"no identity yet"};
 let r=await ovlFetchTimeout(OVL_PAY_WORKER+"/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)},15000);
 let out=await r.json().catch(()=>({}));
 if(!r.ok&&body.paymentId&&(body.email||body.phone)){/* form email/phone may differ from payment record: retry claim without identity */
  const b2=Object.assign({},body,{email:"",phone:""});
  r=await ovlFetchTimeout(OVL_PAY_WORKER+"/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b2)},15000);
  out=await r.json().catch(()=>({}));}
 if(!r.ok||!out.codes)return{ok:false,error:out.error||"sync failed"};
 const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");let added=0;
 for(const b in out.codes){if(!t[b])added++;t[b]=out.codes[b]}
 localStorage.setItem("ovl_unlocked",JSON.stringify(t));ovlBackupUnlocks();
 for(const k in (out.contentCodes||{}))localStorage.setItem("ovl_pending_code_"+k,out.contentCodes[k]);
 if(window.ovlSyncBatchFlags)ovlSyncBatchFlags();
 return{ok:true,batches:out.batches||[],added};
}catch(e){return{ok:false,error:"network"}}}
window.ovlSyncUnlocks=ovlSyncUnlocks;
function ovlLoadCheckout(){return new Promise(res=>{if(typeof Razorpay!=="undefined")return res(true);let done=false;const fin=v=>{if(!done){done=true;res(v)}};setTimeout(()=>fin(typeof Razorpay!=="undefined"),15000);const sc=document.createElement("script");sc.src="https://checkout.razorpay.com/v1/checkout.js";sc.onload=()=>fin(typeof Razorpay!=="undefined");sc.onerror=()=>fin(false);document.head.appendChild(sc)})}
async function ovlFetchTimeout(url,opts,ms){const ctl=("AbortController" in window)?new AbortController():null;const t=ctl?setTimeout(()=>ctl.abort(),ms||15000):null;try{return await fetch(url,Object.assign({},opts,ctl?{signal:ctl.signal}:{}))}finally{if(t)clearTimeout(t)}}
async function ovlPayOnline(batch,msgEl,coupon){if(window.__ovlPaying)return;window.__ovlPaying=true;const _btn=document.getElementById("ovlPayBtn");if(_btn){_btn.disabled=true;_btn.style.opacity=".65"}const _done=()=>{window.__ovlPaying=false;window.__ovlPayDismissAt=Date.now();if(_btn){_btn.disabled=false;_btn.style.opacity="";_btn.textContent=_btn.textContent.replace("⏳ Payment khuluchi…","💳 Pay Online — Automatic Unlock")}};if(!msgEl)msgEl={textContent:""};msgEl.textContent="Payment khuluchi…";if(_btn)_btn.textContent="⏳ Payment khuluchi…";try{msgEl.scrollIntoView&&msgEl.scrollIntoView({block:"center"})}catch(e){}
 try{const deviceId=await ovlDeviceId();const r=await ovlFetchTimeout(OVL_PAY_WORKER+"/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({batchId:batch.batchId,deviceId,coupon:coupon||""},ovlIdentity()))},15000);
 const o=await r.json();if(!r.ok){_done();msgEl.textContent="❌ "+(o.error||"Order failed")+" — QR re pay kari Telegram re pathaantu.";return}
 if(!o.key_id||!o.order_id||!o.amount){_done();msgEl.textContent="❌ Order could not be created — tap again, or pay via QR.";return}if(!(await ovlLoadCheckout())){_done();msgEl.textContent="❌ Payment page could not load — check your internet and tap again, or pay via QR.";return}const rzp=new Razorpay({key:o.key_id,amount:o.amount,currency:"INR",order_id:o.order_id,name:"Odisha Virtual Library",image:"https://odishavirtuallibrary.in/logo.png",description:batch.name,theme:{color:"#7b1e2b"},
 handler:async resp=>{msgEl.textContent="Payment milila, unlock hauchi…";try{
  const v=await ovlFetchTimeout(OVL_PAY_WORKER+"/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(resp)},20000);
  const out=await v.json();
  if(v.ok&&await window.ovlVerify(deviceId,batch.batchId,out.code)){try{for(const k in (out.contentCodes||{}))localStorage.setItem("ovl_pending_code_"+k,out.contentCodes[k])}catch(e){}try{const _p=JSON.parse(localStorage.getItem("ovl_payment_ids")||"[]");if(resp.razorpay_payment_id&&!_p.includes(resp.razorpay_payment_id)){_p.push(resp.razorpay_payment_id);localStorage.setItem("ovl_payment_ids",JSON.stringify(_p))}}catch(e){}
  msgEl.textContent="✅ Payment success — Unlocked!";ovlSyncUnlocks({paymentId:resp.razorpay_payment_id}).finally(()=>setTimeout(()=>location.reload(),900))}
  else{_done();msgEl.textContent="Payment done but unlock failed. Payment ID: "+resp.razorpay_payment_id+" — @bunnytapas ku pathaantu."}}catch(e){_done();msgEl.textContent="Payment done, network issue. Payment ID: "+resp.razorpay_payment_id+" — @bunnytapas ku pathaantu, unlock heijiba."}},
 modal:{escape:false,backdropclose:false,ondismiss:()=>{_done();msgEl.textContent="Payment cancelled. The QR option is also available."}}});rzp.on("payment.failed",r=>{_done();msgEl.textContent="❌ Payment failed"+(r&&r.error&&r.error.description?": "+r.error.description:"")+" — please try again or pay via QR."});rzp.open();setTimeout(()=>{if(window.__ovlPaying&&!document.querySelector(".razorpay-container")){msgEl.textContent="Payment page is not opening — check your internet and tap again, or pay via QR.";_done()}},20000);
 }catch(e){_done();msgEl.textContent="❌ Network error — QR re pay kari Telegram re pathaantu."}}
window.ovlPayOnline=ovlPayOnline;
async function ovlVerify(deviceId,batchId,code){code=(code||"").trim().replace(/\s+/g,"");
 let okBatch=null;
 if(await ovlCheck(deviceId,batchId,code))okBatch=batchId;
 else if((batchId==="math-reasoning-english-set"||batchId==="computer-4007")&&await ovlCheck(deviceId,"mre-computer-combo",code))okBatch="mre-computer-combo"; else if(["aso-batch","si-batch","osssc-batch","peo-batch"].includes(batchId)&&await ovlCheck(deviceId,"combo-all",code))okBatch="combo-all"; else if(batchId!=="all-batch-combo"&&await ovlCheck(deviceId,"all-batch-combo",code))okBatch="all-batch-combo";
 if(okBatch){const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");t[okBatch]=code;if(okBatch==="combo-all"||okBatch==="all-batch-combo"||okBatch==="mre-computer-combo")t[batchId]=code;localStorage.setItem("ovl_unlocked",JSON.stringify(t));if(window.ovlBackupUnlocks)ovlBackupUnlocks();return true}
 return false}
function ovlIsUnlocked(batchId){try{const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");return !!(t[batchId]||t["all-batch-combo"]||(["aso-batch","si-batch","osssc-batch","peo-batch"].includes(batchId)&&t["combo-all"])||((batchId==="math-reasoning-english-set"||batchId==="computer-4007")&&t["mre-computer-combo"]))}catch(e){return false}}
async function ovlUnlockPanel(el,batch){const id=await ovlDeviceId();
 const dispPrice=OVL_PRICES[batch.batchId]||batch.price;const couponPrice={"combo-all":399,"all-batch-combo":599,"combined-fresher":199,"mre-computer-combo":159}[batch.batchId];const couponCode={"combo-all":"OVL","all-batch-combo":"OVL","combined-fresher":"OVL","mre-computer-combo":"COMBO"}[batch.batchId];const price=dispPrice>0?("₹"+dispPrice+(couponPrice?" (Coupon "+couponCode+" = ₹"+couponPrice+")":"")):"Price: Contact @bunnytapas";
 el.innerHTML=`<div class="card"><h2>🔒 ${batch.name}</h2>
 <div style="border:2px solid #1e7d32;background:#e8f5e9;border-radius:12px;padding:12px;margin:10px 0">
 <p style="margin:0 0 6px"><b>✅ Already paid? Do NOT pay again.</b></p>
 <p style="font-size:14px;margin:0 0 8px">Login with the same Gmail used at payment — unlock restores automatically. Or enter your Payment ID (pay_... in your Razorpay receipt / email):</p>
 <input type="text" id="ovlPayIdIn" maxlength="60" placeholder="Payment ID (pay_...)" autocomplete="off">
 <div class="actions"><button type="button" class="btn" id="ovlRestoreBtn" style="background:#1e7d32;color:#fff">Restore Unlock — Free</button></div>
 <p style="font-size:13px;margin:6px 0 0">Paid by QR and got a code on Telegram? Paste that code in Step 4 below (same phone/browser). New phone + QR payment: send payment screenshot on Telegram once.</p></div>
 <p><b>${price}</b></p>${batch.batchId==="mre-computer-combo"?'<span class="ovl-combo-badge ovl-combo-modal">🎁 Coupon <b>COMBO</b> : <s>₹399</s> → only ₹159!</span>':batch.batchId==="combo-all"?'<span class="ovl-combo-badge ovl-combo-modal">🎁 Coupon <b>OVL</b> : <s>₹599</s> → only ₹399!</span>':batch.batchId==="all-batch-combo"?'<span class="ovl-combo-badge ovl-combo-modal">🎁 Coupon <b>OVL</b> : <s>₹799</s> → only ₹599!</span>':""}
 ${dispPrice>0?`${couponPrice?'<input type="text" id="ovlCoupon" placeholder="Coupon code ('+couponCode+' = ₹'+couponPrice+')" autocomplete="off" style="text-transform:uppercase">':""}<div class="actions"><button type="button" class="btn gold" id="ovlPayBtn">💳 Pay Online ₹${dispPrice} — Automatic Unlock</button></div><p style="font-size:13px">UPI / Card / NetBanking — payment pare automatic unlock.</p><p>— OR —</p>`:""}
 <p>Step 1 – Pay: Scan the QR and pay.${couponPrice?" <b>Coupon "+couponCode+" — pay ₹"+couponPrice+" via QR (not ₹"+dispPrice+"), and write "+couponCode+" in the Telegram message.</b>":""}</p>
 <img class="qr" src="assets/phonepe-qr.png" alt="PhonePe QR – Odisha Virtual Library">
 <p>Step 2 – Your Device ID:</p><div class="device-id">${id}</div>
 <div class="actions"><button type="button" class="btn ghost" id="ovlCopy">Copy Device ID</button>
 <a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" href="${OVL_CONFIG.telegram}">Step 3 – Send on Telegram</a></div>
 <p style="font-size:14px">Message: "Payment done for ${batch.name}. Device ID: ${id}. Screenshot attached."</p>
 <p>Step 4 – Paste Unlock Code (copy it from Telegram and paste here):</p><input type="text" id="ovlCodeIn" maxlength="200" placeholder="Paste unlock code here" autocomplete="off">
 <div class="actions"><button type="button" class="btn" id="ovlUnlockBtn">Unlock</button></div>
 <p id="ovlMsg"></p><p style="font-size:14px">1 code = 1 device. A shared code will not work.</p></div>`;
 const _pb=el.querySelector("#ovlPayBtn");if(_pb)_pb.onclick=()=>ovlPayOnline(batch,el.querySelector("#ovlMsg"),(el.querySelector("#ovlCoupon")||{}).value);const _cp=el.querySelector("#ovlCoupon");if(_cp&&_pb)_cp.oninput=()=>{_pb.textContent=_cp.value.trim().toUpperCase()===couponCode?"💳 Pay Online ₹"+couponPrice+" — Automatic Unlock":"💳 Pay Online ₹"+dispPrice+" — Automatic Unlock"};
 el.querySelector("#ovlCopy").onclick=()=>navigator.clipboard.writeText(id);
 try{const _sp=JSON.parse(localStorage.getItem("ovl_payment_ids")||"[]");if(_sp.length)el.querySelector("#ovlPayIdIn").value=_sp[_sp.length-1]}catch(e){}
 ovlSyncUnlocks().then(out=>{if(out.ok&&(out.batches||[]).includes(batch.batchId)){const m=el.querySelector("#ovlMsg");if(m)m.textContent="✅ Unlock restored!";setTimeout(()=>location.reload(),600)}}).catch(()=>{});
 const _rb=el.querySelector("#ovlRestoreBtn");if(_rb)_rb.onclick=async()=>{const pid=(el.querySelector("#ovlPayIdIn").value||"").trim();const m=el.querySelector("#ovlMsg");m.textContent="Restoring…";const out=await ovlSyncUnlocks(pid?{paymentId:pid}:{});if(out.ok&&(out.batches||[]).length){m.textContent="✅ Unlock restored!";setTimeout(()=>location.reload(),800)}else m.textContent="❌ "+(out.error||"Restore failed")+" — login with Gmail and try again, or check your Payment ID."};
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
const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");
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
window.ovlVerify=async function(deviceId,batchId,code){const ok=await _ovlVerifyOrig(deviceId,batchId,code);if(ok)ovlSyncBatchFlags();return ok};
setTimeout(async()=>{const back=await ovlRestoreFromIdb();const out=await ovlSyncUnlocks();if((back>0||(out.ok&&out.added>0))&&!sessionStorage.getItem("ovl_synced_reload")){try{sessionStorage.setItem("ovl_synced_reload","1")}catch(e){}location.reload()}},1200);
