# LifeKeeper — bóveda personal zero-knowledge

> Una sola app para organizar la vida personal —salud, diario, finanzas, seguridad y más— donde **tus datos se cifran en tu dispositivo** y el servidor nunca puede leerlos.

🔗 **Probala en vivo:** [app.lifekeeper.lat](https://app.lifekeeper.lat) *(podés crear tu propia bóveda; no hace falta cargar datos reales)*
📱 También disponible como **APK de Android** (Capacitor).

![Dashboard](screenshots/02-dashboard.jpg)

## ¿Qué es?

LifeKeeper reúne en un solo lugar lo que normalmente está repartido entre planillas, notas y apps sueltas. Está pensada **mobile-first** (se usa sobre todo desde el celular) pero funciona igual de bien en la web de escritorio, y **anda sin conexión**: lo cargado se guarda en el dispositivo y se sincroniza cuando hay red.

Lo que la diferencia: es **zero-knowledge**. La contraseña maestra nunca sale del dispositivo; el servidor solo guarda un *snapshot* cifrado.

## Módulos

| Área | Qué incluye |
|---|---|
| **Salud** | Vacunas con calendario sugerido, consultas, medicación con frecuencia real (semanal, cada N días…), hidratación, nutrición, mediciones (glucosa, presión, pulso…) con PDF para el médico, historial clínico, ciclo menstrual y tarjeta de emergencia |
| **Diario** | Notas, estado de ánimo, búsqueda y exportación |
| **Seguridad** | Gestor de contraseñas, documentos sensibles y notas privadas |
| **Vida personal** | Finanzas (calendario, categorías, topes, importación CSV/Excel/PDF, inflación), mascotas, proyectos, vehículos, entrenamientos, deudas y ahorros |
| **Utilidades** | Recordatorios, calendario con feriados, lista de compras, notas rápidas, calculadora, respaldos y exportación (JSON, Excel, CSV, PDF) |
| **Asistente** | LLM local (Ollama) que entiende lenguaje natural y carga datos en toda la app; lectura en voz alta con voces es-AR |
| **Avisos** | Recordatorios y medicación con notificaciones nativas (APK) o del navegador |

## Capturas

### Salud

| Vacunas: calendario según el país | Nueva vacuna: dosis y próxima fecha automáticas |
|---|---|
| ![Vacunas](screenshots/03-vacunas-calendario.jpg) | ![Formulario de vacunas](screenshots/11-vacunas-formulario.jpg) |

| Medicación con frecuencia real | Mediciones con estado orientativo |
|---|---|
| ![Medicación](screenshots/04-medicacion.jpg) | ![Mediciones](screenshots/05-mediciones.jpg) |

![Hidratación](screenshots/06-hidratacion.jpg)

### Diario, finanzas y calendario

| Estado de ánimo | Finanzas |
|---|---|
| ![Estado de ánimo](screenshots/07-estado-de-animo.jpg) | ![Finanzas](screenshots/08-finanzas.jpg) |

![Calendario](screenshots/10-calendario.jpg)

### En el celular

<p>
  <img src="screenshots/12-movil-dashboard.jpg" width="250" alt="Dashboard móvil" />
  <img src="screenshots/13-movil-vacunas.jpg" width="250" alt="Vacunas en el celular" />
  <img src="screenshots/14-movil-medicacion.jpg" width="250" alt="Medicación en el celular" />
</p>

### Ingreso

![Login](screenshots/01-login.jpg)

> Todas las capturas usan una cuenta de demostración con datos ficticios.

## Decisiones técnicas destacadas

- **Cifrado de extremo a extremo.** AES-256-GCM con clave derivada por PBKDF2 desde la contraseña maestra; recuperación con 24 palabras mnemónicas. El backend almacena únicamente el snapshot cifrado.
- **Offline-first.** Los datos viven en el dispositivo y se sincronizan al volver la conexión, con indicador de estado y reintentos.
- **Calendario de vacunación por país.** Dataset versionado (con fuentes y fecha de revisión): *Calendario Nacional* del Ministerio de Salud para Argentina y referencia OMS/CDC para el resto. Un motor cruza la fecha de nacimiento con lo ya aplicado y marca qué está **aplicado, pendiente o próximo**, incluidos refuerzos periódicos.
- **Frecuencia de medicación con lógica real.** Un modelo de recurrencia (diaria, semanal, días puntuales, cada N días, mensual, "si hace falta") decide *qué días* avisar, en lugar de interpretar texto libre.
- **Búsqueda de lugares con privacidad.** El autocompletado pasa por el propio servidor (caché, sin exponer la IP del usuario, sin problemas de CORS en la APK) y prioriza primero los lugares ya usados.
- **Sin saltos de layout.** Datos en caché en el primer render, placeholders del mismo tamaño y avisos en capa flotante, para una interfaz estable.
- **Operación robusta.** Docker Compose con healthchecks, un vigilante que repara servicios caídos y scripts de despliegue de un comando.
- **Calidad.** Tests unitarios (Vitest) y de servidor, CI con tipos + tests + build.

## Stack

**Front:** React 19 · TypeScript · Vite 7
**Móvil:** Capacitor 8 (Android)
**Back:** Node.js + Express · PostgreSQL
**IA y voz:** Ollama (LLM local) · Piper TTS
**Infra:** Docker Compose · Nginx · Cloudflare Tunnel
**Calidad:** Vitest · GitHub Actions
**Otros:** jsPDF y exceljs (exportaciones), datos públicos (MedlinePlus, feriados, INDEC) servidos por el propio backend con caché

## Estado

Proyecto personal en uso diario y en evolución continua: salud, finanzas, entrenamientos y mascotas se fueron sumando de a módulos.
