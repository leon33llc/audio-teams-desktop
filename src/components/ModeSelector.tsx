export type RecordingMode = 'audio' | 'video'

interface ModeSelectorProps {
  onSelectMode: (mode: RecordingMode) => void
}

function ModeSelector({ onSelectMode }: ModeSelectorProps): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full">
      <p className="text-text-secondary text-xs">Selecciona el tipo de grabacion</p>

      <div className="flex gap-3">
        <button
          onClick={() => onSelectMode('audio')}
          className="flex flex-col items-center justify-center w-20 h-20 rounded-xl bg-bg-secondary hover:bg-bg-tertiary transition-all duration-200 border border-transparent hover:border-accent-primary group"
        >
          <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">🎤</span>
          <span className="text-xs text-text-secondary group-hover:text-text-primary">Audio</span>
        </button>

        <button
          onClick={() => onSelectMode('video')}
          className="flex flex-col items-center justify-center w-20 h-20 rounded-xl bg-bg-secondary hover:bg-bg-tertiary transition-all duration-200 border border-transparent hover:border-accent-secondary group"
        >
          <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">🖥️</span>
          <span className="text-xs text-text-secondary group-hover:text-text-primary">Video</span>
        </button>
      </div>
    </div>
  )
}

export default ModeSelector
