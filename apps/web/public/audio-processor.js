/**
 * VoiceMemo AudioWorklet Processor
 *
 * 运行在 AudioWorklet 线程中，负责：
 * 1. 接收浏览器麦克风采集的原始 Float32 音频（默认采样率，如 44.1k/48k）
 * 2. 线性插值降采样到 16kHz
 * 3. 转换为 16-bit PCM Int16Array
 * 4. 通过 MessagePort 传递给主线程
 */

const TARGET_SAMPLE_RATE = 16000

class VoiceMemoProcessor extends AudioWorkletProcessor {
  /**
   * @param {AudioWorkletNodeOptions} options
   *   options.processorOptions.targetSampleRate — 目标采样率，默认 16000
   *   options.processorOptions.chunkSamples    — 每次发送的采样数，默认 1600 (100ms @ 16kHz)
   */
  constructor(options) {
    super()

    /** @type {number} */
    this.targetSampleRate = options.processorOptions?.targetSampleRate ?? TARGET_SAMPLE_RATE
    /** @type {number} */
    this.chunkSamples = options.processorOptions?.chunkSamples ?? 1600
    /** @type {Float32Array} */
    this.buffer = new Float32Array(0)
    /** @type {boolean} */
    this.paused = false
    /** @type {number} */
    this.inputSampleRate = sampleRate

    this.port.onmessage = (event) => {
      const msg = event.data
      if (msg?.type === 'pause') {
        this.paused = true
      } else if (msg?.type === 'resume') {
        this.paused = false
      } else if (msg?.type === 'flush') {
        this.flush()
      }
    }
  }

  /**
   * 核心处理方法：由浏览器音频线程调用
   */
  process(inputs, _outputs, _parameters) {
    if (this.paused) return true

    const input = inputs[0]
    if (!input || input.length === 0) return true

    const channelData = input[0]
    if (!channelData || channelData.length === 0) return true

    // 降采样到 16kHz
    const downsampled = this.downsample(channelData)

    // 追加到缓冲区
    const newBuf = new Float32Array(this.buffer.length + downsampled.length)
    newBuf.set(this.buffer)
    newBuf.set(downsampled, this.buffer.length)
    this.buffer = newBuf

    // 缓冲区达到目标 chunk 大小时发送
    while (this.buffer.length >= this.chunkSamples) {
      const chunk = this.buffer.slice(0, this.chunkSamples)
      this.buffer = this.buffer.slice(this.chunkSamples)

      // Float32 → Int16 PCM
      const pcm = new Int16Array(chunk.length)
      for (let i = 0; i < chunk.length; i++) {
        const s = Math.max(-1, Math.min(1, chunk[i]))
        pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff
      }

      this.port.postMessage(
        { type: 'audio', data: pcm.buffer, sampleRate: this.targetSampleRate },
        [pcm.buffer],
      )
    }

    return true // keep processor alive
  }

  /**
   * 简单线性插值降采样
   */
  downsample(channelData) {
    const ratio = this.inputSampleRate / this.targetSampleRate
    const outputLength = Math.floor(channelData.length / ratio)
    if (outputLength < 1) return new Float32Array(0)

    const result = new Float32Array(outputLength)
    for (let i = 0; i < outputLength; i++) {
      const srcIdx = i * ratio
      const srcIdxFloor = Math.floor(srcIdx)
      const srcIdxCeil = Math.min(srcIdxFloor + 1, channelData.length - 1)
      const frac = srcIdx - srcIdxFloor
      result[i] = channelData[srcIdxFloor] * (1 - frac) + channelData[srcIdxCeil] * frac
    }
    return result
  }

  /**
   * 发送缓冲区剩余的音频数据
   */
  flush() {
    if (this.buffer.length > 0) {
      const pcm = new Int16Array(this.buffer.length)
      for (let i = 0; i < this.buffer.length; i++) {
        const s = Math.max(-1, Math.min(1, this.buffer[i]))
        pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff
      }
      this.port.postMessage(
        { type: 'audio', data: pcm.buffer, sampleRate: this.targetSampleRate, isLast: true },
        [pcm.buffer],
      )
      this.buffer = new Float32Array(0)
    }
  }
}

registerProcessor('voice-memo-processor', VoiceMemoProcessor)
