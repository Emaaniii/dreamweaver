import { generateImage as dalleGenerate } from './providers/dalle';
import { generateImage as lumenproGenerate } from './providers/lumenpro';

export async function generateImage(opts) {
  const provider = (process.env.IMAGE_PROVIDER || 'dalle').toLowerCase();
  if (provider === 'lumenpro') return lumenproGenerate(opts);
  return dalleGenerate(opts);
}
