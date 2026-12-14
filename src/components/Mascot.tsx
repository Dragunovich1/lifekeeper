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
