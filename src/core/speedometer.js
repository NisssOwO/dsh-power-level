/**
 * Sliding-window speedometer for AI streaming and human typing.
 * Tracks chars/sec, estimated tokens/sec (mixed CJK/Latin), peak speed, and total chars.
 */

/**
 * Estimate token count for a text chunk or raw char delta.
 * CJK characters roughly map to ~0.7 tokens/char; ASCII/Latin ~0.28 tokens/char.
 * @param {number} chars
 * @param {string} [sampleText]
 * @returns {number}
 */
export function estimateTokens(chars, sampleText) {
  if (chars <= 0) return 0;
  if (!sampleText) {
    // Balanced default for mixed Chinese/English/code
    return chars * 0.45;
  }
  let cjk = 0;
  let other = 0;
  for (let i = 0; i < sampleText.length; i++) {
    const code = sampleText.charCodeAt(i);
    if (
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0x3400 && code <= 0x4dbf) ||
      (code >= 0x3000 && code <= 0x303f) ||
      (code >= 0xff00 && code <= 0xffef)
    ) {
      cjk++;
    } else {
      other++;
    }
  }
  const total = cjk + other;
  if (total === 0) return chars * 0.45;
  const ratio = chars / total;
  return (cjk * 0.72 + other * 0.28) * ratio;
}

export class Speedometer {
  /**
   * @param {{ windowMs?: number }} [options]
   */
  constructor(options = {}) {
    this.windowMs = options.windowMs ?? 800;
    /** @type {Array<{ t: number, chars: number, tokens: number }>} */
    this.samples = [];
    this.peakCharsPerSec = 0;
    this.peakTokensPerSec = 0;
    this.totalChars = 0;
    this.totalTokens = 0;
    this.lastEventAt = 0;
  }

  /**
   * @param {number} chars
   * @param {number} [now]
   * @param {string} [sampleText]
   */
  record(chars, now = Date.now(), sampleText) {
    if (!Number.isFinite(chars) || chars <= 0) return this.snapshot(now);
    const tokens = estimateTokens(chars, sampleText);
    this.samples.push({ t: now, chars, tokens });
    this.totalChars += chars;
    this.totalTokens += tokens;
    this.lastEventAt = now;
    return this.snapshot(now);
  }

  /**
   * @param {number} [now]
   */
  prune(now = Date.now()) {
    const cutoff = now - this.windowMs;
    let drop = 0;
    while (drop < this.samples.length && this.samples[drop].t < cutoff) {
      drop++;
    }
    if (drop > 0) this.samples.splice(0, drop);
  }

  /**
   * @param {number} [now]
   */
  snapshot(now = Date.now()) {
    this.prune(now);
    if (this.samples.length === 0) {
      return {
        charsPerSec: 0,
        tokensPerSec: 0,
        peakCharsPerSec: this.peakCharsPerSec,
        peakTokensPerSec: this.peakTokensPerSec,
        totalChars: this.totalChars,
        totalTokens: Math.round(this.totalTokens),
        lastEventAt: this.lastEventAt,
      };
    }

    let sumChars = 0;
    let sumTokens = 0;
    for (let i = 0; i < this.samples.length; i++) {
      sumChars += this.samples[i].chars;
      sumTokens += this.samples[i].tokens;
    }

    // Use effective span at least 250ms to prevent huge spikes on the very first chunk
    const spanMs = Math.max(250, Math.min(this.windowMs, now - this.samples[0].t + 120));
    const factor = 1000 / spanMs;
    const charsPerSec = sumChars * factor;
    const tokensPerSec = sumTokens * factor;

    if (charsPerSec > this.peakCharsPerSec) this.peakCharsPerSec = charsPerSec;
    if (tokensPerSec > this.peakTokensPerSec) this.peakTokensPerSec = tokensPerSec;

    return {
      charsPerSec,
      tokensPerSec,
      peakCharsPerSec: this.peakCharsPerSec,
      peakTokensPerSec: this.peakTokensPerSec,
      totalChars: this.totalChars,
      totalTokens: Math.round(this.totalTokens),
      lastEventAt: this.lastEventAt,
    };
  }

  resetPeak() {
    this.peakCharsPerSec = 0;
    this.peakTokensPerSec = 0;
    this.totalChars = 0;
    this.totalTokens = 0;
  }

  reset() {
    this.samples = [];
    this.lastEventAt = 0;
    this.resetPeak();
  }
}
