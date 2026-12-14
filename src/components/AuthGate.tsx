import type { FormEvent, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import {
  CalendarCheck, CloudDownload, Coins, Fingerprint, HeartPulse, LockKeyhole,
  Mail, Moon, Settings, Sun,
} from 'lucide-react'
import { useAppDataUnsafe } from '../hooks/useAppData'
import { loadProfileMeta, storeProfileMeta } from '../utils/storage'
import { Wordmark } from './Wordmark'
import { Mascot } from './Mascot'
import { Footer } from './Footer'
import { PasswordInput } from './PasswordInput'
import { usePreferences } from '../preferences/context'
import {
  isBiometricsAvailable,
  isBiometricsEnrolled,
  authenticateWithBiometrics,
  enrollBiometrics,
} from '../services/crypto/webAuthn'
import { downloadEmergencyKitPdf } from '../services/crypto/emergencyKit'
import { notifyNewLoginAlert } from '../services/mail/mailService'
import { getCustomServerUrl, setCustomServerUrl } from '../services/api/apiConfig'

type AuthMode = 'unlock' | 'create' | 'restore'

const rememberKey = 'lifekeeper:remember-user'
const authPoses = { unlock: 'welcome', create: 'signup', restore: 'restore' } as const

const initialSignup = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  password: '',
  confirm: '',
}

export const AuthGate = ({ children }: { children: ReactNode }) => {
  const { data, masterPassword } = useAppDataUnsafe()
  return masterPassword && data ? <>{children}</> : <AuthScreen />
}

// Al bloquear la bóveda se monta un formulario nuevo, sin claves ni modos de la sesión anterior.
function AuthScreen() {
  const { hasVault, unlock, createVault, restoreFromCloud, error } = useAppDataUnsafe()
  const { preferences, updatePreferences } = usePreferences()
  const isLightMode = preferences.mode === 'light'
  const [showHelp, setShowHelp] = useState(false)
  const [rememberUser, setRememberUser] = useState(() => localStorage.getItem(rememberKey) !== 'false')
  const [passwordFocused, setPasswordFocused] = useState(false)
  // Iniciamos siempre en 'unlock' para que desde el Smartphone o APK pueda entrar directo con su usuario/email
  const [mode, setMode] = useState<AuthMode>('unlock')
  const [storedMeta] = useState(loadProfileMeta)
  const [loginUsername, setLoginUsername] = useState(() =>
    rememberUser ? storedMeta?.username || storedMeta?.email || '' : '',
  )
  const [loginPassword, setLoginPassword] = useState('')
  const [signup, setSignup] = useState(initialSignup)
  const [localError, setLocalError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showServerConfig, setShowServerConfig] = useState(false)
  const [serverUrlInput, setServerUrlInput] = useState<string>(() => getCustomServerUrl() || '')
  const [serverSavedMsg, setServerSavedMsg] = useState<string | null>(null)
  const [failedAttempts, setFailedAttempts] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('lifekeeper_failed_attempts') || '0', 10) || 0
    } catch {
      return 0
    }
  })
  const [biometricsReady, setBiometricsReady] = useState(false)

  useEffect(() => {
    void isBiometricsAvailable().then((avail) => {
      setBiometricsReady(avail && isBiometricsEnrolled())
    })
  }, [])

  const resetMessages = () => {
    setLocalError(null)
  }

  const switchMode = (target: AuthMode) => {
    setMode(target)
    setPasswordFocused(false)
    setShowHelp(false)
    resetMessages()
    setLoginPassword('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    resetMessages()

    if (mode === 'restore') {
      if (!loginUsername.trim()) {
        setLocalError('Ingresá tu usuario o correo electrónico registrado')
        return
      }
      if (!loginPassword.trim()) {
        setLocalError('Ingresá tu contraseña maestra')
        return
      }

      try {
        setIsLoading(true)
        if (restoreFromCloud) {
          await restoreFromCloud(loginUsername.trim(), loginPassword)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No pudimos restaurar la bóveda desde la nube'
        setLocalError(message)
      } finally {
        setIsLoading(false)
      }
      return
    }

    if (mode === 'unlock') {
      if (!loginUsername.trim()) {
        setLocalError('Ingresá tu usuario o email para continuar')
        return
      }
      if (!loginPassword.trim()) {
        setLocalError('Ingresá tu contraseña maestra')
        return
      }

      const inputId = loginUsername.trim().toLowerCase()
      const matchesStoredUser =
        !storedMeta?.username || storedMeta.username.trim().toLowerCase() === inputId
      const matchesStoredEmail =
        Boolean(storedMeta?.email) && storedMeta!.email!.trim().toLowerCase() === inputId

      if (hasVault && storedMeta?.username && !matchesStoredUser && !matchesStoredEmail) {
        // Si ingresa otro usuario/email distinto al local, intentamos restaurar esa cuenta desde la nube
        if (restoreFromCloud) {
          try {
            setIsLoading(true)
            await restoreFromCloud(loginUsername.trim(), loginPassword)
            return
          } catch {
            setLocalError('El usuario ingresado no coincide con la bóveda local ni se pudo autenticar en la nube')
            setIsLoading(false)
            return
          }
        }
      }

      try {
        setIsLoading(true)
        await unlock(loginPassword, loginUsername.trim())
        setFailedAttempts(0)
        localStorage.removeItem('lifekeeper_failed_attempts')

        // Alerta de nuevo inicio de sesión en equipo no registrado previamente
        try {
          const deviceKey = `lifekeeper_dev_${navigator.userAgent.slice(0, 40)}`
          if (storedMeta?.email && !localStorage.getItem(deviceKey)) {
            localStorage.setItem(deviceKey, '1')
            void notifyNewLoginAlert(storedMeta.email, {
              device: `${navigator.platform || 'Dispositivo'} • Navegador Web`,
              ip: 'Cliente Web',
              timestamp: new Date().toLocaleString('es-AR'),
            })
          }
        } catch {
          // Ignore
        }
      } catch (err) {
        const nextAttempts = failedAttempts + 1
        setFailedAttempts(nextAttempts)
        try {
          localStorage.setItem('lifekeeper_failed_attempts', String(nextAttempts))
        } catch {
          // Ignore
        }

        // Las alertas por intentos fallidos contra la cuenta en la nube las envía el servidor

        if (nextAttempts >= 10) {
          // Autodestrucción por seguridad tras 10 intentos
          localStorage.clear()
          sessionStorage.clear()
          setLocalError(
            '⚠️ PROTOCOLO DE AUTODESTRUCCIÓN: Se alcanzó el límite de 10 intentos fallidos. Todos los datos locales de la bóveda han sido eliminados permanentemente por seguridad.',
          )
        } else if (nextAttempts >= 5) {
          setLocalError(
            `Contraseña incorrecta. ⚠️ ADVERTENCIA: Te quedan ${10 - nextAttempts} intentos antes de que la bóveda local sea eliminada.`,
          )
        } else {
          const message = err instanceof Error ? err.message : 'No pudimos procesar el ingreso'
          setLocalError(message)
        }
      } finally {
        setIsLoading(false)
      }
      return
    }

    if (!signup.firstName.trim()) {
      setLocalError('Ingresá tu nombre')
      return
    }
    if (!signup.lastName.trim()) {
      setLocalError('Ingresá tu apellido')
      return
    }
    if (!signup.username.trim()) {
      setLocalError('Definí un nombre de usuario')
      return
    }
    if (!signup.email.trim()) {
      setLocalError('Necesitamos un email de contacto')
      return
    }
    if (!signup.password.trim()) {
      setLocalError('Configurá una contraseña maestra segura')
      return
    }
    if (signup.password !== signup.confirm) {
      setLocalError('Las contraseñas no coinciden')
      return
    }

    try {
      setIsLoading(true)
      const firstName = signup.firstName.trim()
      const lastName = signup.lastName.trim()
      const computedFullName = `${firstName} ${lastName}`.trim()
      const meta = { username: signup.username.trim(), email: signup.email.trim() }

      await createVault(signup.password, {
        firstName,
        lastName,
        fullName: computedFullName,
        username: signup.username.trim(),
        email: signup.email.trim(),
      })
      storeProfileMeta(meta)

      // Descarga automática del Emergency Kit PDF
      void downloadEmergencyKitPdf({
        userEmail: signup.email.trim(),
        userName: computedFullName,
      })

      // El correo de bienvenida lo envía el servidor al crear la cuenta en la nube

      // Si el navegador soporta biometría, enrolar
      if (biometricsReady) {
        void enrollBiometrics(signup.username.trim(), signup.email.trim())
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No pudimos crear la bóveda'
      setLocalError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const fieldPrefix = mode === 'restore' ? 'restore' : 'login'

  return (
    <div className="auth-layout">
      <div className="auth-frame">
        <main className="auth-stage">
          <section
            className={`auth-card auth-card-${mode}`}
            aria-labelledby="auth-title"
          >
            <aside className="auth-brand-panel">
              <div className="auth-illustration" aria-hidden>
                <Mascot pose={passwordFocused ? 'privacy' : authPoses[mode]} />
              </div>
              <div className="auth-identity">
                <Wordmark />
                <p className="auth-brand-tagline">Tu centro privado para salud, finanzas y recuerdos.</p>
              </div>
              <ul className="auth-features">
                <li><HeartPulse aria-hidden />Salud</li>
                <li><Coins aria-hidden />Finanzas</li>
                <li><CalendarCheck aria-hidden />Recordatorios</li>
              </ul>
            </aside>

            <div className="auth-controls">
              <div className="auth-theme" role="group" aria-label="Tema">
                <button type="button" aria-pressed={isLightMode} aria-label="Modo claro"
                  onClick={() => updatePreferences({ mode: 'light' })}>
                  <Sun size={19} />
                </button>
                <button type="button" aria-pressed={!isLightMode} aria-label="Modo oscuro"
                  onClick={() => updatePreferences({ mode: 'dark' })}>
                  <Moon size={18} />
                </button>
              </div>
            </div>
            <div className="auth-form-panel" key={mode}>
              <header className="auth-header">
                <h1 className="auth-title" id="auth-title">
                  {mode === 'unlock'
                    ? 'Iniciá sesión'
                    : mode === 'restore'
                      ? 'Sincronizar desde la nube'
                      : 'Crear tu bóveda'}
                </h1>
                <p className="auth-subtitle">
                  {mode === 'create'
                    ? 'Completá tus datos y elegí una contraseña maestra.'
                    : mode === 'restore'
                      ? 'Usá tu cuenta para vincular este dispositivo con tu bóveda.'
                      : 'Ingresá con tu usuario o correo para abrir tu bóveda en este dispositivo.'}
                </p>
              </header>

              <form
                className={`auth-form${mode === 'create' ? ' auth-form-create' : ''}`}
                onSubmit={handleSubmit}
                onFocus={(event) => setPasswordFocused(Boolean(event.target.closest('.pw-wrap')))}
                onBlur={() => setPasswordFocused(false)}
                noValidate
              >
                {mode !== 'create' ? (
                  <>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor={`${fieldPrefix}-username`}>
                        Usuario o correo electrónico
                      </label>
                      <div className="auth-control">
                        <Mail size={20} aria-hidden />
                        <input
                          id={`${fieldPrefix}-username`}
                          className="auth-input"
                          autoComplete="username"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={loginUsername}
                          onChange={(event) => setLoginUsername(event.target.value)}
                          placeholder="Usuario o correo registrado"
                        />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor={`${fieldPrefix}-password`}>
                        Contraseña maestra
                      </label>
                      <div className="auth-control">
                        <LockKeyhole size={18} aria-hidden />
                        <PasswordInput
                          id={`${fieldPrefix}-password`}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(event) => setLoginPassword(event.target.value)}
                          placeholder="Contraseña maestra"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-firstname">
                        Nombre
                      </label>
                      <input
                        id="signup-firstname"
                        className="auth-input"
                        autoComplete="given-name"
                        value={signup.firstName}
                        onChange={(event) => setSignup((prev) => ({ ...prev, firstName: event.target.value }))}
                        placeholder="Ej. Daniel"
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-lastname">
                        Apellido
                      </label>
                      <input
                        id="signup-lastname"
                        className="auth-input"
                        autoComplete="family-name"
                        value={signup.lastName}
                        onChange={(event) => setSignup((prev) => ({ ...prev, lastName: event.target.value }))}
                        placeholder="Ej. Díaz"
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-username">
                        Usuario
                      </label>
                      <input
                        id="signup-username"
                        className="auth-input"
                        autoComplete="username"
                        spellCheck={false}
                        value={signup.username}
                        onChange={(event) => setSignup((prev) => ({ ...prev, username: event.target.value }))}
                        placeholder="Tu usuario"
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-email">
                        Email de contacto
                      </label>
                      <input
                        id="signup-email"
                        className="auth-input"
                        type="email"
                        autoComplete="email"
                        value={signup.email}
                        onChange={(event) => setSignup((prev) => ({ ...prev, email: event.target.value }))}
                        placeholder="mail@ejemplo.com"
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-password">
                        Contraseña maestra
                      </label>
                      <PasswordInput
                        id="signup-password"
                        autoComplete="new-password"
                        value={signup.password}
                        onChange={(event) => setSignup((prev) => ({ ...prev, password: event.target.value }))}
                        placeholder="12 caracteres o más"
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-confirm">
                        Confirmá tu contraseña
                      </label>
                      <PasswordInput
                        id="signup-confirm"
                        autoComplete="new-password"
                        value={signup.confirm}
                        onChange={(event) => setSignup((prev) => ({ ...prev, confirm: event.target.value }))}
                        placeholder="Repetí tu clave"
                      />
                    </div>
                  </>
                )}

                {mode === 'unlock' && (
                  <>
                    <div className="auth-options">
                      <label>
                        <input
                          type="checkbox"
                          checked={rememberUser}
                          onChange={(event) => {
                            const remember = event.target.checked
                            setRememberUser(remember)
                            localStorage.setItem(rememberKey, String(remember))
                          }}
                        />
                        Recordar usuario
                      </label>
                      <button
                        className="auth-help"
                        type="button"
                        aria-expanded={showHelp}
                        onClick={() => setShowHelp((current) => !current)}
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    {showHelp && (
                      <p className="auth-guidance">
                        Revisá si guardaste la contraseña maestra en tu gestor de contraseñas.
                        Si tenés la bóveda abierta en otro dispositivo, podés exportar tus datos desde Utilidades → Respaldos.
                        Para restaurar desde la nube también necesitás la contraseña maestra.
                      </p>
                    )}
                  </>
                )}

                {(localError || error) && (
                  <p className={`auth-error${mode === 'create' ? ' auth-field-full' : ''}`} role="alert">
                    {localError || error}
                  </p>
                )}

                <button className="auth-submit" type="submit" disabled={isLoading}>
                  {isLoading
                    ? 'Sincronizando bóveda...'
                    : mode === 'unlock'
                      ? 'Iniciar sesión'
                      : mode === 'restore'
                        ? 'Restaurar y sincronizar'
                        : 'Crear bóveda segura'}
                </button>

                {mode === 'unlock' && biometricsReady ? (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={async () => {
                      resetMessages()
                      setIsLoading(true)
                      try {
                        const success = await authenticateWithBiometrics()
                        if (success) {
                          const cachedPwd = sessionStorage.getItem('lifekeeper_bio_pwd')
                          if (cachedPwd) {
                            await unlock(cachedPwd, loginUsername.trim())
                          } else {
                            setLocalError(
                              'Identidad biométrica confirmada. Ingresá tu contraseña maestra para reactivar la sesión completa.',
                            )
                          }
                        } else {
                          setLocalError('No se pudo verificar la identidad biométrica.')
                        }
                      } catch {
                        setLocalError('Error al autenticar por biometría.')
                      } finally {
                        setIsLoading(false)
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      width: '100%',
                      padding: '0.65rem 1rem',
                      fontSize: '0.875rem',
                      marginTop: '0.5rem',
                    }}
                  >
                    <Fingerprint size={18} />
                    <span>Desbloquear con Windows Hello / Huella</span>
                  </button>
                ) : null}
              </form>

              <div className="auth-card-footer">
                <p>
                  {mode === 'unlock' && '¿No tenés cuenta? '}
                  <button
                    className="auth-switch"
                    type="button"
                    onClick={() => switchMode(mode === 'unlock' ? 'create' : 'unlock')}
                  >
                    {mode === 'unlock' ? 'Creá tu bóveda' : 'Volver a iniciar sesión'}
                  </button>
                </p>
                <div className="auth-tools">
                  {mode !== 'restore' && (
                    <button type="button" onClick={() => switchMode('restore')}>
                      <CloudDownload size={20} aria-hidden />
                      <span>Restaurar bóveda<span className="auth-extended"> desde la nube</span></span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowServerConfig((prev) => !prev)}
                    aria-expanded={showServerConfig}
                  >
                    <Settings size={18} aria-hidden />
                    {showServerConfig ? 'Ocultar servidor' : 'Configurar servidor'}
                  </button>
                </div>
                {showServerConfig && (
                  <div className="auth-server">
                    <label htmlFor="auth-server-url">URL del servidor (dejá en blanco para usar el modo automático)</label>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <input
                        id="auth-server-url"
                        type="url"
                        className="auth-input"
                        style={{ flex: 1, minWidth: '170px', fontSize: '0.8rem', padding: '0.4rem 0.6rem' }}
                        placeholder="https://app.lifekeeper.lat o http://192.168.0.52"
                        value={serverUrlInput}
                        onChange={(e) => setServerUrlInput(e.target.value)}
                      />
                      <button
                        type="button"
                        className="secondary-button"
                        style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}
                        onClick={() => {
                          setCustomServerUrl(serverUrlInput)
                          setServerSavedMsg('Servidor guardado')
                          setTimeout(() => setServerSavedMsg(null), 2500)
                        }}
                      >
                        Guardar
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="secondary-button"
                        style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                        onClick={() => {
                          setServerUrlInput('http://192.168.0.52')
                          setCustomServerUrl('http://192.168.0.52')
                          setServerSavedMsg('Usando LAN 192.168.0.52')
                          setTimeout(() => setServerSavedMsg(null), 2500)
                        }}
                      >
                        LAN (192.168.0.52)
                      </button>
                      <button
                        type="button"
                        className="secondary-button"
                        style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                        onClick={() => {
                          setServerUrlInput('https://app.lifekeeper.lat')
                          setCustomServerUrl('https://app.lifekeeper.lat')
                          setServerSavedMsg('Usando app.lifekeeper.lat')
                          setTimeout(() => setServerSavedMsg(null), 2500)
                        }}
                      >
                        Dominio (app.lifekeeper.lat)
                      </button>
                      <button
                        type="button"
                        className="secondary-button"
                        style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                        onClick={() => {
                          setServerUrlInput('')
                          setCustomServerUrl(null)
                          setServerSavedMsg('Modo automático activo')
                          setTimeout(() => setServerSavedMsg(null), 2500)
                        }}
                      >
                        Automático
                      </button>
                    </div>
                    {serverSavedMsg && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>{serverSavedMsg}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>

        <Footer className="auth-footer" />
      </div>
    </div>
  )
}
