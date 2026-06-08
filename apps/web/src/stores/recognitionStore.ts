import { create } from 'zustand'
import type { UtteranceItem, SessionItem, SessionStatus, WsServerMessage } from '@voice-memo/shared'

type RecognitionStatus = 'idle' | 'connecting' | 'recording' | 'paused' | 'ended'

interface RecognitionState {
  status: RecognitionStatus
  sessionId: string | null
  utterances: UtteranceItem[]
  currentPartial: string
  durationMs: number
  timerInterval: ReturnType<typeof setInterval> | null

  // Actions
  startSession: (sessionId: string) => void
  setStatus: (status: RecognitionStatus) => void
  addUtterance: (utterance: UtteranceItem) => void
  addTranslation: (seq: number, translation: { englishText: string; engine: string; latencyMs: number }) => void
  setPartial: (text: string) => void
  clearPartial: () => void
  startTimer: () => void
  stopTimer: () => void
  reset: () => void
  handleWsMessage: (msg: WsServerMessage) => void
}

export const useRecognitionStore = create<RecognitionState>()((set, get) => ({
  status: 'idle',
  sessionId: null,
  utterances: [],
  currentPartial: '',
  durationMs: 0,
  timerInterval: null,

  startSession: (sessionId) => set({ sessionId, status: 'connecting', utterances: [], durationMs: 0 }),

  setStatus: (status) => set({ status }),

  addUtterance: (utterance) =>
    set((state) => ({
      utterances: [...state.utterances, utterance],
      currentPartial: '',
    })),

  addTranslation: (seq, translation) =>
    set((state) => ({
      utterances: state.utterances.map((u) =>
        u.seq === seq
          ? { ...u, translation: { englishText: translation.englishText, engine: translation.engine as 'deepl' | 'tencent' | 'fallback', latencyMs: translation.latencyMs } }
          : u,
      ),
    })),

  setPartial: (text) => set({ currentPartial: text }),

  clearPartial: () => set({ currentPartial: '' }),

  startTimer: () => {
    const interval = setInterval(() => {
      set((state) => ({ durationMs: state.durationMs + 100 }))
    }, 100)
    set({ timerInterval: interval })
  },

  stopTimer: () => {
    const { timerInterval } = get()
    if (timerInterval) clearInterval(timerInterval)
    set({ timerInterval: null })
  },

  reset: () => {
    const { timerInterval } = get()
    if (timerInterval) clearInterval(timerInterval)
    set({
      status: 'idle',
      sessionId: null,
      utterances: [],
      currentPartial: '',
      durationMs: 0,
      timerInterval: null,
    })
  },

  handleWsMessage: (msg) => {
    switch (msg.type) {
      case 'partial':
        set({ currentPartial: msg.text })
        break
      case 'final':
        get().addUtterance({
          id: msg.utteranceId,
          seq: msg.seq,
          chineseText: msg.text,
          startTimeMs: msg.startTimeMs,
          endTimeMs: msg.endTimeMs,
          confidence: msg.confidence,
          createdAt: new Date(msg.timestamp).toISOString(),
          translation: null,
        })
        break
      case 'translation':
        get().addTranslation(msg.seq, {
          englishText: msg.text,
          engine: msg.engine,
          latencyMs: msg.latencyMs,
        })
        break
      case 'session_status':
        set({ status: msg.status as RecognitionStatus })
        break
      case 'error':
        console.error(`WS Error [${msg.code}]: ${msg.message}`)
        break
    }
  },
}))
