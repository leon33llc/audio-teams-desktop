function TitleBar(): JSX.Element {
  const handleMinimize = () => {
    window.electron?.minimizeWindow()
  }

  const handleClose = () => {
    window.electron?.closeWindow()
  }

  return (
    <div className="bg-bg-secondary h-7 flex items-center justify-between px-2 border-b border-bg-tertiary">
      {/* Draggable area */}
      <div className="flex items-center gap-1.5 flex-1 drag-region h-full">
        <span className="text-sm">🎤</span>
        <span className="text-xs font-medium text-text-secondary">Audio Teams Desktop</span>
      </div>

      {/* Window controls - NOT draggable */}
      <div className="flex items-center">
        <button
          onClick={handleMinimize}
          className="no-drag w-6 h-6 flex items-center justify-center rounded hover:bg-bg-tertiary transition-colors"
          title="Minimizar"
        >
          <span className="text-text-secondary text-[10px]">─</span>
        </button>
        <button
          onClick={handleClose}
          className="no-drag w-6 h-6 flex items-center justify-center rounded hover:bg-accent-primary transition-colors"
          title="Cerrar"
        >
          <span className="text-text-secondary text-[10px]">✕</span>
        </button>
      </div>
    </div>
  )
}

export default TitleBar
