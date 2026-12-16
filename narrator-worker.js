// The model receives lesson text inside this worker. Only library and voice files are downloaded.
let engine;
self.onmessage = async ({data: {id, text, speed}}) => {
  try {
    if (!engine) {
      const {KokoroTTS} = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
      self.postMessage({id, progress: 0}); // the library arrived; the voice file comes next
      engine = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
        dtype: 'q8', device: 'wasm',
        progress_callback(event) {
          if (event.status === 'progress' && event.file.endsWith('.onnx') && event.total)
            self.postMessage({id, progress: Math.floor(100 * event.loaded / event.total)});
        }
      });
    }
    const result = await engine.generate(text, {voice: 'af_heart', speed});
    self.postMessage({id, samples: result.audio, rate: result.sampling_rate}, [result.audio.buffer]);
  } catch (error) {
    self.postMessage({id, error: String(error)});
  }
};
