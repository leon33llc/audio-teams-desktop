import { useState, useEffect } from 'react'
import { ScreenSource, ScreenBounds } from '../types/electron'

interface ScreenSelectorProps {
  onSelectScreen: (sourceId: string, bounds: ScreenBounds) => void
  onCancel: () => void
}

function ScreenSelector({ onSelectScreen, onCancel }: ScreenSelectorProps): JSX.Element {
  const [screens, setScreens] = useState<ScreenSource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [failedThumbnails, setFailedThumbnails] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadScreens()
  }, [])

  const loadScreens = async () => {
    try {
      setLoading(true)
      setError(null)

      if (!window.electron?.getScreenSources) {
        setError('API no disponible')
        setLoading(false)
        return
      }

      const sources = await window.electron.getScreenSources()
      console.log('Pantallas encontradas:', sources.length)
      sources.forEach((s, i) => {
        console.log(`Pantalla ${i + 1}:`, s.name, 'thumbnail length:', s.thumbnail?.length || 0)
      })

      if (sources && sources.length > 0) {
        setScreens(sources)
        // Si solo hay una pantalla, seleccionarla automaticamente
        if (sources.length === 1) {
          onSelectScreen(sources[0].id, sources[0].bounds)
        }
      } else {
        setError('No se encontraron pantallas')
      }
    } catch (err) {
      console.error('Error al obtener pantallas:', err)
      setError('Error al obtener pantallas')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 w-full">
        <div className="w-6 h-6 border-2 border-accent-secondary border-t-transparent rounded-full animate-spin" />
        <p className="text-text-secondary text-xs">Cargando pantallas...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 w-full">
        <p className="text-accent-primary text-xs">{error}</p>
        <button
          onClick={onCancel}
          className="text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          ← Volver
        </button>
      </div>
    )
  }

  // Calcular grid basado en cantidad de pantallas
  const gridCols = screens.length <= 2 ? 'grid-cols-2' : 'grid-cols-3'

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <p className="text-text-secondary text-xs">Selecciona la pantalla a grabar</p>

      <div className={`grid ${gridCols} gap-2 w-full max-w-[280px]`}>
        {screens.map((screen, index) => (
          <button
            key={screen.id}
            onClick={() => onSelectScreen(screen.id, screen.bounds)}
            className="flex flex-col items-center p-2 rounded-lg bg-bg-secondary hover:bg-bg-tertiary transition-all duration-200 border border-transparent hover:border-accent-secondary group"
          >
            <div className="relative w-full aspect-video rounded overflow-hidden bg-bg-primary mb-1">
              {screen.thumbnail && !failedThumbnails.has(screen.id) ? (
                <img
                  src={screen.thumbnail}
                  alt={screen.name}
                  className="w-full h-full object-cover"
                  onError={() => {
                    setFailedThumbnails(prev => new Set(prev).add(screen.id))
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">🖥️</div>
              )}
              <div className="absolute top-1 right-1 bg-bg-primary/80 text-[10px] px-1 rounded">
                {index + 1}
              </div>
            </div>
            <span className="text-[10px] text-text-secondary group-hover:text-text-primary truncate w-full text-center">
              {screen.name}
            </span>
          </button>
        ))}
      </div>

      <button
        onClick={onCancel}
        className="text-xs text-text-secondary hover:text-text-primary transition-colors mt-1"
      >
        ← Volver
      </button>
    </div>
  )
}

export default ScreenSelector
