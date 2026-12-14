import { Mascot, MascotIcon } from '../Mascot'
import { X } from 'lucide-react'
import { triggerHaptic } from '../../services/platform'
import { useAppData } from '../../hooks/useAppData'

interface MobileMenuSheetProps {
  isOpen: boolean
  onClose: () => void
  onNavigate: (section: string, subSection?: string) => void
  onOpenSettings: () => void
  onOpenAppearance: () => void
  onOpenShare: () => void
  onOpenAssistant: () => void
  onLock: () => void
}

export const MobileMenuSheet = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenSettings,
  onOpenAppearance,
  onOpenShare,
  onOpenAssistant,
  onLock,
}: MobileMenuSheetProps) => {
  const { data } = useAppData()
  if (!isOpen) return null

  const isFemale = data?.profile?.gender === 'Femenino'

  const handleItemClick = (action: () => void) => {
    triggerHaptic('light')
    onClose()
    action()
  }

  return (
    <>
      <div className="mobile-sheet-backdrop" onClick={onClose} />
      <div className="mobile-sheet-container" role="dialog" aria-modal="true">
        {/* Handle for drag / visual affordance */}
        <div className="mobile-sheet-handle" onClick={onClose} />

        <div className="mobile-sheet-header">
          <h2 className="mobile-sheet-title">Explorar Bóveda</h2>
          <button
            className="mobile-icon-btn"
            onClick={onClose}
            aria-label="Cerrar menú"
            style={{ width: 36, height: 36 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Asistente Rápido */}
        <button
          className="mobile-sheet-card"
          onClick={() => handleItemClick(onOpenAssistant)}
          style={{
            width: '100%',
            marginBottom: '12px',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12) 0%, rgba(99, 102, 241, 0.15) 100%)',
            borderColor: 'rgba(56, 189, 248, 0.3)',
          }}
        >
          <div
            className="mobile-sheet-card-icon"
            style={{
              padding: 0,
              overflow: 'hidden',
              borderRadius: '12px',
              border: '1.5px solid rgba(56, 189, 248, 0.4)',
              background: 'rgba(56, 189, 248, 0.2)',
              position: 'relative',
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Mascot pose="assistant" />
          </div>
          <div style={{ flex: 1 }}>
            <div className="mobile-sheet-card-label" style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Asistente LifeKeeper</span>
              <span style={{ fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', fontWeight: 700 }}>IA</span>
            </div>
            <div className="mobile-sheet-card-sub">Consultas y sugerencias inteligentes</div>
          </div>
        </button>

        {/* Salud: nutrición y ciclo menstrual viven acá */}
        <div className="mobile-sheet-section-title">Salud</div>
        <div className="mobile-sheet-grid">
          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('health', 'nutrition'))}
          >
            <MascotIcon name="nutrition" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Nutrición</div>
              <div className="mobile-sheet-card-sub">Calorías y comidas</div>
            </div>
          </button>

          {isFemale && (
            <button
              className="mobile-sheet-card"
              onClick={() => handleItemClick(() => onNavigate('health', 'menstrual'))}
            >
              <MascotIcon name="menstrual" size={38} />
              <div>
                <div className="mobile-sheet-card-label">Ciclo Menstrual</div>
                <div className="mobile-sheet-card-sub">Fases y bienestar</div>
              </div>
            </button>
          )}
        </div>

        {/* 1. Vida Personal */}
        <div className="mobile-sheet-section-title">Vida Personal</div>
        <div className="mobile-sheet-grid">
          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('personal', 'finances'))}
          >
            <MascotIcon name="finances" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Finanzas</div>
              <div className="mobile-sheet-card-sub">Gastos y balances</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('personal', 'projects'))}
          >
            <MascotIcon name="projects" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Proyectos</div>
              <div className="mobile-sheet-card-sub">Ideas y metas</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('personal', 'vehicles'))}
          >
            <MascotIcon name="vehicles" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Vehículos</div>
              <div className="mobile-sheet-card-sub">Mantenimientos</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('personal', 'pets'))}
          >
            <MascotIcon name="pets" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Mascotas</div>
              <div className="mobile-sheet-card-sub">Fichas, vacunas y gastos</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('personal', 'workouts'))}
          >
            <MascotIcon name="workouts" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Entrenamiento</div>
              <div className="mobile-sheet-card-sub">Rutinas físicas</div>
            </div>
          </button>
        </div>

        {/* 2. Utilidades */}
        <div className="mobile-sheet-section-title">Utilidades</div>
        <div className="mobile-sheet-grid">
          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('utilities', 'reminders'))}
          >
            <MascotIcon name="reminders" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Recordatorios</div>
              <div className="mobile-sheet-card-sub">Avisos y alertas</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('utilities', 'calendar'))}
          >
            <MascotIcon name="calendar" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Calendario</div>
              <div className="mobile-sheet-card-sub">Eventos del mes</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('utilities', 'shopping'))}
          >
            <MascotIcon name="shopping" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Lista de compras</div>
              <div className="mobile-sheet-card-sub">Con checks y total</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('utilities', 'quick-notes'))}
          >
            <MascotIcon name="quick-notes" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Notas rápidas</div>
              <div className="mobile-sheet-card-sub">Apuntes al toque</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('utilities', 'calculator'))}
          >
            <MascotIcon name="calculator" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Calculadora</div>
              <div className="mobile-sheet-card-sub">Cuentas y propinas</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('utilities', 'backups'))}
          >
            <MascotIcon name="backups" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Respaldos</div>
              <div className="mobile-sheet-card-sub">Backup cifrado</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(onOpenShare)}
          >
            <MascotIcon name="share" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Compartir app</div>
              <div className="mobile-sheet-card-sub">Invitar contactos</div>
            </div>
          </button>
        </div>

        {/* 3. Cuenta & Ajustes */}
        <div className="mobile-sheet-section-title">Ajustes & Sistema</div>
        <div className="mobile-sheet-grid">
          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(() => onNavigate('profile', 'settings'))}
          >
            <MascotIcon name="settings" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Mi Perfil</div>
              <div className="mobile-sheet-card-sub">Datos de cuenta</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(onOpenAppearance)}
          >
            <MascotIcon name="appearance" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Apariencia</div>
              <div className="mobile-sheet-card-sub">Temas y colores</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(onOpenSettings)}
          >
            <MascotIcon name="config" size={38} />
            <div>
              <div className="mobile-sheet-card-label">Configuración</div>
              <div className="mobile-sheet-card-sub">Seguridad y PIN</div>
            </div>
          </button>

          <button
            className="mobile-sheet-card"
            onClick={() => handleItemClick(onLock)}
            style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}
          >
            <MascotIcon name="lock" size={38} />
            <div>
              <div className="mobile-sheet-card-label" style={{ color: '#ef4444' }}>Bloquear</div>
              <div className="mobile-sheet-card-sub">Cerrar bóveda</div>
            </div>
          </button>
        </div>
      </div>
    </>
  )
}
