// 共有の荷物だけを預かる。ページやスクリプトの通信には介入しない。
self.addEventListener("install", e => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "POST") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname !== "/app/share") return;
  const origin = req.headers.get("Origin");
  if (origin && origin !== "null" && origin !== url.origin) return;
  e.respondWith(receive(req).catch(() => Response.redirect(url.origin + "/app/?shared=error", 303)));
});

async function receive(req) {
  const form = await req.formData();
  const images = form.getAll("images").filter(f => f instanceof File && f.size && f.type.startsWith("image/"));
  const receipt = crypto.randomUUID();
  const item = { receipt, at: Date.now(), images: images.slice(0, 10), more: images.length > 10 };
  for (const key of ["title", "text", "url"]) {
    const value = form.get(key);
    item[key] = typeof value === "string" ? value : "";
  }
  await new Promise((resolve, reject) => {
    const open = indexedDB.open("tottoku-share", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("inbox", { autoIncrement: true });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("inbox", "readwrite");
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      tx.objectStore("inbox").add(item);
      db.close();
    };
  });
  return Response.redirect(self.location.origin + "/app/?shared=" + receipt, 303);
}
