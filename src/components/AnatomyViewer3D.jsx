import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, RefreshCw, Pause, Play } from 'lucide-react'
import { W, H } from '../utils/anatomyDrawer'
import { applyColorFilter } from '../utils/colorFilters'

// ─── Render anatomy to an offscreen canvas ────────────────────────────────────

function drawToCanvas(item, profile) {
  const canvas = document.createElement('canvas')
  canvas.width  = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  item.draw(ctx)
  if (profile) {
    const d = ctx.getImageData(0, 0, W, H)
    applyColorFilter(d, profile)
    ctx.putImageData(d, 0, 0)
  }
  return canvas
}

// ─── Canvas-texture text label ────────────────────────────────────────────────

function makeLabel(THREE, text, color) {
  const c = document.createElement('canvas')
  c.width = 400; c.height = 56
  const ctx = c.getContext('2d')
  ctx.fillStyle = color
  ctx.font = '600 24px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 200, 28)
  const tex = new THREE.CanvasTexture(c)
  const geo = new THREE.PlaneGeometry(2.1, 0.3)
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  return new THREE.Mesh(geo, mat)
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AnatomyViewer3D({ item, profile, profileData, onClose }) {
  const mountRef    = useRef(null)
  const controlsRef = useRef(null)
  const [loading,    setLoading]    = useState(true)
  const [autoRotate, setAutoRotate] = useState(true)

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Build Three.js scene
  useEffect(() => {
    let cancelled = false
    const mount   = mountRef.current
    if (!mount) return

    ;(async () => {
      // Dynamic import — Three.js only loads when the viewer opens
      const THREE = await import('three')
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
      if (cancelled) return

      setLoading(false)

      const W3 = mount.clientWidth
      const H3 = mount.clientHeight
      const hasDual = !!(profile && profileData)
      const cardAspect = W / H           // ≈ 1.46
      const cardW = cardAspect * 2.6
      const cardH = 2.6
      const cardD = 0.065
      const gap   = 0.28
      const accentHex = profileData?.accent ?? '#00C896'
      const accentInt = parseInt(accentHex.replace('#', ''), 16)

      // ── Scene
      const scene = new THREE.Scene()
      scene.background = new THREE.Color(0x050A0F)
      scene.fog = new THREE.FogExp2(0x050A0F, 0.038)

      // ── Camera
      const camera = new THREE.PerspectiveCamera(46, W3 / H3, 0.1, 200)
      camera.position.set(0, 0.4, hasDual ? 10.2 : 6.4)

      // ── Renderer
      const renderer = new THREE.WebGLRenderer({ antialias: true })
      renderer.setSize(W3, H3)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      mount.appendChild(renderer.domElement)

      // ── Controls
      const controls = new OrbitControls(camera, renderer.domElement)
      controls.enableDamping    = true
      controls.dampingFactor    = 0.06
      controls.autoRotate       = true
      controls.autoRotateSpeed  = 0.45
      controls.minDistance      = 3.5
      controls.maxDistance      = 18
      controls.maxPolarAngle    = Math.PI * 0.78
      controlsRef.current       = controls

      // ── Card factory
      function buildCard(drawCanvas, xOff, labelText, labelColor) {
        const tex = new THREE.CanvasTexture(drawCanvas)
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy  = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)

        const geo = new THREE.BoxGeometry(cardW, cardH, cardD)

        const frontMat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.22,
          metalness: 0.06,
        })
        const backMat = new THREE.MeshStandardMaterial({
          color: 0x0B1620,
          roughness: 0.9,
        })
        const edgeMat = new THREE.MeshStandardMaterial({
          color:             accentInt,
          emissive:          accentInt,
          emissiveIntensity: 0.55,
          roughness:         0.4,
        })
        // BoxGeometry face order: +X, -X, +Y, -Y, +Z(front), -Z(back)
        const card = new THREE.Mesh(geo, [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat])
        card.castShadow    = true
        card.receiveShadow = true

        // Glow halo behind front face
        const haloGeo = new THREE.PlaneGeometry(cardW + 0.18, cardH + 0.18)
        const haloMat = new THREE.MeshBasicMaterial({
          color: accentInt, transparent: true, opacity: 0.06,
          side: THREE.DoubleSide, depthWrite: false,
        })
        const halo = new THREE.Mesh(haloGeo, haloMat)
        halo.position.z = -cardD / 2 - 0.02

        // Floating label
        const lbl = makeLabel(THREE, labelText, labelColor)
        lbl.position.y = -cardH / 2 - 0.28
        lbl.position.z = cardD / 2 + 0.01

        const grp = new THREE.Group()
        grp.add(card, halo, lbl)
        grp.position.x = xOff
        scene.add(grp)
        return grp
      }

      const xOff = hasDual ? -(cardW / 2 + gap / 2) : 0
      buildCard(drawToCanvas(item, null), xOff, 'Original', 'rgba(255,255,255,0.62)')
      if (hasDual) {
        buildCard(
          drawToCanvas(item, profile),
          cardW / 2 + gap / 2,
          profileData.label,
          accentHex,
        )
      }

      // ── Particles
      const pCount = 200
      const pPos   = new Float32Array(pCount * 3)
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3]     = (Math.random() - 0.5) * 32
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 18
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3
      }
      const pGeo = new THREE.BufferGeometry()
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
      scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({
        color: accentInt, size: 0.055, transparent: true, opacity: 0.42, sizeAttenuation: true,
      })))

      // ── Grid floor
      const grid = new THREE.GridHelper(36, 44, 0x0A2020, 0x090F14)
      grid.position.y = -4
      scene.add(grid)

      // ── Lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.55))

      const key = new THREE.DirectionalLight(0xffffff, 1.1)
      key.position.set(5, 8, 6)
      key.castShadow = true
      key.shadow.mapSize.set(1024, 1024)
      scene.add(key)

      const fill = new THREE.DirectionalLight(accentInt, 0.5)
      fill.position.set(-5, -2, 4)
      scene.add(fill)

      const rim = new THREE.DirectionalLight(0xffffff, 0.22)
      rim.position.set(0, -5, -5)
      scene.add(rim)

      // ── Resize
      const onResize = () => {
        const nw = mount.clientWidth
        const nh = mount.clientHeight
        camera.aspect = nw / nh
        camera.updateProjectionMatrix()
        renderer.setSize(nw, nh)
      }
      window.addEventListener('resize', onResize)

      // ── Animation loop
      const clock = new THREE.Clock()
      let raf
      const animate = () => {
        raf = requestAnimationFrame(animate)
        const t = clock.getElapsedTime()
        // Subtle floating on groups
        scene.children.forEach(child => {
          if (child.isGroup) {
            child.position.y = Math.sin(t * 0.5 + child.position.x * 0.3) * 0.07
          }
        })
        controls.update()
        renderer.render(scene, camera)
      }
      animate()

      // ── Store cleanup
      controlsRef.current = {
        controls,
        reset:   () => { camera.position.set(0, 0.4, hasDual ? 10.2 : 6.4); controls.reset() },
        cleanup: () => {
          cancelAnimationFrame(raf)
          window.removeEventListener('resize', onResize)
          controls.dispose()
          renderer.dispose()
          if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
        },
      }
    })()

    return () => {
      cancelled = true
      controlsRef.current?.cleanup?.()
      controlsRef.current = null
    }
  }, [item, profile, profileData])

  // Sync autoRotate without rebuilding scene
  useEffect(() => {
    if (controlsRef.current?.controls) {
      controlsRef.current.controls.autoRotate = autoRotate
    }
  }, [autoRotate])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: '#050A0F' }}
      role="dialog"
      aria-label={`Visor 3D — ${item.label}`}
    >
      {/* Top HUD */}
      <div
        className="absolute top-0 left-0 right-0 z-10 flex items-start justify-between px-5 py-4 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(5,10,15,0.92) 0%, transparent 100%)' }}
      >
        <div className="pointer-events-auto">
          <p className="text-[10px] text-white/30 uppercase tracking-widest font-medium mb-0.5">
            {item.region} · {item.type}
          </p>
          <h3 className="font-display text-xl font-600 text-white leading-tight">{item.label}</h3>
          {profileData && (
            <p className="text-xs mt-1" style={{ color: profileData.accent }}>
              Comparando: Original ↔ {profileData.label}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setAutoRotate(a => !a)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-white/50 hover:text-white transition-all"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            aria-label={autoRotate ? 'Pausar rotación' : 'Reanudar rotación'}
          >
            {autoRotate ? <Pause size={12} /> : <Play size={12} />}
            {autoRotate ? 'Pausar' : 'Rotar'}
          </button>
          <button
            onClick={() => controlsRef.current?.reset?.()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-white/50 hover:text-white transition-all"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            aria-label="Restablecer cámara"
          >
            <RefreshCw size={12} /> Reset
          </button>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white/50 hover:text-white transition-all"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
            aria-label="Cerrar visor 3D"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Three.js mount */}
      <div ref={mountRef} className="w-full h-full" style={{ cursor: 'grab' }} />

      {/* Loading overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: '#050A0F' }}
          >
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-8 h-8 rounded-full border-2 animate-spin"
                style={{ borderColor: profileData?.accent ?? '#00C896', borderTopColor: 'transparent' }}
              />
              <p className="text-xs text-white/40">Cargando visor 3D…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom hint */}
      {!loading && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-none">
          <p className="text-[11px] text-white/18 text-center select-none">
            Arrastra para rotar · Rueda del ratón para zoom · Doble clic para centrar
          </p>
        </div>
      )}

      {/* Clinical note strip */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="absolute bottom-10 left-0 right-0 flex justify-center pointer-events-none px-6"
        >
          <div
            className="max-w-lg px-4 py-2.5 rounded-xl text-[11px] text-white/35 text-center leading-relaxed"
            style={{ background: 'rgba(5,10,15,0.75)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(8px)' }}
          >
            <span className="font-medium text-white/50">Nota: </span>{item.clinicalNote}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
