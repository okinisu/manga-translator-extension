(() => {
  const MAX_BYTES = 256 * 1024 * 1024,
    MAX_EPISODES = 3,
    TTL = 7 * 24 * 60 * 60 * 1000,
    REVISION =
      'tflite-nvidia-full-fp16-option-v9-rt-detr-onnx-native130-row-gather-expanded-decoder-fp16-finalnorm32-amd-capture-cpu123-int8-js-topk-v3-window1800-overlap400-score-bubble048-free048-pad12';
  function key(input) {
    const u = new URL(input.url);
    return JSON.stringify([
      REVISION,
      u.origin + u.pathname,
      u.searchParams.get('titleId'),
      u.searchParams.get('no'),
      input.urls,
      input.detectorBackend || 'wasm',
      input.detectorGpuPower || 'high-performance',
      input.detectorGpuPrecision || 'auto',
      ['on', 'off'].includes(input.detectorGpuCapture) ? input.detectorGpuCapture : 'auto',
    ]);
  }
  function windowKey(input, part, width) {
    return JSON.stringify([key(input), width, part.y, part.height, part.ownTop, part.ownBottom]);
  }
  function validWindow(value, input, part, width) {
    return (
      !!value &&
      value.cacheKey === windowKey(input, part, width) &&
      typeof value.detectionBackend === 'string' &&
      typeof value.detectionGPU === 'string' &&
      Array.isArray(value.records) &&
      value.records.every(
        (r) =>
          r &&
          (!r.cropBlob || (r.cropBlob instanceof Blob && r.cropBlob.size > 0)) &&
          r.box &&
          ['x', 'y', 'width', 'height'].every((k) => Number.isFinite(r.box[k])) &&
          r.box.width > 0 &&
          r.box.height > 0,
      )
    );
  }
  function bytes(value) {
    return (
      value.sources.reduce((n, s) => n + s.blob.size, 0) +
      value.chapter.records.reduce((n, r) => n + (r.cropBlob?.size || 0), 0) +
      JSON.stringify(value.chapter.images).length * 2 +
      value.chapter.records.length * 1024
    );
  }
  function valid(value, input, now = Date.now()) {
    return (
      !!value &&
      value.id === key(input) &&
      now - value.created < TTL &&
      Array.isArray(value.sources) &&
      value.sources.length === input.urls.length &&
      value.sources.every(
        (s) => s.blob instanceof Blob && s.blob.size > 0 && s.width >= 100 && s.height > 0,
      ) &&
      Array.isArray(value.chapter?.images) &&
      value.chapter.images.length === input.urls.length &&
      value.chapter.images.every(
        (im, i) =>
          im.src === input.urls[i] &&
          im.width === value.sources[i].width &&
          im.height === value.sources[i].height,
      ) &&
      Array.isArray(value.chapter.records) &&
      value.chapter.records.every((r) => r && (!r.cropBlob || r.cropBlob instanceof Blob) && r.box)
    );
  }
  function evict(entries, now = Date.now()) {
    const ordered = [...entries].sort((a, b) => b.used - a.used),
      drop = [];
    let size = 0,
      count = 0;
    for (const e of ordered) {
      if (now - e.created >= TTL || ++count > MAX_EPISODES || size + e.bytes > MAX_BYTES) drop.push(e.id);
      else size += e.bytes;
    }
    return drop;
  }
  async function get(input) {
    const id = key(input),
      v = await BatchStore.getEpisode(id);
    if (!valid(v, input)) {
      if (v) await BatchStore.removeEpisode(id);
      return null;
    }
    v.used = Date.now();
    await BatchStore.putEpisode(v);
    return v;
  }
  async function put(input, chapter, sourceRefs = []) {
    const sources = [];
    for (let i = 0; i < input.urls.length; i++) {
      const s = sourceRefs[i] ?? (await BatchStore.get(input.id + ':source:' + i));
      if (!s) throw Error('保存する元画像がありません。');
      sources.push({ blob: s.blob, width: s.width, height: s.height });
    }
    const value = { id: key(input), created: Date.now(), used: Date.now(), sources, chapter };
    value.bytes = bytes(value);
    if (value.bytes > MAX_BYTES) return false;
    await BatchStore.putEpisode(value);
    for (const id of evict(await BatchStore.listEpisodes())) await BatchStore.removeEpisode(id);
    return true;
  }
  const api = {
    key,
    windowKey,
    validWindow,
    bytes,
    valid,
    evict,
    get,
    put,
    clear: () => BatchStore.clearEpisodes(),
    MAX_BYTES,
    TTL,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.EpisodeCache = api;
})();
