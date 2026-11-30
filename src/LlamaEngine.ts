import { initLlama, LlamaContext } from 'llama.rn';

let context: LlamaContext | null = null;

export const loadLocalModel = async (filePath: string, onProgress: (progress: number) => void) => {
  try {
    context = await initLlama({
      model: filePath,
      use_mlock: true,
      n_ctx: 2048,
      n_batch: 512,
    }, (progress) => {
      onProgress(progress);
    });
    return true;
  } catch (e) {
    console.error("Model load error", e);
    return false;
  }
};

export const generateLocalResponse = async (prompt: string, onToken: (token: string) => void) => {
  if (!context) throw new Error("Model not loaded");
  return await context.completion(
    {
      prompt: `<|im_start|>system\nYou are JARVIS. You control this phone. Keep answers short and useful.<|im_end|>\n<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`,
      n_predict: 512,
      temperature: 0.7,
    },
    (data) => {
      onToken(data.token);
    }
  );
};