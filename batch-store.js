(() => {
  let connection;
  function db() {
    if (!connection)
      connection = new Promise((resolve, reject) => {
        const r = indexedDB.open('manga-image-queue', 2);
        r.onupgradeneeded = () => {
          for (const name of ['jobs', 'episodes'])
            if (!r.result.objectStoreNames.contains(name))
              r.result.createObjectStore(name, { keyPath: 'id' });
        };
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
    return connection;
  }
  async function operation(mode, fn, store = 'jobs') {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction(store, mode);
      let value;
      const r = fn(t.objectStore(store));
      r.onsuccess = () => {
        value = r.result;
      };
      t.oncomplete = () => resolve(value);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || Error('画像保存を中断しました。'));
    });
  }
  async function putMany(values) {
    if (!values.length) return;
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction('jobs', 'readwrite');
      t.oncomplete = () => resolve();
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || Error('画像保存を中断しました。'));
      try {
        const store = t.objectStore('jobs');
        for (const value of values) store.put(value);
      } catch (e) {
        try {
          t.abort();
        } catch {}
        reject(e);
      }
    });
  }
  async function dataURL(blob) {
    const a = new Uint8Array(await blob.arrayBuffer());
    if (typeof a.toBase64 === 'function') return 'data:' + blob.type + ';base64,' + a.toBase64();
    let text = '';
    for (let i = 0; i < a.length; i += 32768) text += String.fromCharCode(...a.subarray(i, i + 32768));
    return 'data:' + blob.type + ';base64,' + btoa(text);
  }
  globalThis.BatchStore = {
    putMany,
    put: (v) => operation('readwrite', (s) => s.put(v)),
    get: (id) => operation('readonly', (s) => s.get(id)),
    remove: (id) => operation('readwrite', (s) => s.delete(id)),
    getEpisode: (id) => operation('readonly', (s) => s.get(id), 'episodes'),
    listEpisodes: () => operation('readonly', (s) => s.getAll(), 'episodes'),
    putEpisode: (v) => operation('readwrite', (s) => s.put(v), 'episodes'),
    removeEpisode: (id) => operation('readwrite', (s) => s.delete(id), 'episodes'),
    clearEpisodes: () => operation('readwrite', (s) => s.clear(), 'episodes'),
    clear: () => operation('readwrite', (s) => s.clear()),
    dataURL,
  };
})();
