/* OVL social footer — real links only */
(function(){if(document.getElementById('ovl-social-footer'))return;
var L=[['Telegram','https://t.me/Target_ASO'],['WhatsApp Channel','https://whatsapp.com/channel/0029Vah188RFXUuUkPxiMa1u'],['YouTube','https://shorturl.at/Ulwjw'],['Facebook','https://facebook.com/OdishaVirtualLibrary'],['Instagram','https://www.instagram.com/odisha_virtual_library']];
var f=document.createElement('footer');f.id='ovl-social-footer';
f.setAttribute('style','margin:24px auto 0;padding:18px 14px 86px;text-align:center;font-family:Inter,system-ui,sans-serif;color:#5b6478;font-size:13px;max-width:900px');
f.innerHTML='<div style="font-weight:800;color:#0e2a78;margin-bottom:10px">Odisha Virtual Library</div>'+L.map(function(x){return '<a href="'+x[1]+'" target="_blank" rel="noopener" style="display:inline-block;margin:4px;padding:8px 12px;border:1px solid #d5e0fb;border-radius:999px;background:#eef3ff;color:#2454d6;text-decoration:none;font-weight:700">'+x[0]+'</a>'}).join('')+'<div style="margin-top:10px">Free Daily Quiz · Live Test · PYQ</div>';
(document.body||document.documentElement).appendChild(f);})();
/* alt fixer */(function(){function f(){document.querySelectorAll('img:not([alt]),img[alt=""]').forEach(function(i){i.alt='Odisha Virtual Library logo'})}f();new MutationObserver(f).observe(document.documentElement,{childList:true,subtree:true})})();
