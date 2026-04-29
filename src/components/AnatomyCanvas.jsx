import { useEffect, useRef, useCallback } from 'react'
import { drawAnatomyToCanvas } from '../utils/anatomyDrawer'
import { applyColorFilter, detectStructureZones, drawTextureOverlay } from '../utils/colorFilters'

export default function AnatomyCanvas({
  drawFn,
  profileId,
  textureMode = false,
  className = '',
  style = {},
  ariaLabel,
}) {
  const ref = useRef(null)

  const render = useCallback(() => {
    const canvas = ref.current
    if (!canvas || !drawFn) return
    drawAnatomyToCanvas(canvas, drawFn)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const W = canvas.width, H = canvas.height

    // Detect zones on original colors BEFORE any filter is applied
    const zones = textureMode
      ? detectStructureZones(ctx.getImageData(0, 0, W, H))
      : null

    if (profileId) {
      const imageData = ctx.getImageData(0, 0, W, H)
      applyColorFilter(imageData, profileId)
      ctx.putImageData(imageData, 0, 0)
    }

    if (zones) drawTextureOverlay(ctx, W, H, zones)
  }, [drawFn, profileId, textureMode])

  useEffect(() => { render() }, [render])

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? 'Ilustración anatómica'}
      className={className}
      style={{ width: '100%', height: 'auto', ...style }}
    />
  )
}
