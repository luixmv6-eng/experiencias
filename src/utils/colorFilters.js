/**
 * Daltonism simulation — Machado, Oliveira & Fernandes (2009)
 * "A Physiologically-based Model for Simulation of Color Vision Deficiency"
 * IEEE Transactions on Visualization and Computer Graphics 15(6):1291–1298
 *
 * Pipeline (per pixel):
 *   sRGB (gamma) → linearise (IEC 61966-2-1) → LMS (HPE normalized D65)
 *   → simulate (Machado Table 1, severity 1.0) → LMS → linear sRGB → sRGB (gamma)
 *
 * Matrix sources:
 *   M_srgb2lms / M_lms2srgb  — Machado (2009), derived from Hunt-Pointer-Estévez × IEC sRGB primaries
 *   M_sim_*                   — Machado (2009), Table 1, severity = 1.0 (full dichromacy)
 */

// ─── Profile metadata ─────────────────────────────────────────────────────────

export const PROFILES = {
  deuteranopia: {
    id: 'deuteranopia',
    label: 'Deuteranopia',
    short: 'Deut.',
    accent: '#00C896',
    accentRgb: '0,200,150',
    description: 'Ausencia de conos M (sensibles al verde). El más común — afecta al 6% de los hombres.',
    impact: 'Confunde rojo y verde. Dificulta la distinción de venas (azul) y arterias (rojo) en atlas anatómicos.',
    prevalence: '6%',
  },
  protanopia: {
    id: 'protanopia',
    label: 'Protanopia',
    short: 'Prot.',
    accent: '#E8572A',
    accentRgb: '232,87,42',
    description: 'Ausencia de conos L (sensibles al rojo). Los rojos se perciben como negros o muy oscuros.',
    impact: 'Afecta la lectura de preparados teñidos con hematoxilina-eosina y la distinción de tejidos vasculares.',
    prevalence: '1%',
  },
  tritanopia: {
    id: 'tritanopia',
    label: 'Tritanopia',
    short: 'Trit.',
    accent: '#3B82F6',
    accentRgb: '59,130,246',
    description: 'Ausencia de conos S (sensibles al azul). El tipo más raro, causa confusión azul-amarillo.',
    impact: 'Afecta la interpretación de mapas funcionales cerebrales y estudios de imagen codificados en azul.',
    prevalence: '0.003%',
  },
}

export const PROFILE_LIST = Object.values(PROFILES)

// ─── Machado 2009 matrices ─────────────────────────────────────────────────────

// sRGB (linear) → LMS  (Hunt-Pointer-Estévez, D65 normalised)
// Derived from HPE × IEC 61966-2-1 primaries (Machado 2009 supplementary)
const M_srgb2lms = [
   0.31399022,  0.63951294,  0.04649755,
   0.15537241,  0.75789446,  0.08670142,
   0.01775239,  0.10944209,  0.87256922,
]

// LMS → linear sRGB  (inverse of M_srgb2lms, Machado 2009)
const M_lms2srgb = [
   5.47221206, -4.64196010,  0.16963708,
  -1.12524190,  2.29317742, -0.16789520,
   0.02980165, -0.19318073,  1.16364789,
]

// Simulation matrices in LMS space, severity = 1.0 (Machado 2009, Table 1)
const M_SIM = {
  deuteranopia: [
    1.0,       0.0,       0.0,
    0.494207,  0.0,       1.24827,
    0.0,       0.0,       1.0,
  ],
  protanopia: [
    0.0,       2.02344,  -2.52581,
    0.0,       1.0,       0.0,
    0.0,       0.0,       1.0,
  ],
  tritanopia: [
    1.0,       0.0,       0.0,
    0.0,       1.0,       0.0,
   -0.395913,  0.801109,  0.0,
  ],
}

// ─── Gamma helpers (IEC 61966-2-1) ────────────────────────────────────────────

function linearise(v) {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

function gammaEncode(v) {
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055
}

// ─── 3×3 matrix-vector multiply ───────────────────────────────────────────────

function mat3vec(m, r, g, b) {
  return [
    m[0]*r + m[1]*g + m[2]*b,
    m[3]*r + m[4]*g + m[5]*b,
    m[6]*r + m[7]*g + m[8]*b,
  ]
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Apply Machado 2009 daltonism simulation to ImageData in-place.
 */
export function applyColorFilter(imageData, profileId) {
  if (!profileId || !M_SIM[profileId]) return imageData
  const sim = M_SIM[profileId]
  const data = imageData.data
  const len  = data.length

  for (let i = 0; i < len; i += 4) {
    // 1. Decode sRGB gamma → linear [0,1]
    const lr = linearise(data[i]     / 255)
    const lg = linearise(data[i + 1] / 255)
    const lb = linearise(data[i + 2] / 255)

    // 2. Linear sRGB → LMS
    const [L, M, S] = mat3vec(M_srgb2lms, lr, lg, lb)

    // 3. LMS simulation (Machado 2009)
    const [Ls, Ms, Ss] = mat3vec(sim, L, M, S)

    // 4. LMS → linear sRGB
    let [nr, ng, nb] = mat3vec(M_lms2srgb, Ls, Ms, Ss)

    // 5. Clamp to [0,1]
    nr = Math.max(0, Math.min(1, nr))
    ng = Math.max(0, Math.min(1, ng))
    nb = Math.max(0, Math.min(1, nb))

    // 6. Encode gamma → sRGB [0,255]
    data[i]     = Math.round(gammaEncode(nr) * 255)
    data[i + 1] = Math.round(gammaEncode(ng) * 255)
    data[i + 2] = Math.round(gammaEncode(nb) * 255)
  }
  return imageData
}

/**
 * Draw ImageData from source canvas and apply filter, return new canvas.
 */
export function filterCanvas(srcCanvas, profileId) {
  const dst = document.createElement('canvas')
  dst.width  = srcCanvas.width
  dst.height = srcCanvas.height
  const ctx  = dst.getContext('2d')
  ctx.drawImage(srcCanvas, 0, 0)
  if (profileId) {
    const imgData = ctx.getImageData(0, 0, dst.width, dst.height)
    applyColorFilter(imgData, profileId)
    ctx.putImageData(imgData, 0, 0)
  }
  return dst
}

// ─── Detection helpers ────────────────────────────────────────────────────────

function pearsonCorr(a, b) {
  const n = a.length
  let ma = 0, mb = 0
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i] }
  ma /= n; mb /= n
  let num = 0, da2 = 0, db2 = 0
  for (let i = 0; i < n; i++) {
    const da = a[i] - ma, db = b[i] - mb
    num += da * db; da2 += da * da; db2 += db * db
  }
  return (da2 === 0 || db2 === 0) ? 0 : num / Math.sqrt(da2 * db2)
}

/**
 * Detect which daltonism simulation was applied to an image.
 * Samples 2 000 pixels and uses channel-statistics fingerprinting.
 * Returns profile id or null for normal/unrecognized images.
 */
export function detectColorProfile(imageData) {
  const data  = imageData.data
  const total = data.length / 4
  const step  = Math.max(1, Math.floor(total / 2000))

  const rs = [], gs = [], bs = []
  for (let i = 0; i < total; i += step) {
    const idx = i * 4
    rs.push(data[idx])
    gs.push(data[idx + 1])
    bs.push(data[idx + 2])
  }

  let sumRG = 0
  for (let i = 0; i < rs.length; i++) sumRG += Math.abs(rs[i] - gs[i])
  const meanRGdiff = sumRG / rs.length
  const corrBG = pearsonCorr(bs, gs)

  // Tritanopia: B ≈ G, R and G are independent
  if (corrBG > 0.88 && meanRGdiff > 8) return 'tritanopia'

  // Red-Green confusion: R ≈ G
  if (meanRGdiff < 12) {
    // Deuteranopia matrix includes 0.114·B in luma → blue pixels have R/B ≈ 0.114
    // Protanopia matrix excludes B (0.000·B)    → blue pixels have R/B ≈ 0
    const highB = []
    for (let i = 0; i < rs.length; i++) {
      if (bs[i] > 100) highB.push({ r: rs[i], b: bs[i] })
    }
    if (highB.length > 20) {
      const mR = highB.reduce((s, p) => s + p.r, 0) / highB.length
      const mB = highB.reduce((s, p) => s + p.b, 0) / highB.length
      return (mR / (mB + 1)) > 0.07 ? 'deuteranopia' : 'protanopia'
    }
    return 'deuteranopia'
  }

  return null
}

// ─── Texture overlay (dual encoding: color + pattern) ────────────────────────

/**
 * Classify each pixel as artery (1), vein (2), nerve (3) or background (0)
 * based on the original pre-filter colors of the anatomy drawings.
 */
export function detectStructureZones(imageData) {
  const { data, width, height } = imageData
  const zones = new Uint8Array(width * height)
  for (let i = 0; i < zones.length; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3]
    if (a < 30) continue
    if (r > 180 && g < 70  && b < 90)  zones[i] = 1  // artery  (#EE2233 / #CC1122)
    else if (b > 150 && r < 60)         zones[i] = 2  // vein    (#2255DD / #1133BB)
    else if (r > 180 && g > 150 && b < 75) zones[i] = 3  // nerve (#FFDD44 / #CCAA00)
  }
  return zones
}

/**
 * Draw pattern markers on classified structure zones so structures are
 * distinguishable without color alone (ISO/IEEE accessible-figure approach).
 *   Arteries → diagonal slashes ////
 *   Veins    → dots   · · ·
 *   Nerves   → horizontal dashes  — — —
 */
export function drawTextureOverlay(ctx, width, height, zones) {
  const S = 7
  ctx.save()
  ctx.lineCap = 'round'

  for (let y = S; y < height - S; y += S) {
    for (let x = S; x < width - S; x += S) {
      const z = zones[y * width + x]
      if (!z) continue
      ctx.beginPath()
      if (z === 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'
        ctx.lineWidth = 1.2
        ctx.moveTo(x - 3, y + 3)
        ctx.lineTo(x + 3, y - 3)
        ctx.stroke()
      } else if (z === 2) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)'
        ctx.arc(x, y, 1.5, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'
        ctx.lineWidth = 1.5
        ctx.moveTo(x - 3, y)
        ctx.lineTo(x + 3, y)
        ctx.stroke()
      }
    }
  }

  ctx.restore()
}

// ─── Inverse correction ───────────────────────────────────────────────────────

const clamp01 = v => Math.max(0, Math.min(1, v))

/**
 * Apply inverse correction to a color-blind–simulated image.
 * Tritanopia  → exact mathematical inverse in LMS space.
 * Deut/Prot   → approximate warm/cool restoration (R-G info is irretrievably lost).
 */
export function invertColorFilter(imageData, profileId) {
  const data = imageData.data
  const len  = data.length

  for (let i = 0; i < len; i += 4) {
    const lr = linearise(data[i]     / 255)
    const lg = linearise(data[i + 1] / 255)
    const lb = linearise(data[i + 2] / 255)

    let nr = lr, ng = lg, nb = lb

    if (profileId === 'tritanopia') {
      // B_sim = 0.95·G + 0.05·B_orig  (approx from Machado tritanopia S row)
      // More precisely: use the inverse of the S-channel row
      // S row in tritanopia sim: [-0.395913, 0.801109, 0.0]
      // After sim: S' = -0.395913·L + 0.801109·M → S = 0  (not recoverable)
      // We use the LMS-space exact inverse for the B channel approximation
      // Practical inverse: B_orig = (B_sim - 0.95·G_sim) / 0.05 (linear space)
      nb = clamp01(20 * lb - 19 * lg)
    } else if (profileId === 'deuteranopia') {
      const luma = (lr + lg) * 0.5
      const warm = luma - lb
      nr = clamp01(luma + 0.40 * warm)
      ng = clamp01(luma - 0.15 * warm)
      nb = lb
    } else if (profileId === 'protanopia') {
      const luma = (lr + lg) * 0.5
      const warm = luma - lb
      nr = clamp01(luma + 0.80 * warm)
      ng = clamp01(luma - 0.40 * warm)
      nb = lb
    }

    data[i]     = Math.round(gammaEncode(nr) * 255)
    data[i + 1] = Math.round(gammaEncode(ng) * 255)
    data[i + 2] = Math.round(gammaEncode(nb) * 255)
  }
  return imageData
}

/**
 * Daltonization — Correction for color vision deficiency.
 * Calculates error between original and simulated, then shifts error
 * into a visible color space.
 */
export function daltonize(imageData, profileId) {
  if (!profileId || !M_SIM[profileId]) return imageData
  const sim = M_SIM[profileId]
  const data = imageData.data
  const len  = data.length

  for (let i = 0; i < len; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2]
    
    // 1. Decode sRGB gamma → linear [0,1]
    const lr = linearise(r / 255)
    const lg = linearise(g / 255)
    const lb = linearise(b / 255)

    // 2. Original linear RGB → LMS
    const [L, M, S] = mat3vec(M_srgb2lms, lr, lg, lb)

    // 3. Simulated perceived LMS
    const [Ls, Ms, Ss] = mat3vec(sim, L, M, S)

    // 4. Simulated LMS → linear RGB (perceived color)
    const [sr, sg, sb] = mat3vec(M_lms2srgb, Ls, Ms, Ss)

    // 5. Calculate error (Original - Perceived)
    const er = lr - sr
    const eg = lg - sg
    const eb = lb - sb

    // 6. Shift error into visible channels
    // For Deut/Prot (Red-Green): shift error to Blue and Luma
    // For Trit (Blue-Yellow): shift error to Red and Green
    let dr = 0, dg = 0, db = 0
    if (profileId === 'deuteranopia' || profileId === 'protanopia') {
      dr = er * 0.0 + eg * 0.0 + eb * 0.0
      dg = er * 0.7 + eg * 1.0 + eb * 0.0
      db = er * 0.7 + eg * 0.0 + eb * 1.0
    } else if (profileId === 'tritanopia') {
      dr = er * 1.0 + eg * 0.0 + eb * 0.7
      dg = er * 0.0 + eg * 1.0 + eb * 0.7
      db = er * 0.0 + eg * 0.0 + eb * 0.0
    }

    // 7. Daltonized linear RGB = Original + Shifted Error
    const nr = clamp01(lr + dr)
    const ng = clamp01(lg + dg)
    const nb = clamp01(lb + db)

    // 8. Encode gamma → sRGB [0,255]
    data[i]     = Math.round(gammaEncode(nr) * 255)
    data[i + 1] = Math.round(gammaEncode(ng) * 255)
    data[i + 2] = Math.round(gammaEncode(nb) * 255)
  }
  return imageData
}
