/* OVL Unlock v3 — public-key verification only. Private signing key is NOT on this site;
   it lives only in the owner's offline generator file. Codes are ECDSA P-256 signatures
   over "deviceId|batchId", base64url. Copy-paste code from Telegram. */
window.OVL_CONFIG={telegram:"https://t.me/bunnytapas",publicJwk:{"ext":true,"kty":"EC","x":"dw2TgttDkkpIPBthdu03zU2RogMI8_DBwGit1BArnlg","y":"1k19bJSKikb1PjfqpUURxo9UwecvGxMh9nu7bGMm8-8","crv":"P-256"}};
function ovlRand(n){const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";crypto.getRandomValues(new Uint8Array(n)).forEach(b=>s+=c[b%c.length]);return s}
function idbSet(k,v){return new Promise(r=>{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{const tx=q.result.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);tx.oncomplete=()=>r()};q.onerror=()=>r()})}
function idbGet(k){return new Promise(r=>{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{const g=q.result.transaction("kv").objectStore("kv").get(k);g.onsuccess=()=>r(g.result);g.onerror=()=>r()};q.onerror=()=>r()})}
async function ovlDeviceId(){let id=localStorage.getItem("ovl_device_id")||await idbGet("ovl_device_id");
 if(!id){id="OVL-"+ovlRand(4)+"-"+ovlRand(4)}
 localStorage.setItem("ovl_device_id",id);await idbSet("ovl_device_id",id);return id}
function ovlB64uToBytes(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out}
async function ovlCheck(deviceId,batchId,code){try{
 const key=await crypto.subtle.importKey("jwk",OVL_CONFIG.publicJwk,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
 return await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,ovlB64uToBytes(code),new TextEncoder().encode(deviceId+"|"+batchId));
}catch(e){return false}}
async function ovlVerify(deviceId,batchId,code){code=(code||"").trim().replace(/\s+/g,"");
 let okBatch=null;
 if(await ovlCheck(deviceId,batchId,code))okBatch=batchId;
 else if(batchId!=="combo-all"&&await ovlCheck(deviceId,"combo-all",code))okBatch="combo-all";
 if(okBatch){const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");t[okBatch]=code;if(okBatch==="combo-all")t[batchId]=code;localStorage.setItem("ovl_unlocked",JSON.stringify(t));return true}
 return false}
function ovlIsUnlocked(batchId){try{const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");return !!(t[batchId]||t["combo-all"])}catch(e){return false}}
async function ovlUnlockPanel(el,batch){const id=await ovlDeviceId();
 const price=batch.price>0?("₹"+batch.price):"Price: Contact @bunnytapas";
 el.innerHTML=`<div class="card"><h2>🔒 ${batch.name}</h2><p><b>${price}</b></p>
 <p>Step 1 – Pay: QR scan କରି pay କରନ୍ତୁ / Scan the QR and pay.</p>
 <img class="qr" src="assets/phonepe-qr.png" alt="PhonePe QR – Odisha Virtual Library">
 <p>Step 2 – Your Device ID:</p><div class="device-id">${id}</div>
 <div class="actions"><button class="btn ghost" id="ovlCopy">Copy Device ID</button>
 <a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" href="${OVL_CONFIG.telegram}">Step 3 – Send on Telegram</a></div>
 <p style="font-size:14px">Message: "Payment done for ${batch.name}. Device ID: ${id}. Screenshot attached."</p>
 <p>Step 4 – Paste Unlock Code (Telegram ru copy kari paste karantu):</p><input type="text" id="ovlCodeIn" maxlength="200" placeholder="Paste unlock code here" autocomplete="off">
 <div class="actions"><button class="btn" id="ovlUnlockBtn">Unlock</button></div>
 <p id="ovlMsg"></p><p style="font-size:14px">1 code = 1 device. Code share କଲେ କାମ କରିବ ନାହିଁ।</p></div>`;
 el.querySelector("#ovlCopy").onclick=()=>navigator.clipboard.writeText(id);
 el.querySelector("#ovlUnlockBtn").onclick=async()=>{const ok=await ovlVerify(id,batch.batchId,el.querySelector("#ovlCodeIn").value);
  el.querySelector("#ovlMsg").textContent=ok?"✅ Unlocked!":"❌ Wrong code for this device. Check Device ID and try again.";
  if(ok)setTimeout(()=>location.reload(),800)}}

/* Single unlock (owner 2026-12-13): day/mock files in batch/ have their own legacy
   Batch Password gate that only checks localStorage ovl_batch_<batch> against the
   SHA-256 hash already published inside those files. When the QR/Device-ID code
   has unlocked a batch (ovl_unlocked), seed that flag so the code alone opens the
   test - no second password. Runs on load (already-unlocked students) and after
   a fresh ovlVerify. Locked guests get nothing seeded. */
function ovlSyncBatchFlags(){try{
const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");
const combo=!!t["combo-all"];
const has=(...ids)=>ids.some(id=>!!t[id]);
const mainHash="7756c616a31c4bf49bce190cb403f931abb32f8eeadb7d13980dce41c4278d6e";
const cuseHash="0dde716c9de02f8d72467964d1cc60ea300ccee23ada63bbd4057af86ffb4276";
if(combo||has("aso-batch","aso"))localStorage.setItem("ovl_batch_aso",mainHash);
if(combo||has("si-batch","si"))localStorage.setItem("ovl_batch_si",mainHash);
if(combo||has("ssb-batch","ssb"))localStorage.setItem("ovl_batch_ssb",mainHash);
if(combo||has("osssc-batch","osssc","cuse"))localStorage.setItem("ovl_batch_cuse",cuseHash);
}catch(e){}}
window.ovlSyncBatchFlags=ovlSyncBatchFlags;
ovlSyncBatchFlags();
const _ovlVerifyOrig=ovlVerify;
window.ovlVerify=async function(deviceId,batchId,code){const ok=await _ovlVerifyOrig(deviceId,batchId,code);if(ok)ovlSyncBatchFlags();return ok};
