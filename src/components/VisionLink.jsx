import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Camera, Eye, EyeOff, StopCircle } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'
import { daltonize, PROFILE_LIST } from '../utils/colorFilters'

export default function VisionLink() {
  const { profile, profileData, setProfile } = useProfile()
  const [active, setActive]           = useState(false)
  const [loading, setLoading]         = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)

  const videoRef    = useRef(null)
  const canvasRef   = useRef(null)
  const runningRef  = useRef(false)
  const profileRef  = useRef(profile)
  const originalRef = useRef(false)

  // Keep refs in sync without restarting the RAF loop
  useEffect(() => { profileRef.current = profile }, [profile])
  useEffect(() => { originalRef.current = showOriginal }, [showOriginal])

  const processFrame = useCallback(() => {
    if (!runningRef.current || !videoRef.current || !canvasRef.current) return
    const video  = videoRef.current
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d', { willReadFrequently: true })

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      // Cap at 640px wide for JS performance
      const scale   = Math.min(1, 640 / video.videoWidth)
      canvas.width  = Math.round(video.videoWidth  * scale)
      canvas.height = Math.round(video.videoHeight * scale)

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      if (!originalRef.current && profileRef.current) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        daltonize(imageData, profileRef.current)
        ctx.putImageData(imageData, 0, 0)
      }
    }
    // eslint-disable-next-line react-hooks/immutability
    requestAnimationFrame(processFrame)
  }, [])

  useEffect(() => {
    if (active) {
      runningRef.current = true
      processFrame()
    } else {
      runningRef.current = false
    }
  }, [active, processFrame])

  // Cleanup on unmount
  useEffect(() => () => { runningRef.current = false }, [])

  const startCamera = async () => {
    setLoading(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } }
      })
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      setActive(true)
    } catch (err) {
      console.error('Camera error:', err)
      alert(
        err.name === 'NotAllowedError'
          ? 'Permiso de cámara denegado. Actívalo en configuración del navegador.'
          : 'No se encontró cámara disponible en este dispositivo.'
      )
    } finally { setLoading(false) }
  }

  const stopCamera = () => {
    runningRef.current = false
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop())
      videoRef.current.srcObject = null
    }
    setActive(false)
    setShowOriginal(false)
  }

  const noProfile = !profile

  return (
    <main className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-medium tracking-widest uppercase text-white/30 mb-2">Filtro en tiempo real</p>
          <h2 className="font-display text-3xl font-700 text-white mb-2">
            Cámara con corrección de color
          </h2>
          <p className="text-white/40 text-sm max-w-xl leading-relaxed">
            Apunta la cámara a cualquier objeto. El filtro daltoniza cada frame en tiempo real
            para que los colores sean más distinguibles según tu tipo de visión.
          </p>
        </motion.div>

        {/* Profile selector */}
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="flex items-center gap-2 mb-5 flex-wrap"
        >
          <span className="text-xs text-white/30 mr-1">Perfil:</span>
          {PROFILE_LIST.map(p => {
            const sel = profile === p.id
            return (
              <button
                key={p.id}
                onClick={() => setProfile(p.id)}
                className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
                style={{
                  background: sel ? p.accent : 'rgba(255,255,255,0.05)',
                  color: sel ? '#000' : 'rgba(255,255,255,0.5)',
                  border: sel ? 'none' : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {p.label}
              </button>
            )
          })}
          {noProfile && (
            <span className="text-xs text-white/25 ml-2">← Selecciona un perfil para activar el filtro</span>
          )}
        </motion.div>

        {/* Camera viewport */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}
          className="relative w-full rounded-2xl overflow-hidden bg-black/50"
          style={{
            aspectRatio: '16/9',
            border: profileData
              ? `1px solid rgba(${profileData.accentRgb},0.3)`
              : '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {/* Video always mounted so ref is never null. We use opacity-0 instead of display:none
              to ensure the browser keeps updating the video frames for the canvas. */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${active ? 'opacity-0 pointer-events-none' : 'opacity-0'}`}
          />
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Idle state */}
          {!active && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ background: profileData ? `rgba(${profileData.accentRgb},0.1)` : 'rgba(255,255,255,0.05)', border: `1px solid ${profileData?.accent ?? 'rgba(255,255,255,0.1)'}` }}
              >
                <Camera size={32} style={{ color: profileData?.accent ?? 'rgba(255,255,255,0.3)' }} />
              </div>
              <button
                onClick={startCamera}
                disabled={loading}
                className="px-8 py-3 rounded-xl text-sm font-medium text-black transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50"
                style={{ background: profileData?.accent ?? '#00C896' }}
              >
                {loading ? 'Iniciando...' : 'Activar cámara'}
              </button>
              {noProfile && (
                <p className="text-xs text-white/25">El filtro se aplica al seleccionar un perfil arriba</p>
              )}
            </div>
          )}

          {/* Active overlays */}
          {active && (
            <>
              {/* Filter badge */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    background: showOriginal ? 'rgba(0,0,0,0.6)' : profileData ? `rgba(${profileData.accentRgb},0.9)` : 'rgba(0,0,0,0.6)',
                    color: showOriginal ? 'rgba(255,255,255,0.6)' : '#000',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {showOriginal ? 'Original' : profileData?.label ?? 'Sin filtro'}
                </div>
              </div>

              {/* Controls */}
              <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-3 px-4">
                <button
                  onClick={() => setShowOriginal(o => !o)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white/70 hover:text-white transition-all"
                  style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {showOriginal
                    ? <><Eye size={13} /> Ver filtrado</>
                    : <><EyeOff size={13} /> Ver original</>}
                </button>

                <button
                  onClick={stopCamera}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-white/50 hover:text-white transition-all"
                  style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <StopCircle size={13} /> Detener
                </button>
              </div>
            </>
          )}
        </motion.div>

        {/* Info cards */}
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6"
        >
          {[
            {
              title: 'Daltonización',
              desc: 'Cada frame del video se procesa pixel a pixel: calcula el error de color entre la imagen original y cómo la percibe el ojo daltónico, y desplaza ese error a canales visibles.',
            },
            {
              title: 'Tiempo real',
              desc: 'El filtro corre con requestAnimationFrame a ~30 fps. La imagen se escala a 640 px antes de procesar para mantener el rendimiento.',
            },
            {
              title: 'Cómo usarlo',
              desc: 'Apunta a objetos con colores que normalmente confundes — frutas, semáforos, cables, tejidos. Alterna entre original y filtrado para ver la diferencia.',
            },
          ].map(({ title, desc }) => (
            <div
              key={title}
              className="rounded-xl p-4"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <p className="text-sm font-medium text-white/70 mb-1.5">{title}</p>
              <p className="text-xs text-white/35 leading-relaxed">{desc}</p>
            </div>
          ))}
        </motion.div>

      </div>
    </main>
  )
}
