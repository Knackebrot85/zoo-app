// Zoo-App 2.98: Wichtige Zoo-Links (Tierlexikon, Jungtiere, Zooplan …) als Knöpfe auf der Park-Seite
// Die App-Dateien werden im Gerät zwischengespeichert. Ohne Netz startet die App trotzdem.
const CACHE='zoo-app-v108';
const DATEIEN=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./tierwelt-ch.json','./tierwelt-sued.json','./tierwelt-nachbar.json','./parkpreise.json','./parkdoku.json','./parklinks.json','./lexikon-mehr.js','./tierbilder/liste.json','./kategoriebilder/liste.json','./parkbilder/liste.json','./pdf/html2canvas.min.js','./pdf/jspdf.umd.min.js','./pdf/html2pdf.min.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js','https://unpkg.com/qrcode-generator@1.4.4/qrcode.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(DATEIEN.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const eigen=u.origin===location.origin;
  const bib=u.hostname==='unpkg.com';
  const kachel=/tile\.openstreetmap\.org$/.test(u.hostname);
  if(eigen){
    // Zuerst Netz (damit neue Versionen sofort kommen), ohne Netz aus dem Speicher
    e.respondWith(fetch(r,{cache:'no-cache'}).then(a=>{const k=a.clone();caches.open(CACHE).then(c=>c.put(r,k));return a})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(a=>a||caches.match('./index.html'))));
  }else if(bib||kachel){
    // Bibliotheken und Kartenkacheln: zuerst Speicher, sonst Netz (Kacheln, die du schon angesehen hast, gehen offline)
    e.respondWith(caches.match(r).then(a=>a||fetch(r).then(b=>{if(b.ok||b.type==='opaque'){const k=b.clone();caches.open(CACHE+'-karte').then(c=>c.put(r,k))}return b})));
  }
});
