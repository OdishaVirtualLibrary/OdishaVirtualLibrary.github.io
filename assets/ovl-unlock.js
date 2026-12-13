/* OVL Unlock — staging. SECRET is a PLACEHOLDER: owner sets real secret only in
   private admin codegen + server (Firebase Function) before live. Never ship real secret in public JS. */
window.OVL_CONFIG={secretPlaceholder:"CHANGE_ME_OWNER_SECRET_NOT_REAL",telegram:"https://t.me/bunnytapas"};
function ovlRand(n){const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";crypto.getRandomValues(new Uint8Array(n)).forEach(b=>s+=c[b%c.length]);return s}
function idbSet(k,v){return new Promise(r=>{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{const tx=q.result.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);tx.oncomplete=()=>r()};q.onerror=()=>r()})}
function idbGet(k){return new Promise(r=>{const q=indexedDB.open("ovl",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>{const g=q.result.transaction("kv").objectStore("kv").get(k);g.onsuccess=()=>r(g.result);g.onerror=()=>r()};q.onerror=()=>r()})}
async function ovlDeviceId(){let id=localStorage.getItem("ovl_device_id")||await idbGet("ovl_device_id");
 if(!id){id="OVL-"+ovlRand(4)+"-"+ovlRand(4)}
 localStorage.setItem("ovl_device_id",id);await idbSet("ovl_device_id",id);return id}
async function ovlCode(deviceId,batchId,secret){const enc=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const sig=new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(deviceId+"|"+batchId)));
 const b32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";let bits=0,val=0,out="";
 for(const b of sig){val=(val<<8)|b;bits+=8;while(bits>=5){out+=b32[(val>>>(bits-5))&31];bits-=5;if(out.length===8)return out}}return out}
async function ovlVerify(deviceId,batchId,code){code=(code||"").trim().toUpperCase();
 const ok=code===await ovlCode(deviceId,batchId,OVL_CONFIG.secretPlaceholder)||
          code===await ovlCode(deviceId,"combo-all",OVL_CONFIG.secretPlaceholder);
 if(ok){const t=JSON.parse(localStorage.getItem("ovl_unlocked")||"{}");t[batchId]=code;localStorage.setItem("ovl_unlocked",JSON.stringify(t))}return ok}
function ovlIsUnlocked(batchId){try{return !!JSON.parse(localStorage.getItem("ovl_unlocked")||"{}")[batchId]}catch(e){return false}}
async function ovlUnlockPanel(el,batch){const id=await ovlDeviceId();
 const price=batch.price>0?("₹"+batch.price):"Price: Contact @bunnytapas";
 el.innerHTML=`<div class="card"><h2>🔒 ${batch.name}</h2><p><b>${price}</b></p>
 <p>Step 1 – Pay: QR scan କରି pay କରନ୍ତୁ / Scan the QR and pay.</p>
 <img class="qr" src="assets/phonepe-qr.png" alt="PhonePe QR – Odisha Virtual Library">
 <p>Step 2 – Your Device ID:</p><div class="device-id">${id}</div>
 <div class="actions"><button class="btn ghost" id="ovlCopy">Copy Device ID</button>
 <a class="btn gold" style="text-align:center;text-decoration:none" target="_blank" href="${OVL_CONFIG.telegram}">Step 3 – Send on Telegram</a></div>
 <p style="font-size:14px">Message: "Payment done for ${batch.name}. Device ID: ${id}. Screenshot attached."</p>
 <p>Step 4 – Enter Unlock Code:</p><input type="text" id="ovlCodeIn" maxlength="8" placeholder="8-character code">
 <div class="actions"><button class="btn" id="ovlUnlockBtn">Unlock</button></div>
 <p id="ovlMsg"></p><p style="font-size:14px">1 code = 1 device. Code share କଲେ କାମ କରିବ ନାହିଁ।</p></div>`;
 el.querySelector("#ovlCopy").onclick=()=>navigator.clipboard.writeText(id);
 el.querySelector("#ovlUnlockBtn").onclick=async()=>{const ok=await ovlVerify(id,batch.batchId,el.querySelector("#ovlCodeIn").value);
  el.querySelector("#ovlMsg").textContent=ok?"✅ Unlocked!":"❌ Wrong code for this device. Check Device ID and try again.";
  if(ok)setTimeout(()=>location.reload(),800)}}
