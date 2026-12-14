// ============================================================================
// MÓDULO CENTRALIZADO DE SEGUIMIENTO - META PIXEL (ORÁN SOLUCIONES)
// ============================================================================
// - Inicializa el píxel una sola vez (compatible con React StrictMode).
// - Evita eventos duplicados en cambios de ruta y clics rápidos.
// - Respeta consentimiento de privacidad y no envía datos personales (PII).
// - Nunca bloquea ni interfiere con la apertura de enlaces externos (WhatsApp).

export const META_PIXEL_ID = '1477129040632289'

const CONSENT_STORAGE_KEY = 'oran_tracking_consent'
const CONTACT_DEDUPE_WINDOW_MS = 800
const VIDEO_DEDUPE_WINDOW_MS = 1000

// Estado a nivel de módulo para sobrevivir al doble montaje de React StrictMode
let lastTrackedPageView = null
let hasTrackedCartelesViewContent = false
let lastContactSignature = ''
let lastContactTimestamp = 0
let lastVideoPlayTimestamp = 0

/**
 * Verifica si el seguimiento está permitido por consentimiento de privacidad.
 * Si en el futuro se agrega un banner de cookies, puede usar setMetaPixelConsent(false/true).
 */
export function hasTrackingConsent() {
  if (typeof window === 'undefined') return false

  try {
    if (window.__ORAN_TRACKING_CONSENT__ === false) return false
    if (window.localStorage?.getItem(CONSENT_STORAGE_KEY) === 'denied') {
      return false
    }
  } catch {
    // Si el navegador restringe acceso a storage, continuar sin romper la app
  }

  return true
}

/**
 * Permite otorgar o revocar el consentimiento de Meta Pixel de forma centralizada.
 */
export function setMetaPixelConsent(granted) {
  if (typeof window === 'undefined') return

  try {
    window.__ORAN_TRACKING_CONSENT__ = Boolean(granted)
    window.localStorage?.setItem(
      CONSENT_STORAGE_KEY,
      granted ? 'granted' : 'denied',
    )

    if (typeof window.fbq === 'function') {
      window.fbq('consent', granted ? 'grant' : 'revoke')
    }
  } catch {
    // No interrumpir el flujo de la aplicación
  }
}

/**
 * Inicializa el Píxel de Meta una única vez.
 * Si el script base de index.html ya ejecutó init, no lo repite.
 */
export function initMetaPixel() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  if (!hasTrackingConsent()) return false

  try {
    if (window.__oranMetaPixelInitialized) {
      return true
    }

    if (!window.fbq) {
      const fbqFn = function (...args) {
        if (fbqFn.callMethod) {
          fbqFn.callMethod.apply(fbqFn, args)
        } else {
          fbqFn.queue.push(args)
        }
      }

      if (!window._fbq) window._fbq = fbqFn
      fbqFn.push = fbqFn
      fbqFn.loaded = true
      fbqFn.version = '2.0'
      fbqFn.queue = []
      window.fbq = fbqFn

      const script = document.createElement('script')
      script.async = true
      script.src = 'https://connect.facebook.net/en_US/fbevents.js'
      const firstScript = document.getElementsByTagName('script')[0]
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript)
      } else {
        document.head.appendChild(script)
      }
    }

    window.fbq('init', META_PIXEL_ID)
    window.__oranMetaPixelInitialized = true
    return true
  } catch {
    return false
  }
}

/**
 * Elimina valores undefined/null para enviar payloads limpios y sin PII.
 */
function sanitizeParams(params) {
  if (!params || typeof params !== 'object') return undefined

  const clean = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      clean[key] = value
    }
  }
  return Object.keys(clean).length > 0 ? clean : undefined
}

function safeTrack(method, eventName, params) {
  if (!hasTrackingConsent()) return false

  try {
    if (!initMetaPixel() || typeof window.fbq !== 'function') return false

    const cleanParams = sanitizeParams(params)
    if (cleanParams) {
      window.fbq(method, eventName, cleanParams)
    } else {
      window.fbq(method, eventName)
    }
    return true
  } catch {
    return false
  }
}

/**
 * Registra PageView en la carga inicial y en cada cambio de ruta de React Router,
 * evitando duplicados (incluyendo React StrictMode y clics en anclas #hash).
 */
export function trackPageView(routeKey) {
  if (!routeKey || routeKey === lastTrackedPageView) return false

  const sent = safeTrack('track', 'PageView')
  if (sent) {
    lastTrackedPageView = routeKey
  }
  return sent
}

/**
 * Registra ViewContent cuando una persona ingresa a /carteles-inteligentes.
 * Se reinicia automáticamente al navegar a otra ruta para volver a registrarse si regresa.
 */
export function syncRouteTracking(pathname, search = '') {
  const normalizedPath = pathname || '/'
  const routeKey = `${normalizedPath}${search || ''}`

  trackPageView(routeKey)

  if (normalizedPath === '/carteles-inteligentes') {
    if (!hasTrackedCartelesViewContent) {
      const sent = safeTrack('track', 'ViewContent', {
        content_name: 'Carteles Inteligentes NFC y QR',
        content_category: 'carteles_inteligentes',
        content_type: 'product_group',
        currency: 'ARS',
        source_page: '/carteles-inteligentes',
      })
      if (sent) {
        hasTrackedCartelesViewContent = true
      }
    }
  } else {
    hasTrackedCartelesViewContent = false
  }
}

/**
 * Evento personalizado VideoPlay para el inicio de reproducción del video del hero.
 */
export function trackVideoPlay({
  videoTitle = 'Tutorial Carteles Inteligentes NFC y QR',
  videoFile = 'nfc-tutorial-web.mp4',
  location = 'carteles_hero',
  sourcePage = '/carteles-inteligentes',
} = {}) {
  const now = Date.now()
  if (now - lastVideoPlayTimestamp < VIDEO_DEDUPE_WINDOW_MS) return false

  const sent = safeTrack('trackCustom', 'VideoPlay', {
    video_title: videoTitle,
    video_file: videoFile,
    location,
    source_page: sourcePage,
  })

  if (sent) {
    lastVideoPlayTimestamp = now
  }
  return sent
}

/**
 * Evento principal de conversión: Contact (clics en botones de WhatsApp en /carteles-inteligentes).
 * Nunca se registra como Purchase ni bloquea la navegación hacia WhatsApp.
 */
export function trackContact({
  contentName,
  contentCategory,
  contentIds,
  contentType,
  value,
  currency,
  buttonLocation,
  sourcePage = '/carteles-inteligentes',
}) {
  const now = Date.now()
  const signature = `${sourcePage}|${buttonLocation}|${contentName}`

  if (
    signature === lastContactSignature &&
    now - lastContactTimestamp < CONTACT_DEDUPE_WINDOW_MS
  ) {
    return false
  }

  const params = {
    content_name: contentName,
    content_category: contentCategory,
    content_ids: Array.isArray(contentIds) && contentIds.length > 0 ? contentIds : undefined,
    content_type: contentType,
    value: typeof value === 'number' ? value : undefined,
    currency: typeof value === 'number' ? currency || 'ARS' : undefined,
    button_location: buttonLocation,
    source_page: sourcePage,
    contact_channel: 'whatsapp',
  }

  const sent = safeTrack('track', 'Contact', params)
  if (sent) {
    lastContactSignature = signature
    lastContactTimestamp = now
  }
  return sent
}
