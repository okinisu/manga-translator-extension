importScripts('block-tensor.js');
importScripts('tensor-convolution.js');
importScripts(
  'collage-core.js',
  'postprocess-core.js',
  'nhwc-pixel-core.js',
  'litert-gpu-core.js',
  'gpu-input-core.js',
  'vendor/litert/litert.min.js',
  'topk-gpu-core.js',
);
(() => {
  let model,
    backbone,
    environment,
    device,
    gpuCheck,
    inputBuffer,
    inputTensor,
    config,
    gpuInfo = null,
    backend = 'wasm',
    precision = 'FP32',
    mode = 'auto',
    reason = '',
    debugEnabled = false,
    startupDebug,
    busy = false,
    lastInferenceMs = 0,
    lostReason = '',
    threads = 1,
    scoreIndex = 0,
    boxIndex = 1,
    inputBufferTypes = [],
    partial = false,
    fullHalf = false,
    startOptions = {};
  let canvas,
    context,
    values,
    gpuInput,
    gpuInputDisabled = false,
    allowGPUInput = false;

  const status = () => ({
    backend,
    reason,
    modelPrecision: precision,
    graphCaptureEnabled: false,
    inferenceMs: lastInferenceMs,
    gpuInfo,
    threads,
    ...(debugEnabled ? { debug: startupDebug } : {}),
  });
  async function release() {
    try {
      inputTensor?.delete();
    } finally {
      inputTensor = null;
      gpuInput?.close();
      gpuInput = null;
      inputBuffer?.destroy();
      inputBuffer = null;
      model?.delete();
      model = null;
      backbone?.delete();
      backbone = null;
      environment?.delete();
      environment = null;
      globalThis.topkGuard?.close();
      globalThis.topkGuard = null;
      globalThis.tensorGuard?.close();
      globalThis.tensorGuard = null;
      globalThis.blockGuard?.close();
      globalThis.blockGuard = null;
      gpuCheck?.close();
      gpuCheck = null;
      device?.destroy();
      device = null;
      gpuInfo = null;
      partial = false;
    }
  }
  async function run(inputValues, width, height) {
    if (lostReason) throw Error(lostReason);
    let input = inputTensor,
      owned = false,
      output = [],
      middle = [];
    if (input) {
      if (inputValues) device.queue.writeBuffer(inputBuffer, 0, inputValues);
    } else {
      input = new LiteRT.Tensor(inputValues, [1, 640, 640, 3], environment);
      owned = true;
    }
    try {
      if (backbone) {
        middle = await backbone.run(input);
        output = await model.run(middle);
      } else output = await model.run(input);
      if (output.length !== 2) throw Error('LiteRT出力の数が不正です。');
      const data = await Promise.all(output.map((t) => t.data()));
      await gpuCheck?.verify();
      return MangaPostprocess.select(data[scoreIndex], data[boxIndex], width, height);
    } finally {
      for (const tensor of output) tensor.delete();
      for (const tensor of middle) tensor.delete();
      if (owned) input.delete();
    }
  }
  async function open(accelerator, m) {
    const tensorMode = m.precision === 'tensor-int8' ? 'int8' : m.precision === 'tensor-fp16' ? 'fp16' : null;
    if (tensorMode) m = { ...m, precision: 'fp16-full' };
    let tensorEnabled = false;
    allowGPUInput = false;
    backend = accelerator === 'webgpu' ? 'webgpu' : 'wasm';
    threads = backend === 'wasm' ? Math.max(1, Math.min(4, Number(m.threads) || 1)) : 1;
    precision = 'FP32';
    lostReason = '';
    partial = false;
    fullHalf = false;
    if (backend === 'webgpu') {
      const adapter = await navigator.gpu?.requestAdapter({
        powerPreference: m.powerPreference === 'low-power' ? 'low-power' : 'high-performance',
      });
      if (!adapter || adapter.isFallbackAdapter === true) throw Error('推論用GPUを取得できません。');
      const vendor = (adapter.info?.vendor || '').toLowerCase();
      const validated =
        config.partialFP16?.validated === true &&
        config.partialFP16.vendors?.includes(vendor) &&
        config.partialFP16.architectures?.includes(adapter.info?.architecture || '');
      const fullValidated =
        config.fullFP16?.validated === true &&
        config.fullFP16.vendors?.includes(vendor) &&
        config.fullFP16.architectures?.includes(adapter.info?.architecture || '');
      fullHalf = m.precision === 'fp16-full' && adapter.features.has('shader-f16') && fullValidated;
      partial =
        fullHalf ||
        (m.precision !== 'fp32' &&
          m.precision !== 'fp16-full' &&
          adapter.features.has('shader-f16') &&
          validated);
      if (['fp16', 'fp16-full'].includes(m.precision) && !partial)
        reason = 'FP16未対応または未検証のGPUのためFP32で実行します。';
      allowGPUInput =
        config.gpuInput?.validated === true &&
        config.gpuInput.adapters?.some(
          (a) => a.vendor === vendor && a.architecture === (adapter.info?.architecture || ''),
        );
      tensorEnabled =
        !!tensorMode &&
        fullHalf &&
        adapter.info?.subgroupMaxSize === 32 &&
        adapter.features.has('subgroups') &&
        adapter.features.has('chromium-experimental-subgroup-matrix') &&
        Array.from(adapter.info.subgroupMatrixConfigs || []).some(
          (c) =>
            c.M === 16 &&
            c.N === 16 &&
            c.K === (tensorMode === 'int8' ? 32 : 16) &&
            c.componentType === (tensorMode === 'int8' ? 'i8' : 'f16') &&
            c.resultComponentType === (tensorMode === 'int8' ? 'i32' : 'f32'),
        );
      if (tensorMode && !tensorEnabled)
        reason = 'Tensor Core用の行列命令に未対応のため通常のFP16／FP32で実行します。';
      device = await adapter.requestDevice({
        requiredFeatures: (partial ? ['shader-f16'] : []).concat(
          tensorEnabled ? ['subgroups', 'chromium-experimental-subgroup-matrix'] : [],
        ),
      });
      globalThis.blockGuard =
        tensorEnabled && tensorMode === 'int8'
          ? MangaBlockTensor.install(
              device,
              'int8',
              vendor === 'nvidia' && adapter.info?.architecture === 'lovelace' ? 128 : 64,
            )
          : null;
      globalThis.tensorGuard = tensorEnabled ? MangaTensorConvolution.install(device, tensorMode) : null;
      gpuCheck = MangaLiteRtGpu.install(
        device,
        partial,
        (fullHalf && config.fullFP16?.halfConvolution?.validated === true) ||
          (!fullHalf && partial && config.partialFP16?.halfConvolution?.validated === true),
        fullHalf &&
          (!tensorMode || tensorMode === 'int8') &&
          vendor === 'nvidia' &&
          adapter.info?.architecture === 'lovelace',
      );
      const info = device.adapterInfo || adapter.info || {};
      gpuInfo = {
        modelPrecision: precision,
        isFallbackAdapter: false,
        shaderF16: device.features.has('shader-f16'),
        adapterShaderF16: adapter.features.has('shader-f16'),
      };
      for (const key of ['vendor', 'architecture', 'device', 'description'])
        gpuInfo[key] = typeof info[key] === 'string' ? info[key].trim() : '';
      const currentDevice = device;
      device.lost.then((info) => {
        if (device !== currentDevice) return;
        lostReason = 'GPUデバイスが停止しました：' + (info.message || info.reason);
      });
    }
    try {
      if (
        device &&
        fullHalf &&
        !tensorMode &&
        config.gpuTopK?.validated === true &&
        gpuInfo?.vendor === 'nvidia' &&
        gpuInfo?.architecture === 'lovelace'
      )
        globalThis.topkGuard = MangaTopKGpu.install(device);
      environment = await LiteRT.Environment.create({ webGpuDevice: device || null });
      const options = { accelerator, environment, cpuOptions: { numThreads: threads } };
      if (fullHalf) {
        model = await LiteRT.loadAndCompile(
          new URL('vendor/litert/detector_optimized.tflite', location.href),
          { ...options, gpuOptions: { precision: 'fp16' } },
        );
        precision = tensorEnabled
          ? tensorMode === 'int8'
            ? '部分INT8＋Tensor Core（残りFP16・実験）'
            : 'FP16＋Tensor Core（実験）'
          : 'FP16（全体・速度優先）';
      } else if (partial) {
        backbone = await LiteRT.loadAndCompile(new URL(config.partialFP16.backbone.file, location.href), {
          ...options,
          gpuOptions: { precision: 'fp16' },
        });
        model = await LiteRT.loadAndCompile(new URL(config.partialFP16.head.file, location.href), {
          ...options,
          gpuOptions: { precision: 'fp32' },
        });
        precision = '部分FP16（特徴抽出）';
      } else
        model = await LiteRT.loadAndCompile(
          new URL('vendor/litert/detector_optimized.tflite', location.href),
          { ...options, ...(backend === 'webgpu' ? { gpuOptions: { precision: 'fp32' } } : {}) },
        );
      const inputs = (backbone || model).getInputDetails(),
        outputs = model.getOutputDetails(),
        shape = (t) => JSON.stringify(Array.from(t.shape));
      inputBufferTypes = Array.from(inputs[0]?.supportedBufferTypes || []);
      if (
        inputs.length !== 1 ||
        inputs[0].dtype !== 'float32' ||
        shape(inputs[0]) !== '[1,640,640,3]' ||
        outputs.length !== 2 ||
        outputs.some((t) => t.dtype !== 'float32')
      )
        throw Error('LiteRT入出力の形式が不正です。');
      if (backbone) {
        const mid = backbone.getOutputDetails(),
          next = model.getInputDetails();
        if (
          mid.length !== 1 ||
          next.length !== 1 ||
          shape(mid[0]) !== '[1,8400,256]' ||
          shape(next[0]) !== shape(mid[0]) ||
          mid[0].dtype !== 'float32' ||
          next[0].dtype !== 'float32'
        )
          throw Error('LiteRT分割モデルの接続形式が不正です。');
      }
      scoreIndex = outputs.findIndex((t) => shape(t) === '[1,300,3]');
      boxIndex = outputs.findIndex((t) => shape(t) === '[1,300,4]');
      if (scoreIndex < 0 || boxIndex < 0) throw Error('LiteRT出力の形状が不正です。');
      if (device && inputs[0].supportedBufferTypes.has(LiteRT.TensorBufferType.WEB_GPU_BUFFER_PACKED)) {
        inputBuffer = device.createBuffer({
          size: 3 * 640 * 640 * 4,
          usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
        });
        inputTensor = new LiteRT.Tensor(inputBuffer, [1, 640, 640, 3], 'float32', environment);
      }
      values = new Float32Array(640 * 640 * 3);
      await gpuCheck?.verify();
      await run(values, 640, 640);
      if (gpuInfo) {
        gpuInfo.modelPrecision = precision;
        gpuInfo.fullyAccelerated = model.isFullyAccelerated && (!backbone || backbone.isFullyAccelerated);
      }
    } catch (error) {
      if (!partial) throw error;
      await release();
      reason = 'FP16を利用できないためFP32で再試行：' + error.message;
      await open(accelerator, { ...m, precision: 'fp32' });
    }
  }
  onmessage = async ({ data: m }) => {
    if (busy) {
      m.bitmap?.close();
      postMessage({ id: m.id, error: '同じ検出Workerで処理中です。' });
      return;
    }
    busy = true;
    try {
      if (m.type === 'start') {
        const at = performance.now();
        await release();
        gpuInputDisabled = false;
        startOptions = { precision: m.precision, powerPreference: m.powerPreference, threads: m.threads };
        mode = m.backend || 'auto';
        debugEnabled = !!m.debug;
        reason = '';
        config = await (await fetch(new URL('TFLITE-OPTIMIZATION.json', location.href))).json();
        if (config.validated !== true) throw Error('TFLiteの出力照合が未完了です。');
        const base = new URL('vendor/litert/wasm/', location.href).href;
        self.Module = { locateFile: (path) => new URL(path, base).href };
        await LiteRT.loadLiteRt(base, { jspi: await LiteRT.supportsFeature('jspi') });
        if (mode === 'wasm') await open('wasm', m);
        else
          try {
            await open('webgpu', m);
          } catch (error) {
            if (mode === 'webgpu') throw error;
            await release();
            reason = 'GPUを利用できないためLiteRT CPUへ切り替え：' + error.message;
            await open('wasm', m);
          }
        startupDebug = {
          startupMs: performance.now() - at,
          runtime: {
            runtime: 'LiteRT.js 2.5.3',
            bundle: 'tflite-webgpu-wasm',
            threads,
            crossOriginIsolated: globalThis.crossOriginIsolated === true,
            model: precision,
            optimization: globalThis.blockGuard
              ? 'tensor-int8-channel-and-block64-fused-matrix'
              : fullHalf
                ? 'full-fp16-half-convolution-winograd-typefix-packed-input'
                : partial
                  ? 'split-backbone-fp16-half-convolution-head-fp32-winograd-typefix-packed-input'
                  : 'NHWC-int32-rank4-explicit-broadcast-transpose90-packed-input-js-topk',
            fullyAccelerated: gpuInfo?.fullyAccelerated || false,
            blockStats: globalThis.blockGuard?.stats,
            topkStats: globalThis.topkGuard?.stats,
            tensorStats: globalThis.tensorGuard?.stats,
            inputBufferTypes,
            inputBufferMode: inputTensor ? 'reused-gpu-buffer' : 'host-tensor',
            gpuShader: gpuCheck?.stats,
            inputPreparation: allowGPUInput ? 'gpu-for-known-opaque-bitmap' : 'cpu',
            sourceOperators: config.operatorsBefore,
            optimizedOperators: config.operatorsAfter,
          },
        };
        postMessage({ id: m.id, result: status() });
      } else if (m.type === 'detect') {
        const at = performance.now();
        if (!model) throw Error('LiteRTモデルが未起動です。');
        let inputValues = null;
        const cpuInput = () => {
          canvas ??= new OffscreenCanvas(640, 640);
          context ??= canvas.getContext('2d', { willReadFrequently: true });
          context.clearRect(0, 0, 640, 640);
          context.drawImage(m.bitmap, 0, 0, 640, 640);
          return MangaNHWCPixels.fill(context.getImageData(0, 0, 640, 640).data, values);
        };
        let gpuPrepared = false;
        if (
          allowGPUInput &&
          !gpuInputDisabled &&
          device &&
          inputTensor &&
          m.opaque === true &&
          m.bitmap.width === 640 &&
          m.bitmap.height === 640 &&
          typeof device.queue.copyExternalImageToTexture === 'function'
        ) {
          try {
            gpuInput ??= MangaGPUInput.create(device, inputBuffer);
            gpuInput.write(m.bitmap);
            gpuPrepared = true;
          } catch {
            gpuInputDisabled = true;
            gpuInput?.close();
            gpuInput = null;
          }
        }
        if (!gpuPrepared) inputValues = cpuInput();
        const start = performance.now();
        let out;
        try {
          out = await run(inputValues, m.width, m.height);
        } catch (error) {
          if (!inputValues) {
            gpuPrepared = false;
            gpuInputDisabled = true;
            inputValues = cpuInput();
          }
          if (partial) {
            await release();
            reason = 'FP16推論失敗のためFP32で再試行：' + error.message;
            try {
              await open('webgpu', { ...startOptions, precision: 'fp32' });
              out = await run(inputValues, m.width, m.height);
            } catch (retryError) {
              if (mode !== 'auto') throw retryError;
              await release();
              reason = 'FP32 GPUも利用できないためCPUへ切り替え：' + retryError.message;
              await open('wasm', { threads: 1 });
              out = await run(inputValues, m.width, m.height);
            }
          } else {
            if (mode !== 'auto' || backend !== 'webgpu') throw error;
            await release();
            reason = 'GPU推論失敗のためLiteRT CPUへ切り替え：' + error.message;
            await open('wasm', { threads: 1 });
            out = await run(inputValues, m.width, m.height);
          }
        }
        lastInferenceMs = performance.now() - start;
        const post = performance.now(),
          detections = MangaCollage.detections(out.labels, out.boxes, out.scores, m.width, m.height);
        postMessage({
          id: m.id,
          result: {
            ...status(),
            detections,
            ...(debugEnabled
              ? {
                  debug: {
                    preprocessMs: start - at,
                    inferenceMs: lastInferenceMs,
                    postprocessMs: performance.now() - post,
                    gpuInputPrepared: gpuPrepared,
                    fullyAccelerated: gpuInfo?.fullyAccelerated || false,
                    blockStats: globalThis.blockGuard?.stats,
                    topkStats: globalThis.topkGuard?.stats,
                    tensorStats: globalThis.tensorGuard?.stats,
                  },
                }
              : {}),
          },
        });
      } else throw Error('不明な検出操作です。');
    } catch (error) {
      if (m.type === 'start')
        try {
          await release();
        } catch {}
      postMessage({ id: m.id, error: 'LiteRT.js：' + (error.message || String(error)) });
    } finally {
      m.bitmap?.close();
      busy = false;
    }
  };
})();
