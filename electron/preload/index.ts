import { contextBridge, ipcRenderer } from 'electron'

const electronAPI = {
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),

  saveRecording: async (blob: Blob, filename: string): Promise<string> => {
    const arrayBuffer = await blob.arrayBuffer()
    return ipcRenderer.invoke('save-recording', arrayBuffer, filename)
  },

  deleteRecording: (filename: string) => {
    return ipcRenderer.invoke('delete-recording', filename)
  },

  getRecordingPath: (filename: string): Promise<string> => {
    return ipcRenderer.invoke('get-recording-path', filename)
  },

  openTeams: () => ipcRenderer.invoke('open-teams'),

  startDrag: (filePath: string) => {
    ipcRenderer.send('start-drag', filePath)
  },

  setAlwaysOnTop: (value: boolean) => {
    return ipcRenderer.invoke('set-always-on-top', value)
  },

  copyFilePath: (filePath: string) => {
    return ipcRenderer.invoke('copy-file-path', filePath)
  },

  showInFolder: (filePath: string) => {
    return ipcRenderer.invoke('show-in-folder', filePath)
  },

  // Screen capture
  getScreenSources: (): Promise<Array<{ id: string; name: string; thumbnail: string }>> => {
    return ipcRenderer.invoke('get-screen-sources')
  },

  resizeWindow: (width: number, height: number) => {
    return ipcRenderer.invoke('resize-window', width, height)
  },

  // Recording border
  showRecordingBorder: (bounds: { x: number; y: number; width: number; height: number }) => {
    return ipcRenderer.invoke('show-recording-border', bounds)
  },

  hideRecordingBorder: () => {
    return ipcRenderer.invoke('hide-recording-border')
  }
}

contextBridge.exposeInMainWorld('electron', electronAPI)
