import { useState, useEffect } from 'react'
import Recorder from './components/Recorder'
import Player from './components/Player'
import FileCard from './components/FileCard'
import TitleBar from './components/TitleBar'
import ModeSelector, { RecordingMode } from './components/ModeSelector'
import ScreenSelector from './components/ScreenSelector'
import ScreenRecorder from './components/ScreenRecorder'
import VideoPlayer from './components/VideoPlayer'
import { ScreenBounds } from './types/electron'

export type AppState =
  | 'select-mode'
  | 'audio-ready'
  | 'audio-recording'
  | 'audio-preview'
  | 'video-select-screen'
  | 'video-ready'
  | 'video-recording'
  | 'video-preview'

export interface RecordingData {
  blob: Blob
  url: string
  filename: string
  filePath: string
  duration: number
}

// Window sizes
const SIZES = {
  default: { width: 220, height: 220 },
  screenSelector: { width: 320, height: 280 },
  videoPreview: { width: 240, height: 320 }
}

function App(): JSX.Element {
  const [appState, setAppState] = useState<AppState>('select-mode')
  const [recording, setRecording] = useState<RecordingData | null>(null)
  const [selectedScreenId, setSelectedScreenId] = useState<string | null>(null)
  const [selectedScreenBounds, setSelectedScreenBounds] = useState<ScreenBounds | null>(null)
  const [currentMode, setCurrentMode] = useState<RecordingMode | null>(null)
  const [includeSystemAudio, setIncludeSystemAudio] = useState(true)

  // Resize window based on state
  useEffect(() => {
    console.log('App state changed to:', appState)

    try {
      const resize = (width: number, height: number) => {
        console.log('Resizing to:', width, height)
        window.electron?.resizeWindow(width, height)
      }

      switch (appState) {
        case 'video-select-screen':
          resize(SIZES.screenSelector.width, SIZES.screenSelector.height)
          break
        case 'video-preview':
          resize(SIZES.videoPreview.width, SIZES.videoPreview.height)
          break
        default:
          resize(SIZES.default.width, SIZES.default.height)
      }
    } catch (err) {
      console.error('Error resizing window:', err)
    }
  }, [appState])

  const handleModeSelect = (mode: RecordingMode) => {
    setCurrentMode(mode)
    if (mode === 'audio') {
      setAppState('audio-ready')
    } else {
      setAppState('video-select-screen')
    }
  }

  const handleScreenSelect = (sourceId: string, bounds: ScreenBounds) => {
    setSelectedScreenId(sourceId)
    setSelectedScreenBounds(bounds)
    setAppState('video-ready')
  }

  const handleRecordingComplete = (data: RecordingData) => {
    setRecording(data)
    if (currentMode === 'audio') {
      setAppState('audio-preview')
    } else {
      setAppState('video-preview')
    }
  }

  const handleDiscard = () => {
    if (recording) {
      URL.revokeObjectURL(recording.url)
      window.electron?.deleteRecording(recording.filename)
    }
    setRecording(null)
    // Volver al estado ready del modo actual
    if (currentMode === 'audio') {
      setAppState('audio-ready')
    } else {
      setAppState('video-ready')
    }
  }

  const handleNewRecording = () => {
    if (recording) {
      URL.revokeObjectURL(recording.url)
    }
    setRecording(null)
    // Volver al estado ready del modo actual
    if (currentMode === 'audio') {
      setAppState('audio-ready')
    } else {
      setAppState('video-ready')
    }
  }

  const handleBackToModeSelect = () => {
    setCurrentMode(null)
    setSelectedScreenId(null)
    setSelectedScreenBounds(null)
    setRecording(null)
    setAppState('select-mode')
  }

  const handleBackToScreenSelect = () => {
    setSelectedScreenId(null)
    setSelectedScreenBounds(null)
    setAppState('video-select-screen')
  }

  return (
    <div className="h-screen bg-bg-primary text-text-primary flex flex-col overflow-hidden">
      <TitleBar />

      <main className="flex-1 p-3 flex flex-col items-center justify-center gap-3 overflow-y-auto">
        {/* Mode Selection */}
        {appState === 'select-mode' && (
          <ModeSelector onSelectMode={handleModeSelect} />
        )}

        {/* Audio Flow */}
        {(appState === 'audio-ready' || appState === 'audio-recording') && (
          <>
            <Recorder
              isRecording={appState === 'audio-recording'}
              onRecordingStart={() => setAppState('audio-recording')}
              onRecordingComplete={handleRecordingComplete}
            />
            {appState === 'audio-ready' && (
              <button
                onClick={handleBackToModeSelect}
                className="text-xs text-text-secondary hover:text-text-primary transition-colors"
              >
                ← Volver
              </button>
            )}
          </>
        )}

        {appState === 'audio-preview' && recording && (
          <>
            <Player
              recording={recording}
              onDiscard={handleDiscard}
              onNewRecording={handleNewRecording}
            />
            <FileCard recording={recording} />
          </>
        )}

        {/* Video Flow */}
        {appState === 'video-select-screen' && (
          <ScreenSelector
            onSelectScreen={handleScreenSelect}
            onCancel={handleBackToModeSelect}
          />
        )}

        {(appState === 'video-ready' || appState === 'video-recording') && selectedScreenId && selectedScreenBounds && (
          <>
            <ScreenRecorder
              sourceId={selectedScreenId}
              screenBounds={selectedScreenBounds}
              isRecording={appState === 'video-recording'}
              includeSystemAudio={includeSystemAudio}
              onRecordingStart={() => setAppState('video-recording')}
              onRecordingComplete={handleRecordingComplete}
              onCancel={handleBackToScreenSelect}
            />
            {appState === 'video-ready' && (
              <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeSystemAudio}
                  onChange={(e) => setIncludeSystemAudio(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-text-secondary accent-accent-secondary cursor-pointer"
                />
                Incluir audio del sistema
              </label>
            )}
          </>
        )}

        {appState === 'video-preview' && recording && (
          <>
            <VideoPlayer
              recording={recording}
              onDiscard={handleDiscard}
              onNewRecording={handleNewRecording}
            />
            <FileCard recording={recording} />
          </>
        )}
      </main>
    </div>
  )
}

export default App
