export {}

declare global {
  interface Window {
    electronAPI?: {
      onTrayAction: (callback: (action: string) => void) => void
      onShortcut: (callback: (action: string) => void) => void
      platform: string
      isElectron: boolean
    }
  }
}
