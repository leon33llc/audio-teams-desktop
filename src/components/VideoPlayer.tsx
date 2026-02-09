import { useState, useRef, useEffect } from 'react'
import { RecordingData } from '../App'
import { formatTime } from '../utils/formatters'

interface VideoPlayerProps {
  recording: RecordingData
  onDiscard: () => void
  onNewRecording: () => void
}

function VideoPlayer({ recording, onDiscard, onNewRecording }: VideoPlayerProps): JSX.Element {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const duration = recording.duration

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.src = recording.url
    }
  }, [recording.url])

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  const handleEnded = () => {
    setIsPlaying(false)
    setCurrentTime(0)
    if (videoRef.current) {
      videoRef.current.currentTime = 0
    }
  }

  const togglePlay = () => {
    if (!videoRef.current) return

    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || duration <= 0) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percentage = x / rect.width
    const newTime = percentage * duration

    videoRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="w-full max-w-[200px]">
      {/* Video preview thumbnail */}
      <div className="relative w-full aspect-video bg-bg-secondary rounded-lg overflow-hidden mb-2">
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />
        {!isPlaying && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer"
            onClick={togglePlay}
          >
            <div className="w-10 h-10 rounded-full bg-accent-secondary/90 flex items-center justify-center">
              <svg className="w-4 h-4 ml-0.5 text-bg-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        )}
      </div>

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

      {/* Controls */}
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
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default VideoPlayer
