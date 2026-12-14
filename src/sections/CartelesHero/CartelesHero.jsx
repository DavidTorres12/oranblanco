import { useRef, useState } from 'react'
import { trackVideoPlay } from '../../utils/metaPixel'
import './CartelesHero.css'

const VIDEO_SRC = '/galeria/carteles/nfc-tutorial-web.mp4'
const VIDEO_POSTER = '/galeria/carteles/carteles-nfc.webp'

const BUSINESS_ITEMS = [
  'Restaurantes',
  'Hoteles',
  'Barberías',
  'Gimnasios',
  'Cafeterías',
  'Tiendas',
  'Consultorios',
  'Hospedajes',
  'Estéticas',
  'Comercios',
]

// Repetición triple para asegurar un recorrido continuo e infinito sin saltos
const MARQUEE_SET = [...BUSINESS_ITEMS, ...BUSINESS_ITEMS, ...BUSINESS_ITEMS]

export default function CartelesHero() {
  const [isVideoActive, setIsVideoActive] = useState(false)
  const videoRef = useRef(null)
  const hasTrackedVideoPlayRef = useRef(false)

  const handlePlayVideo = () => {
    setIsVideoActive(true)
    const video = videoRef.current
    if (!video) return

    const playPromise = video.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {})
    }
  }

  const handleVideoPlay = () => {
    if (hasTrackedVideoPlayRef.current) return
    hasTrackedVideoPlayRef.current = true
    trackVideoPlay({
      videoTitle: 'Tutorial Carteles Inteligentes NFC y QR',
      videoFile: 'nfc-tutorial-web.mp4',
      location: 'carteles_hero',
      sourcePage: '/carteles-inteligentes',
    })
  }

  const handleCloseVideo = () => {
    const video = videoRef.current
    if (video) {
      video.pause()
      video.currentTime = 0
    }
    hasTrackedVideoPlayRef.current = false
    setIsVideoActive(false)
  }

  const handleVideoEnded = () => {
    const video = videoRef.current
    if (video) {
      video.currentTime = 0
    }
    hasTrackedVideoPlayRef.current = false
    setIsVideoActive(false)
  }

  return (
    <section
      id="inicio"
      className="carteles-hero"
      aria-labelledby="carteles-hero-title"
    >
      <div className="carteles-hero__inner">
        {/* Bloque de Textos */}
        <div className="carteles-hero__header">
          <h1 id="carteles-hero-title" className="carteles-hero__title">
            <span className="carteles-hero__title-line">Conectá tu negocio</span>
            <span className="carteles-hero__title-line">con tus clientes en</span>
            <span className="carteles-hero__title-line carteles-hero__title-line--accent">
              un solo toque<span className="carteles-hero__title-dot">.</span>
            </span>
          </h1>

          <p className="carteles-hero__subtitle">
            Facilitá reseñas, seguidores, consultas y visitas a tu página web con carteles
            configurados y listos para usar.
          </p>
        </div>

        {/* Bloque Visual: Video con imagen de portada interactiva y preload="none" */}
        <div className="carteles-hero__media">
          <div
            className={`carteles-hero__media-wrapper carteles-hero__media-wrapper--video${
              isVideoActive ? ' carteles-hero__media-wrapper--playing' : ''
            }`}
          >
            <video
              ref={videoRef}
              className="carteles-hero__video"
              preload="none"
              poster={VIDEO_POSTER}
              controls={isVideoActive}
              playsInline
              aria-label="Video demostrativo de cómo funcionan los carteles inteligentes con NFC y QR"
              aria-hidden={!isVideoActive}
              tabIndex={isVideoActive ? 0 : -1}
              onPlay={handleVideoPlay}
              onEnded={handleVideoEnded}
            >
              <source src={VIDEO_SRC} type="video/mp4" />
              Tu navegador no soporta la reproducción de video HTML5.
            </video>

            {isVideoActive ? (
              <button
                type="button"
                className="carteles-hero__video-close"
                onClick={handleCloseVideo}
                aria-label="Cerrar video y volver a la imagen de portada"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                className="carteles-hero__poster-trigger"
                onClick={handlePlayVideo}
                aria-label="Reproducir video demostrativo de carteles inteligentes"
              >
                <img
                  src={VIDEO_POSTER}
                  alt="Carteles inteligentes con NFC y QR para Google, Instagram, TikTok y WhatsApp"
                  className="carteles-hero__image"
                  width="1280"
                  height="720"
                  decoding="async"
                  fetchPriority="high"
                />

                {/* Capa de video con botón de play y texto como en la referencia */}
                <span className="carteles-hero__video-overlay" aria-hidden="true">
                  <span className="carteles-hero__play-btn">
                    <svg
                      className="carteles-hero__play-icon"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>

                  <span className="carteles-hero__video-caption">
                    Mirá cómo funciona
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Barra flotante minimalista y premium al pie del Hero */}
      <div className="carteles-hero__marquee-wrapper">
        <div
          className="carteles-hero__marquee-bar"
          role="region"
          aria-label="Rubros ideales para carteles inteligentes"
          tabIndex={0}
        >
          {/* Parte fija izquierda: IDEAL PARA */}
          <div className="carteles-hero__marquee-badge">
            <span className="carteles-hero__marquee-badge-dot" aria-hidden="true" />
            <span className="carteles-hero__marquee-badge-text">IDEAL PARA</span>
          </div>

          <div className="carteles-hero__marquee-divider" aria-hidden="true" />

          {/* Área móvil derecha con degradados suaves en extremos */}
          <div className="carteles-hero__marquee-viewport">
            <div className="carteles-hero__marquee-track">
              <div className="carteles-hero__marquee-group">
                {MARQUEE_SET.map((item, idx) => (
                  <span key={`b1-${idx}`} className="carteles-hero__marquee-item-wrap">
                    <span className="carteles-hero__marquee-item">{item}</span>
                    <span className="carteles-hero__marquee-dot" aria-hidden="true">
                      ·
                    </span>
                  </span>
                ))}
              </div>
              <div className="carteles-hero__marquee-group" aria-hidden="true">
                {MARQUEE_SET.map((item, idx) => (
                  <span key={`b2-${idx}`} className="carteles-hero__marquee-item-wrap">
                    <span className="carteles-hero__marquee-item">{item}</span>
                    <span className="carteles-hero__marquee-dot" aria-hidden="true">
                      ·
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
