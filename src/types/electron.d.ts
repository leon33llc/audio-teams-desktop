export interface ScreenBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface ScreenSource {
  id: string
  name: string
  thumbnail: string
  displayId: string
  bounds: ScreenBounds
}

export interface ElectronAPI {
  minimizeWindow: () => void
  closeWindow: () => void
  saveRecording: (blob: Blob, filename: string) => Promise<string>
  deleteRecording: (filename: string) => Promise<void>
  getRecordingPath: (filename: string) => Promise<string>
  openTeams: () => void
  startDrag: (filePath: string) => void
  setAlwaysOnTop: (value: boolean) => void
  copyFilePath: (filePath: string) => void
  showInFolder: (filePath: string) => void
  // Screen capture
  getScreenSources: () => Promise<ScreenSource[]>
  resizeWindow: (width: number, height: number) => void

  // Recording border
  showRecordingBorder: (bounds: ScreenBounds) => void
  hideRecordingBorder: () => void
}

declare global {
  interface Window {
    electron?: ElectronAPI
  }
}
