import { useState, useRef, useEffect } from 'react'
import { RecordingData } from '../App'
import { formatTime } from '../utils/formatters'

interface PlayerProps {
  recording: RecordingData
  onDiscard: () => void
  onNewRecording: () => void
}

function Player({ recording, onDiscard, onNewRecording }: PlayerProps): JSX.Element {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Use the duration from recording (captured during recording)
  const duration = recording.duration

  useEffect(() => {
    const audio = new Audio(recording.url)
    audioRef.current = audio

    audio.addEventListener('timeupdate', () => {
      setCurrentTime(audio.currentTime)
    })

    audio.addEventListener('ended', () => {
      setIsPlaying(false)
      setCurrentTime(0)
    })

    return () => {
      audio.pause()
      audio.src = ''
    }
  }, [recording.url])

  const togglePlay = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration <= 0) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = x / rect.width
    const newTime = percentage * duration

    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="w-full max-w-[200px]">
      {/* Progress bar */}
      <div
        className="h-1.5 bg-bg-tertiary rounded-full cursor-pointer mb-1"
        onClick={handleProgressClick}
      >
        <div
          className="h-full bg-accent-secondary rounded-full transition-all duration-100"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      {/* Time display */}
      <div className="flex justify-between text-[10px] text-text-secondary mb-2">
        <span>{formatTime(Math.floor(currentTime))}</span>
        <span>{formatTime(duration)}</span>
      </div>

      {/* Controls - Icon buttons */}
      <div className="flex justify-center gap-2">
        <button
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-accent-secondary text-bg-primary flex items-center justify-center hover:opacity-90 transition-opacity"
          title={isPlaying ? 'Pausar' : 'Reproducir'}
        >
          {isPlaying ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <button
          onClick={onDiscard}
          className="w-10 h-10 rounded-full bg-bg-tertiary text-text-secondary flex items-center justify-center hover:bg-accent-primary hover:text-white transition-colors"
          title="Descartar"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
          </svg>
        </button>

        <button
          onClick={onNewRecording}
          className="w-10 h-10 rounded-full bg-bg-tertiary text-text-secondary flex items-center justify-center hover:bg-bg-secondary transition-colors"
          title="Nueva grabación"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default Player
