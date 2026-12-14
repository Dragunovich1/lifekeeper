type MascotPose = 'welcome' | 'signup' | 'restore' | 'privacy' | 'assistant'

export function Mascot({ pose }: { pose: MascotPose }) {
  return (
    <img
      className={`mascot mascot-${pose}`}
      src={`/brand/mascot/${pose}.webp`}
      alt={pose === 'assistant' ? 'Asistente LifeKeeper' : ''}
      draggable={false}
    />
  )
}

export function MascotIcon({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <img
      className="mascot-icon"
      src={`/brand/mascot/icons/${name}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  )
}

// En modo oscuro recortamos el borde del sticker sin cambiar los blancos del interior.
export function MascotFilters() {
  return (
    <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
      <defs>
        {[1, 2, 4].map((radius) => (
          <filter key={radius} id={`mascot-edge-${radius}`}>
            <feMorphology in="SourceAlpha" operator="erode" radius={radius} />
            <feGaussianBlur stdDeviation="0.45" result="silhouette" />
            <feComposite in="SourceGraphic" in2="silhouette" operator="in" />
          </filter>
        ))}
      </defs>
    </svg>
  )
}
