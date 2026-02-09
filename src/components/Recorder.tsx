import { useState, useRef, useEffect, useCallback } from 'react'
import { RecordingData } from '../App'
import { formatTime, generateFilename } from '../utils/formatters'

interface RecorderProps {
  isRecording?: boolean
  onRecordingStart: () => void
  onRecordingComplete: (data: RecordingData) => void
}

function Recorder({ isRecording = false, onRecordingStart, onRecordingComplete }: RecorderProps): JSX.Element {
  const [recording, setRecording] = useState(isRecording)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const durationRef = useRef<number>(0)

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setRecording(false)
  }, [])

  const startRecording = async () => {
    try {
      setError(null)
      chunksRef.current = []

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm;codecs=opus' })
        const url = URL.createObjectURL(blob)
        const filename = generateFilename()
        const duration = durationRef.current

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())

        // Save to file system via Electron and get the path
        const filePath = await window.electron?.saveRecording(blob, filename) || ''

        onRecordingComplete({ blob, url, filename, filePath, duration })
      }

      mediaRecorder.start(100)
      startTimeRef.current = Date.now()
      setRecording(true)
      setElapsedTime(0)
      durationRef.current = 0
      onRecordingStart()

      timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
        setElapsedTime(elapsed)
        durationRef.current = elapsed
      }, 100)

    } catch (err) {
      console.error('Error accessing microphone:', err)
      setError('No se pudo acceder al micrófono')
    }
  }

  const handleButtonClick = () => {
    if (recording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Recording indicator or mic icon */}
      {recording ? (
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-accent-primary rounded-full animate-pulse-record" />
          <span className="text-accent-primary text-xs font-semibold">REC</span>
        </div>
      ) : (
        <span className="text-2xl">🎙️</span>
      )}

      {/* Timer */}
      <span className="text-xl font-mono text-text-primary">
        {formatTime(elapsedTime)}
      </span>

      {/* Waveform visualization */}
      {recording && (
        <div className="flex items-center justify-center gap-0.5 h-5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="w-0.5 bg-accent-primary rounded waveform-bar"
              style={{
                animationDelay: `${i * 0.1}s`,
                height: `${Math.random() * 16 + 4}px`
              }}
            />
          ))}
        </div>
      )}

      {/* Record/Stop button */}
      <button
        onClick={handleButtonClick}
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
          recording
            ? 'bg-bg-tertiary hover:bg-bg-secondary'
            : 'bg-accent-primary hover:bg-red-600'
        }`}
        title={recording ? 'Detener' : 'Grabar'}
      >
        {recording ? (
          <span className="w-4 h-4 bg-white rounded-sm" />
        ) : (
          <span className="w-4 h-4 bg-white rounded-full" />
        )}
      </button>

      {/* Error message */}
      {error && (
        <p className="text-accent-primary text-xs">{error}</p>
      )}
    </div>
  )
}

export default Recorder
