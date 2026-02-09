import { useState, useRef, useEffect, useCallback } from 'react'
import { RecordingData } from '../App'
import { formatTime, generateVideoFilename } from '../utils/formatters'
import { ScreenBounds } from '../types/electron'

interface ScreenRecorderProps {
  sourceId: string
  screenBounds: ScreenBounds
  isRecording?: boolean
  includeSystemAudio?: boolean
  onRecordingStart: () => void
  onRecordingComplete: (data: RecordingData) => void
  onCancel: () => void
}

function ScreenRecorder({
  sourceId,
  screenBounds,
  isRecording = false,
  includeSystemAudio = true,
  onRecordingStart,
  onRecordingComplete,
  onCancel
}: ScreenRecorderProps): JSX.Element {
  const [recording, setRecording] = useState(isRecording)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const durationRef = useRef<number>(0)
  const streamRef = useRef<MediaStream | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)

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

      console.log('Iniciando grabación de pantalla, sourceId:', sourceId, 'includeSystemAudio:', includeSystemAudio)

      // Capturar video (y opcionalmente audio del sistema)
      const desktopStream = await navigator.mediaDevices.getUserMedia({
        audio: includeSystemAudio ? {
          mandatory: {
            chromeMediaSource: 'desktop'
          }
        } as MediaTrackConstraints : false,
        video: {
          mandatory: {
            chromeMediaSource: 'desktop',
            chromeMediaSourceId: sourceId
          }
        } as MediaTrackConstraints
      })

      // Capturar audio del micrófono
      let micStream: MediaStream | null = null
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false
        })
        console.log('Micrófono capturado')
      } catch (micErr) {
        console.warn('No se pudo capturar el micrófono:', micErr)
      }

      // Usar Web Audio API para mezclar las fuentes de audio
      const audioContext = new AudioContext()
      audioContextRef.current = audioContext
      const destination = audioContext.createMediaStreamDestination()

      // Agregar audio del sistema al mixer
      const desktopAudioTracks = desktopStream.getAudioTracks()
      if (desktopAudioTracks.length > 0) {
        const desktopAudioStream = new MediaStream(desktopAudioTracks)
        const desktopSource = audioContext.createMediaStreamSource(desktopAudioStream)
        desktopSource.connect(destination)
        console.log('Audio del sistema conectado al mixer')
      }

      // Agregar micrófono al mixer
      if (micStream) {
        const micSource = audioContext.createMediaStreamSource(micStream)
        micSource.connect(destination)
        console.log('Micrófono conectado al mixer')
      }

      // Crear stream final con video + audio mezclado
      const finalTracks = [
        ...desktopStream.getVideoTracks(),
        ...destination.stream.getAudioTracks()
      ]
      const stream = new MediaStream(finalTracks)

      console.log('Stream final:', {
        videoTracks: stream.getVideoTracks().length,
        audioTracks: stream.getAudioTracks().length
      })

      streamRef.current = stream

      // Determinar el mejor codec disponible
      const hasAudio = stream.getAudioTracks().length > 0
      let mimeType: string
      if (hasAudio) {
        mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
          ? 'video/webm;codecs=vp9,opus'
          : 'video/webm;codecs=vp8,opus'
      } else {
        mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm;codecs=vp8'
      }
      console.log('Usando mimeType:', mimeType)

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 2500000 // 2.5 Mbps para buena calidad
      })

      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        // Ocultar borde rojo
        window.electron?.hideRecordingBorder()

        const blob = new Blob(chunksRef.current, { type: mimeType })
        const url = URL.createObjectURL(blob)
        const filename = generateVideoFilename()
        const duration = durationRef.current

        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
        }

        // Close audio context
        if (audioContextRef.current) {
          audioContextRef.current.close()
          audioContextRef.current = null
        }

        // Save to file system via Electron and get the path
        const filePath = await window.electron?.saveRecording(blob, filename) || ''

        onRecordingComplete({ blob, url, filename, filePath, duration })
      }

      mediaRecorder.start(100)
      startTimeRef.current = Date.now()
      setRecording(true)
      setElapsedTime(0)
      durationRef.current = 0

      // Mostrar borde rojo en la pantalla
      window.electron?.showRecordingBorder(screenBounds)

      onRecordingStart()

      timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
        setElapsedTime(elapsed)
        durationRef.current = elapsed
      }, 100)

    } catch (err) {
      console.error('Error accessing screen:', err)
      setError('No se pudo acceder a la pantalla')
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
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      // Asegurar que el borde se oculte al desmontar
      window.electron?.hideRecordingBorder()
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Recording indicator or screen icon */}
      {recording ? (
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-accent-primary rounded-full animate-pulse-record" />
          <span className="text-accent-primary text-xs font-semibold">REC</span>
        </div>
      ) : (
        <span className="text-2xl">🖥️</span>
      )}

      {/* Timer */}
      <span className="text-xl font-mono text-text-primary">
        {formatTime(elapsedTime)}
      </span>

      {/* Recording indicator bars */}
      {recording && (
        <div className="flex items-center justify-center gap-0.5 h-5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="w-0.5 bg-accent-secondary rounded waveform-bar"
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
            : 'bg-accent-secondary hover:bg-cyan-500'
        }`}
        title={recording ? 'Detener' : 'Grabar pantalla'}
      >
        {recording ? (
          <span className="w-4 h-4 bg-white rounded-sm" />
        ) : (
          <span className="w-4 h-4 bg-white rounded-full" />
        )}
      </button>

      {/* Cancel button (only when not recording) */}
      {!recording && (
        <button
          onClick={onCancel}
          className="text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          ← Volver
        </button>
      )}

      {/* Error message */}
      {error && (
        <p className="text-accent-primary text-xs">{error}</p>
      )}
    </div>
  )
}

export default ScreenRecorder
