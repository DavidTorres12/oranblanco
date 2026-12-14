import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop/ScrollToTop'
import AgencyPage from './pages/AgencyPage/AgencyPage'
import { syncRouteTracking } from './utils/metaPixel'

const CartelesPage = lazy(() => import('./pages/CartelesPage/CartelesPage'))

function MetaPixelRouteTracker() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    syncRouteTracking(pathname, search)
  }, [pathname, search])

  return null
}

function App() {
  return (
    <>
      <ScrollToTop />
      <MetaPixelRouteTracker />
      <Routes>
        <Route path="/" element={<AgencyPage />} />
        <Route
          path="/carteles-inteligentes"
          element={
            <Suspense fallback={null}>
              <CartelesPage />
            </Suspense>
          }
        />
        {/* Redirección ante rutas no encontradas para evitar pantallas en blanco */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
