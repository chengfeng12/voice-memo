import { useRef, useCallback, useState, useEffect } from 'react'

/**
 * 音频采集配置
 */
export interface AudioCaptureConfig {
  /** 目标采样率，默认 16000 */
  sampleRate?: number
  /** 每次发送的采样数，默认 1600（100ms @ 16kHz） */
  chunkSamples?: number
  /** 浏览器原始音频约束，默认单声道、禁用回声消除 */
  constraints?: MediaTrackConstraints
}

/**
 * 音频采集 Hook 返回值
 */
export interface AudioCaptureState {
  /** 当前权限/采集状态 */
  status: 'idle' | 'requesting' | 'ready' | 'recording' | 'paused' | 'error' | 'closed'
  /** 错误信息（status === 'error' 时） */
  error: string | null
  /** 当前音量级别 0.0 ~ 1.0（用于波形可视化） */
  audioLevel: number
  /** 累计已采集的音频数据字节数 */
  bytesCaptured: number
}

export interface AudioCaptureController {
  /** 请求麦克风权限并初始化 AudioContext */
  request: () => Promise<void>
  /** 开始/恢复采集 */
  start: () => void
  /** 暂停采集（不释放资源） */
  pause: () => void
  /** 停止采集并释放所有资源 */
  stop: () => void
  /** 状态 */
  state: AudioCaptureState
}

type AudioChunkCallback = (chunk: ArrayBuffer) => void

/**
 * 使用示例：
 * ```
 * const capture = useAudioCapture({
 *   sampleRate: 16000,
 *   chunkSamples: 1600,
 * }, (chunk) => ws.send(chunk))
 * ```
 */
export function useAudioCapture(
  config: AudioCaptureConfig = {},
  onChunk?: AudioChunkCallback,
): AudioCaptureController {
  const { sampleRate = 16000, chunkSamples = 1600, constraints } = config

  // ---- Refs（跨 render 保持引用） ----
  const audioContextRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const workletNodeRef = useRef<AudioWorkletNode | null>(null)
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const analyserDataRef = useRef<Uint8Array | null>(null)
  const animFrameRef = useRef<number>(0)
  const onChunkRef = useRef<AudioChunkCallback | undefined>(onChunk)
  const isRunningRef = useRef(false)

  // 始终保持 callback 引用最新
  onChunkRef.current = onChunk

  // ---- State ----
  const [state, setState] = useState<AudioCaptureState>({
    status: 'idle',
    error: null,
    audioLevel: 0,
    bytesCaptured: 0,
  })

  // ---- 音量监测循环 ----
  const updateAudioLevel = useCallback(() => {
    const analyser = analyserRef.current
    if (!analyser || !isRunningRef.current) return

    const data = analyserDataRef.current
    if (data) {
      analyser.getByteTimeDomainData(data)
      // 计算 RMS
      let sum = 0
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128
        sum += v * v
      }
      const rms = Math.sqrt(sum / data.length)
      setState((prev) => ({ ...prev, audioLevel: Math.min(1, rms * 2.5) }))
    }

    animFrameRef.current = requestAnimationFrame(updateAudioLevel)
  }, [])

  // ---- 请求权限 & 初始化 ----
  const request = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'requesting', error: null }))

    try {
      // 1. 请求麦克风权限
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          ...constraints,
        },
        video: false,
      })
      streamRef.current = stream

      // 2. 创建 AudioContext
      const ctx = new AudioContext({ sampleRate: stream.getAudioTracks()[0].getSettings().sampleRate })
      audioContextRef.current = ctx

      // 3. 加载 AudioWorklet
      await ctx.audioWorklet.addModule('/audio-processor.js')

      // 4. 创建 WorkletNode
      const workletNode = new AudioWorkletNode(ctx, 'voice-memo-processor', {
        processorOptions: { targetSampleRate: sampleRate, chunkSamples },
      })
      workletNodeRef.current = workletNode

      // 5. 接受音频数据回调
      workletNode.port.onmessage = (event: MessageEvent) => {
        if (event.data?.type === 'audio') {
          const bytes = event.data.data as ArrayBuffer
          setState((prev) => ({
            ...prev,
            bytesCaptured: prev.bytesCaptured + bytes.byteLength,
          }))
          onChunkRef.current?.(bytes)
        }
      }

      // 6. 创建 SourceNode（麦克风 → worklet）
      const source = ctx.createMediaStreamSource(stream)
      sourceNodeRef.current = source

      // 7. 创建 Analyser（音量可视化）
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.7
      analyserRef.current = analyser
      analyserDataRef.current = new Uint8Array(analyser.frequencyBinCount)

      // 8. 连接音频图：source → analyser → worklet → destination（静默）
      source.connect(analyser)
      analyser.connect(workletNode)
      workletNode.connect(ctx.destination) // 可替换为 GainNode(0) 静默

      setState({ status: 'ready', error: null, audioLevel: 0, bytesCaptured: 0 })
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? '麦克风权限被拒绝，请在浏览器设置中允许访问麦克风'
          : err instanceof DOMException && err.name === 'NotFoundError'
            ? '未检测到麦克风设备'
            : err instanceof Error
              ? err.message
              : '音频初始化失败'

      setState((prev) => ({ ...prev, status: 'error', error: message }))
    }
  }, [sampleRate, chunkSamples, constraints])

  // ---- 开始采集 ----
  const start = useCallback(() => {
    if (!workletNodeRef.current || isRunningRef.current) return

    isRunningRef.current = true
    workletNodeRef.current.port.postMessage({ type: 'resume' })
    setState((prev) => ({ ...prev, status: 'recording' }))
    animFrameRef.current = requestAnimationFrame(updateAudioLevel)
  }, [updateAudioLevel])

  // ---- 暂停采集 ----
  const pause = useCallback(() => {
    if (!workletNodeRef.current) return

    isRunningRef.current = false
    workletNodeRef.current.port.postMessage({ type: 'pause' })
    cancelAnimationFrame(animFrameRef.current)
    setState((prev) => ({ ...prev, status: 'paused' }))
  }, [])

  // ---- 停止 & 清理 ----
  const stop = useCallback(() => {
    isRunningRef.current = false
    cancelAnimationFrame(animFrameRef.current)

    // 发送剩余缓冲
    workletNodeRef.current?.port.postMessage({ type: 'flush' })

    // 清理音频图
    sourceNodeRef.current?.disconnect()
    analyserRef.current?.disconnect()
    workletNodeRef.current?.disconnect()
    workletNodeRef.current?.port.close()

    sourceNodeRef.current = null
    analyserRef.current = null
    workletNodeRef.current = null

    // 停止轨道
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null

    // 关闭 AudioContext
    audioContextRef.current?.close().catch(() => {})
    audioContextRef.current = null

    setState({ status: 'idle', error: null, audioLevel: 0, bytesCaptured: 0 })
  }, [])

  // ---- 清理（组件卸载时） ----
  useEffect(() => {
    return () => {
      cancelAnimationFrame(animFrameRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      audioContextRef.current?.close().catch(() => {})
    }
  }, [])

  return { request, start, pause, stop, state }
}

/**
 * 工具：检测浏览器是否支持 AudioWorklet
 */
export function isAudioWorkletSupported(): boolean {
  return (
    typeof AudioContext !== 'undefined' &&
    typeof AudioWorkletNode !== 'undefined' &&
    typeof navigator?.mediaDevices?.getUserMedia === 'function'
  )
}
