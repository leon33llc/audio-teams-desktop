import { useRef } from 'react'
import { RecordingData } from '../App'

interface FileCardProps {
  recording: RecordingData
}

function FileCard({ recording }: FileCardProps): JSX.Element {
  const isDragging = useRef(false)

  const handleDragStart = (e: React.DragEvent) => {
    if (isDragging.current) return
    isDragging.current = true

    e.preventDefault()
    window.electron?.startDrag(recording.filePath)

    setTimeout(() => {
      isDragging.current = false
    }, 1000)
  }

  return (
    <div className="w-full max-w-[200px]">
      <p className="text-[9px] text-text-secondary text-center mb-1">
        Arrastra a Teams
      </p>
      <div
        draggable
        onDragStart={handleDragStart}
        className="flex items-center gap-2 px-3 py-2 bg-bg-secondary border border-bg-tertiary rounded-lg cursor-grab active:cursor-grabbing hover:border-accent-secondary transition-colors select-none"
      >
        <span className="text-lg">🎵</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium truncate">{recording.filename}</p>
          <p className="text-[10px] text-text-secondary">
            {(recording.blob.size / 1024).toFixed(1)} KB
          </p>
        </div>
        <span className="text-text-secondary text-xs">⋮⋮</span>
      </div>
    </div>
  )
}

export default FileCard
