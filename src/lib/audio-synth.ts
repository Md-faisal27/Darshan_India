/**
 * Generates a gentle, valid RIFF PCM WAV audio chime buffer (for API audio stream endpoints
 * and Media Session API keep-alive audio element). Zero external binary dependencies.
 */
export function generateChimeWav(durationSeconds = 0.9, baseFreq = 392): Buffer {
  const sampleRate = 16000;
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const bytesPerSample = 2;
  const dataSize = numSamples * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.min(1, t / 0.04) * Math.exp(-t * 3.4);
    const tone1 = Math.sin(2 * Math.PI * baseFreq * t);
    const tone2 = 0.45 * Math.sin(2 * Math.PI * baseFreq * 1.25 * t);
    const sample = Math.max(-1, Math.min(1, (tone1 + tone2) * 0.22 * envelope));
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  return buffer;
}
