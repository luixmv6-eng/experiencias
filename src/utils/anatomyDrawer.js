/**
 * High-fidelity procedural anatomy illustrations.
 * Each function renders a clinically accurate schematic of the named structure
 * using layered Canvas 2D strokes that respond meaningfully to daltonism filters.
 *
 * Colour legend (important for simulation impact):
 *   Arteries  → rich crimson / scarlet   (#EE2233, #CC1122)
 *   Veins     → deep cobalt / royal blue (#2255DD, #1133BB)
 *   Nerves    → golden amber / yellow    (#CCAA00, #FFDD44)
 *   Lymph     → pale lime                (#88CC66)
 *   Muscle    → warm rose/pink           (#AA5566, #CC7788)
 *   Fat/Conn. → pale amber               (#AA8833, #CCBB55)
 */

export const W = 380
export const H = 260

// ─── Shared helpers ────────────────────────────────────────────────────────────

function bg(ctx) {
  ctx.clearRect(0, 0, W, H)
  const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, W * 0.75)
  g.addColorStop(0, '#0E1B24')
  g.addColorStop(1, '#060D12')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.025)'
  ctx.lineWidth = 0.5
  for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
  for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
}

// Vessel rendered with outer-glow, wall colour, lumen highlight
function vessel(ctx, path, outerW, wallCol, lumW, lumCol, glowCol, dashed) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (dashed) ctx.setLineDash(dashed)
  // Glow
  ctx.shadowColor = glowCol; ctx.shadowBlur = 14
  ctx.strokeStyle = wallCol; ctx.lineWidth = outerW; path()
  // Wall
  ctx.shadowBlur = 0
  ctx.strokeStyle = wallCol; ctx.lineWidth = outerW - 4; path()
  // Lumen highlight
  ctx.strokeStyle = lumCol; ctx.lineWidth = lumW; path()
  ctx.setLineDash([])
  ctx.restore()
}

// Label with optional connector line
function label(ctx, text, x, y, col, size = 10) {
  ctx.save()
  ctx.font = `500 ${size}px DM Sans`
  ctx.fillStyle = col
  ctx.fillText(text, x, y)
  ctx.restore()
}

// Small cross-section circle inset for vessels
function xsection(ctx, cx, cy, r, outer, mid, inner) {
  ctx.save()
  // adventitia
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = outer; ctx.fill()
  // media
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2)
  ctx.fillStyle = mid; ctx.fill()
  // intima + lumen
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2)
  ctx.fillStyle = inner; ctx.fill()
  // border
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 0.5
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
  ctx.restore()
}

// ─── ARTERIAS ──────────────────────────────────────────────────────────────────

export function drawCarotid(ctx) {
  bg(ctx)
  ctx.save()

  // Surrounding neck muscles (sternocleidomastoid — warm rose) — context tissue
  ctx.strokeStyle = 'rgba(180,90,100,0.18)'; ctx.lineWidth = 32; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(78, 260); ctx.bezierCurveTo(80, 160, 95, 80, 88, 0); ctx.stroke()

  // Common carotid — 3-layer vessel
  const ccPath = () => { ctx.beginPath(); ctx.moveTo(92, 258); ctx.bezierCurveTo(88, 165, 105, 95, 98, 18) }
  vessel(ctx, ccPath, 20, '#BB1020', 5, '#FF7788', '#FF4455')

  // Carotid sinus bulge
  ctx.save()
  ctx.shadowColor = '#FF3344'; ctx.shadowBlur = 10
  ctx.fillStyle = '#CC1122'
  ctx.beginPath()
  ctx.ellipse(100, 78, 14, 10, -0.25, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#FF6677'
  ctx.beginPath()
  ctx.ellipse(97, 74, 6, 4, -0.25, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Internal carotid (more medial, continues up)
  const icaPath = () => { ctx.beginPath(); ctx.moveTo(98, 75); ctx.bezierCurveTo(93, 48, 88, 28, 82, 8) }
  vessel(ctx, icaPath, 14, '#CC1122', 3, '#FF6677', '#FF4455')

  // External carotid (lateral branches)
  const ecaPath = () => { ctx.beginPath(); ctx.moveTo(98, 75); ctx.bezierCurveTo(130, 58, 195, 42, 245, 28) }
  vessel(ctx, ecaPath, 12, '#CC1122', 3, '#FF6677', '#FF3344')

  // Superior thyroid artery
  const stPath = () => { ctx.beginPath(); ctx.moveTo(100, 95); ctx.quadraticCurveTo(65, 92, 42, 105) }
  vessel(ctx, stPath, 8, '#CC1122', 2, '#FF6677', '#FF3344')

  // Lingual artery
  const lingPath = () => { ctx.beginPath(); ctx.moveTo(113, 68); ctx.quadraticCurveTo(145, 50, 165, 35) }
  vessel(ctx, lingPath, 7, '#CC1122', 2, '#FF6677', '#FF3344')

  // Facial artery
  const facPath = () => { ctx.beginPath(); ctx.moveTo(145, 52); ctx.bezierCurveTo(175, 40, 205, 32, 235, 22) }
  vessel(ctx, facPath, 6, '#CC1122', 1, '#FF6677', '#FF3344')

  // Connective tissue / adventitia strands (yellow-ish)
  ctx.strokeStyle = 'rgba(200,185,70,0.28)'; ctx.lineWidth = 1; ctx.setLineDash([3, 6])
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(88 + i * 3, 255 - i * 35); ctx.lineTo(118 + i * 4, 255 - i * 32); ctx.stroke()
  }
  ctx.setLineDash([])

  // Vagus nerve alongside (yellow)
  const vagPath = () => { ctx.beginPath(); ctx.moveTo(108, 258); ctx.bezierCurveTo(112, 165, 122, 95, 114, 18) }
  ctx.save()
  ctx.strokeStyle = '#AA8800'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([5, 4])
  vagPath(); ctx.stroke()
  ctx.strokeStyle = '#FFDD44'; ctx.lineWidth = 1.5
  vagPath(); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Internal jugular vein (blue, for comparison)
  const ijvPath = () => { ctx.beginPath(); ctx.moveTo(120, 258); ctx.bezierCurveTo(125, 165, 138, 95, 130, 18) }
  ctx.save()
  ctx.shadowColor = '#2255DD'; ctx.shadowBlur = 8
  ctx.strokeStyle = '#1133BB'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ijvPath(); ctx.stroke()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#4466DD'; ctx.lineWidth = 9; ijvPath(); ctx.stroke()
  ctx.strokeStyle = '#5577FF'; ctx.lineWidth = 3; ijvPath(); ctx.stroke()
  ctx.restore()

  // Cross-section inset
  xsection(ctx, 342, 36, 22, '#996622', '#BB2233', '#FF6677')
  label(ctx, 'corte T.', 325, 68, 'rgba(255,255,255,0.3)', 9)

  // Labels
  label(ctx, 'a. carótida común', 130, 168, 'rgba(255,80,100,0.85)', 10)
  label(ctx, 'seno carotídeo', 114, 88, 'rgba(255,80,100,0.6)', 9)
  label(ctx, 'a. carótida int.', 30, 42, 'rgba(255,80,100,0.6)', 9)
  label(ctx, 'a. carótida ext.', 198, 20, 'rgba(255,80,100,0.6)', 9)
  label(ctx, 'v. yugular int.', 140, 205, 'rgba(80,120,255,0.6)', 9)
  label(ctx, 'n. vago', 155, 58, 'rgba(255,220,50,0.55)', 9)

  ctx.restore()
}

export function drawFemoral(ctx) {
  bg(ctx)
  ctx.save()

  // Femoral triangle outline (Scarpa's triangle — faint white)
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1; ctx.setLineDash([4, 5])
  ctx.beginPath(); ctx.moveTo(130, 20); ctx.lineTo(240, 20); ctx.lineTo(185, 140); ctx.closePath(); ctx.stroke()
  ctx.setLineDash([])

  // Femoral nerve (medial — yellow/gold)
  const fnPath = () => { ctx.beginPath(); ctx.moveTo(152, 10); ctx.bezierCurveTo(150, 60, 148, 110, 142, 185) }
  ctx.save()
  ctx.strokeStyle = '#AA8800'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([5, 4])
  fnPath(); ctx.stroke()
  ctx.strokeStyle = '#FFDD44'; ctx.lineWidth = 2; fnPath(); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Great saphenous vein (lateral — blue)
  const gsvPath = () => { ctx.beginPath(); ctx.moveTo(218, 10); ctx.bezierCurveTo(220, 70, 222, 140, 225, 255) }
  ctx.save()
  ctx.shadowColor = '#2255DD'; ctx.shadowBlur = 8
  ctx.strokeStyle = '#1133BB'; ctx.lineWidth = 11; ctx.lineCap = 'round'; gsvPath(); ctx.stroke()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#3355CC'; ctx.lineWidth = 8; gsvPath(); ctx.stroke()
  ctx.strokeStyle = '#5577EE'; ctx.lineWidth = 3; gsvPath(); ctx.stroke()
  ctx.restore()

  // Main femoral artery
  const famPath = () => { ctx.beginPath(); ctx.moveTo(185, 10); ctx.bezierCurveTo(183, 75, 178, 155, 180, 255) }
  vessel(ctx, famPath, 22, '#BB1111', 5, '#FF6666', '#FF3333')

  // Deep femoral (profunda femoris)
  const dfPath = () => { ctx.beginPath(); ctx.moveTo(178, 110); ctx.bezierCurveTo(220, 100, 268, 115, 310, 138) }
  vessel(ctx, dfPath, 13, '#CC1111', 3, '#FF5555', '#FF3333')

  // Perforating branches (3)
  const perfBranches = [
    [183, 130, 220, 128, 248, 130],
    [182, 158, 218, 160, 250, 162],
    [181, 186, 215, 192, 248, 196],
  ]
  perfBranches.forEach(([x1, y1, cx, cy, x2, y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2) }
    vessel(ctx, p, 8, '#CC2222', 2, '#FF5555', '#FF2222')
  })

  // Descending genicular artery
  const dkPath = () => { ctx.beginPath(); ctx.moveTo(179, 220); ctx.quadraticCurveTo(205, 228, 225, 250) }
  vessel(ctx, dkPath, 7, '#CC2222', 1, '#FF5555', '#FF2222')

  // Fascia lata (faint border)
  ctx.strokeStyle = 'rgba(200,180,80,0.15)'; ctx.lineWidth = 1; ctx.setLineDash([6, 8])
  ctx.beginPath(); ctx.moveTo(120, 0); ctx.bezierCurveTo(100, 60, 95, 160, 110, 260); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(270, 0); ctx.bezierCurveTo(290, 60, 295, 160, 280, 260); ctx.stroke()
  ctx.setLineDash([])

  // Cross-section inset
  xsection(ctx, 348, 42, 20, '#996622', '#BB2233', '#FF6666')
  label(ctx, 'corte T.', 332, 70, 'rgba(255,255,255,0.3)', 9)

  // Labels
  label(ctx, 'a. femoral', 55, 75, 'rgba(255,90,90,0.85)', 10)
  label(ctx, 'a. femoral profunda', 200, 90, 'rgba(255,90,90,0.65)', 9)
  label(ctx, 'n. femoral', 100, 30, 'rgba(255,220,50,0.65)', 9)
  label(ctx, 'v. safena magna', 230, 38, 'rgba(80,120,255,0.65)', 9)
  label(ctx, 'triángulo femoral', 160, 55, 'rgba(255,255,255,0.2)', 9)

  ctx.restore()
}

export function drawPulmonary(ctx) {
  bg(ctx)
  ctx.save()

  // Cardiac silhouette (dotted outline)
  ctx.strokeStyle = 'rgba(200,150,150,0.12)'; ctx.lineWidth = 1; ctx.setLineDash([5, 6])
  ctx.beginPath()
  ctx.moveTo(155, 255)
  ctx.bezierCurveTo(80, 230, 70, 175, 90, 130)
  ctx.bezierCurveTo(100, 105, 115, 95, 135, 90)
  ctx.bezierCurveTo(155, 85, 175, 80, 192, 85)
  ctx.bezierCurveTo(225, 90, 245, 120, 250, 150)
  ctx.bezierCurveTo(260, 200, 245, 240, 210, 255)
  ctx.closePath(); ctx.stroke()
  ctx.setLineDash([])

  // Right ventricle origin label (faint)
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.font = '9px DM Sans'
  ctx.fillText('VD', 168, 242)

  // Main pulmonary trunk — rises from RV
  const ptPath = () => { ctx.beginPath(); ctx.moveTo(185, 245); ctx.bezierCurveTo(186, 185, 182, 140, 180, 88) }
  vessel(ctx, ptPath, 26, '#CC1133', 6, '#FF7788', '#FF2244')

  // Left main branch
  const lmPath = () => { ctx.beginPath(); ctx.moveTo(180, 88); ctx.bezierCurveTo(148, 72, 92, 65, 58, 80) }
  vessel(ctx, lmPath, 18, '#DD1133', 4, '#FF6677', '#FF2244')

  // Right main branch
  const rmPath = () => { ctx.beginPath(); ctx.moveTo(180, 88); ctx.bezierCurveTo(210, 72, 258, 64, 310, 78) }
  vessel(ctx, rmPath, 18, '#DD1133', 4, '#FF6677', '#FF2244')

  // Left upper lobar
  const lluPath = () => { ctx.beginPath(); ctx.moveTo(58, 80); ctx.bezierCurveTo(38, 60, 22, 42, 16, 22) }
  vessel(ctx, lluPath, 11, '#CC1133', 3, '#FF6677', '#FF2244')

  // Left lower lobar
  const lllPath = () => { ctx.beginPath(); ctx.moveTo(58, 80); ctx.bezierCurveTo(45, 105, 35, 125, 28, 150) }
  vessel(ctx, lllPath, 10, '#CC1133', 2, '#FF6677', '#FF2244')

  // Right upper lobar
  const rluPath = () => { ctx.beginPath(); ctx.moveTo(310, 78); ctx.bezierCurveTo(328, 58, 345, 40, 355, 20) }
  vessel(ctx, rluPath, 11, '#CC1133', 3, '#FF6677', '#FF2244')

  // Right middle lobar
  const rlmPath = () => { ctx.beginPath(); ctx.moveTo(310, 78); ctx.bezierCurveTo(325, 88, 338, 100, 355, 110) }
  vessel(ctx, rlmPath, 9, '#CC1133', 2, '#FF6677', '#FF2244')

  // Right lower lobar
  const rllPath = () => { ctx.beginPath(); ctx.moveTo(310, 78); ctx.bezierCurveTo(322, 110, 335, 135, 340, 160) }
  vessel(ctx, rllPath, 10, '#CC1133', 2, '#FF6677', '#FF2244')

  // Tertiary branches (left)
  const lTert = [[16, 22, 10, 12, 8, 5], [28, 150, 18, 162, 12, 178]]
  lTert.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 6, '#CC1133', 1, '#FF6677', '#FF2244')
  })

  // Tertiary branches (right)
  const rTert = [[355, 20, 362, 12, 368, 5], [340, 160, 350, 172, 358, 185]]
  rTert.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 6, '#CC1133', 1, '#FF6677', '#FF2244')
  })

  // Pulmonary valve (dotted circle)
  ctx.strokeStyle = 'rgba(255,120,140,0.3)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.arc(181, 200, 18, 0, Math.PI * 2); ctx.stroke()
  ctx.setLineDash([])

  // Labels
  label(ctx, 'tronco pulmonar', 192, 168, 'rgba(255,80,100,0.85)', 10)
  label(ctx, 'a. pulm. izquierda', 46, 58, 'rgba(255,80,100,0.65)', 9)
  label(ctx, 'a. pulm. derecha', 245, 58, 'rgba(255,80,100,0.65)', 9)
  label(ctx, 'lóbulo superior', 14, 48, 'rgba(255,100,120,0.45)', 8)
  label(ctx, 'lóbulo superior', 326, 48, 'rgba(255,100,120,0.45)', 8)
  label(ctx, 'válvula pulmonar', 200, 200, 'rgba(255,150,170,0.35)', 8)

  ctx.restore()
}

// ─── VENAS ────────────────────────────────────────────────────────────────────

export function drawVenaCava(ctx) {
  bg(ctx)
  ctx.save()

  // Right atrium silhouette (faint)
  ctx.strokeStyle = 'rgba(180,150,150,0.1)'; ctx.lineWidth = 1; ctx.setLineDash([4, 5])
  ctx.beginPath(); ctx.ellipse(190, 130, 28, 22, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.font = '9px DM Sans'; ctx.fillText('AD', 182, 134)

  // VCS — superior vena cava
  const vcsPath = () => { ctx.beginPath(); ctx.moveTo(188, 10); ctx.bezierCurveTo(187, 52, 186, 80, 185, 108) }
  vessel(ctx, vcsPath, 22, '#1133BB', 5, '#6688FF', '#3366FF')

  // VCI — inferior vena cava
  const vciPath = () => { ctx.beginPath(); ctx.moveTo(185, 152); ctx.bezierCurveTo(184, 185, 182, 215, 183, 255) }
  vessel(ctx, vciPath, 24, '#1133BB', 5, '#5577EE', '#3366FF')

  // Brachiocephalic veins
  const bcL = () => { ctx.beginPath(); ctx.moveTo(188, 22); ctx.bezierCurveTo(158, 18, 115, 22, 80, 38) }
  const bcR = () => { ctx.beginPath(); ctx.moveTo(188, 22); ctx.bezierCurveTo(218, 18, 252, 22, 282, 38) }
  vessel(ctx, bcL, 14, '#1144BB', 3, '#5577EE', '#3366FF')
  vessel(ctx, bcR, 14, '#1144BB', 3, '#5577EE', '#3366FF')

  // Subclavian / jugular feeds
  const scL = () => { ctx.beginPath(); ctx.moveTo(80, 38); ctx.quadraticCurveTo(55, 28, 38, 14) }
  const scR = () => { ctx.beginPath(); ctx.moveTo(282, 38); ctx.quadraticCurveTo(310, 28, 330, 14) }
  vessel(ctx, scL, 9, '#1144BB', 2, '#4466DD', '#3366FF')
  vessel(ctx, scR, 9, '#1144BB', 2, '#4466DD', '#3366FF')

  // Azygos vein (right)
  const azPath = () => {
    ctx.beginPath(); ctx.moveTo(218, 255)
    ctx.bezierCurveTo(220, 210, 218, 170, 215, 140)
    ctx.bezierCurveTo(212, 110, 215, 80, 212, 50)
  }
  ctx.save()
  ctx.strokeStyle = '#1033AA'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([5, 4])
  azPath(); ctx.stroke()
  ctx.strokeStyle = '#4055CC'; ctx.lineWidth = 2.5; azPath(); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Azygos arch → VCS
  const azArchPath = () => { ctx.beginPath(); ctx.moveTo(212, 50); ctx.quadraticCurveTo(202, 38, 188, 38) }
  vessel(ctx, azArchPath, 8, '#1033AA', 2, '#4055CC', '#2044BB')

  // Hepatic veins
  const hvBranches = [
    [183, 158, 145, 152, 110, 145],
    [183, 162, 155, 170, 125, 175],
    [183, 155, 220, 148, 258, 142],
  ]
  hvBranches.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 8, '#1144BB', 2, '#4466DD', '#2255CC')
  })

  // Renal veins
  const rvL = () => { ctx.beginPath(); ctx.moveTo(183, 195); ctx.quadraticCurveTo(140, 192, 92, 200) }
  const rvR = () => { ctx.beginPath(); ctx.moveTo(183, 198); ctx.quadraticCurveTo(228, 194, 278, 202) }
  vessel(ctx, rvL, 9, '#1144BB', 2, '#4466DD', '#2255CC')
  vessel(ctx, rvR, 9, '#1144BB', 2, '#4466DD', '#2255CC')

  // Iliac veins
  const ililL = () => { ctx.beginPath(); ctx.moveTo(182, 252); ctx.quadraticCurveTo(160, 262, 130, 258) }
  const ililR = () => { ctx.beginPath(); ctx.moveTo(183, 252); ctx.quadraticCurveTo(205, 262, 238, 258) }
  vessel(ctx, ililL, 11, '#1133BB', 2, '#4466DD', '#2255CC')
  vessel(ctx, ililR, 11, '#1133BB', 2, '#4466DD', '#2255CC')

  // Cross-section inset
  xsection(ctx, 350, 35, 18, '#112288', '#1133BB', '#4466FF')
  label(ctx, 'corte T.', 334, 62, 'rgba(255,255,255,0.3)', 9)

  // Labels
  label(ctx, 'v. cava superior', 56, 55, 'rgba(80,130,255,0.85)', 10)
  label(ctx, 'v. cava inferior', 56, 192, 'rgba(80,130,255,0.85)', 10)
  label(ctx, 'v. ácigos', 228, 130, 'rgba(60,100,220,0.55)', 9)
  label(ctx, 'v. hepáticas', 88, 148, 'rgba(60,100,220,0.55)', 9)
  label(ctx, 'v. renales', 86, 215, 'rgba(60,100,220,0.55)', 9)

  ctx.restore()
}

export function drawPorta(ctx) {
  bg(ctx)
  ctx.save()

  // Liver outline (faint)
  ctx.strokeStyle = 'rgba(180,150,100,0.1)'; ctx.lineWidth = 1; ctx.setLineDash([4, 6])
  ctx.beginPath()
  ctx.moveTo(40, 100)
  ctx.bezierCurveTo(40, 60, 100, 38, 180, 40)
  ctx.bezierCurveTo(270, 42, 348, 58, 358, 100)
  ctx.bezierCurveTo(358, 150, 310, 175, 250, 180)
  ctx.bezierCurveTo(195, 185, 120, 175, 80, 168)
  ctx.bezierCurveTo(48, 162, 40, 140, 40, 100)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(200,160,80,0.06)'
  ctx.fill()
  ctx.fillStyle = 'rgba(200,160,80,0.18)'; ctx.font = '11px DM Sans'; ctx.fillText('HÍGADO', 168, 78)

  // Main portal vein
  const pvPath = () => { ctx.beginPath(); ctx.moveTo(65, 142); ctx.bezierCurveTo(125, 138, 200, 134, 295, 140) }
  vessel(ctx, pvPath, 20, '#1133AA', 5, '#5577EE', '#2244FF')

  // Right portal branch
  const rpbPath = () => {
    ctx.beginPath(); ctx.moveTo(240, 138)
    ctx.bezierCurveTo(260, 118, 290, 105, 318, 95)
  }
  vessel(ctx, rpbPath, 13, '#1133AA', 3, '#4466DD', '#2244FF')

  // Left portal branch
  const lpbPath = () => {
    ctx.beginPath(); ctx.moveTo(140, 137)
    ctx.bezierCurveTo(118, 118, 98, 105, 75, 98)
  }
  vessel(ctx, lpbPath, 12, '#1133AA', 3, '#4466DD', '#2244FF')

  // Right anterior/posterior segmental
  const raSeg = [[318, 95, 330, 78, 340, 62], [318, 95, 335, 105, 348, 118]]
  raSeg.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 8, '#1133AA', 2, '#4466DD', '#2244FF')
  })

  // Left segmental branches
  const laSeg = [[75, 98, 58, 80, 48, 65], [75, 98, 60, 108, 45, 120]]
  laSeg.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 7, '#1133AA', 2, '#4466DD', '#2244FF')
  })

  // Superior mesenteric vein (below, entering portal)
  const smvPath = () => { ctx.beginPath(); ctx.moveTo(190, 142); ctx.bezierCurveTo(188, 168, 185, 200, 182, 255) }
  vessel(ctx, smvPath, 13, '#1133AA', 3, '#4466DD', '#2244FF')

  // Splenic vein
  const spvPath = () => { ctx.beginPath(); ctx.moveTo(100, 140); ctx.bezierCurveTo(80, 162, 60, 188, 35, 215) }
  vessel(ctx, spvPath, 11, '#1133AA', 3, '#4466DD', '#2244FF')

  // IMV joining splenic
  const imvPath = () => { ctx.beginPath(); ctx.moveTo(112, 148); ctx.bezierCurveTo(100, 172, 90, 205, 78, 240) }
  vessel(ctx, imvPath, 8, '#1133AA', 2, '#4466DD', '#2244FF')

  // Portal triads (small dots marking periportal spaces)
  const triads = [[150, 125], [200, 130], [255, 128], [175, 155], [225, 152]]
  triads.forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(80,130,255,0.4)'; ctx.fill()
  })

  // Labels
  label(ctx, 'v. porta hepática', 148, 124, 'rgba(80,120,255,0.85)', 10)
  label(ctx, 'v. mesentérica sup.', 195, 198, 'rgba(60,100,220,0.65)', 9)
  label(ctx, 'v. esplénica', 28, 208, 'rgba(60,100,220,0.65)', 9)
  label(ctx, 'rama portal der.', 268, 85, 'rgba(60,100,220,0.55)', 9)
  label(ctx, 'tríadas portales', 250, 168, 'rgba(60,100,220,0.4)', 8)

  ctx.restore()
}

export function drawYugular(ctx) {
  bg(ctx)
  ctx.save()

  // Neck musculature silhouette (faint)
  ctx.fillStyle = 'rgba(180,100,110,0.06)'
  ctx.beginPath(); ctx.rect(40, 0, 300, 260); ctx.fill()

  // Spine / vertebral midline (gray)
  ctx.strokeStyle = 'rgba(200,200,200,0.08)'; ctx.lineWidth = 8; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(190, 0); ctx.lineTo(190, 260); ctx.stroke()

  // RIGHT internal jugular
  const rijPath = () => { ctx.beginPath(); ctx.moveTo(258, 10); ctx.bezierCurveTo(260, 68, 262, 138, 260, 215) }
  vessel(ctx, rijPath, 18, '#1133BB', 4, '#5577FF', '#2244FF')

  // LEFT internal jugular
  const lijPath = () => { ctx.beginPath(); ctx.moveTo(118, 10); ctx.bezierCurveTo(115, 68, 112, 138, 114, 215) }
  vessel(ctx, lijPath, 16, '#1133BB', 4, '#5577FF', '#2244FF')

  // Right external jugular (smaller, more lateral)
  const rejPath = () => { ctx.beginPath(); ctx.moveTo(300, 10); ctx.bezierCurveTo(302, 55, 298, 120, 290, 195) }
  vessel(ctx, rejPath, 10, '#1133BB', 2, '#4466CC', '#2244DD')

  // Left external jugular
  const lejPath = () => { ctx.beginPath(); ctx.moveTo(78, 10); ctx.bezierCurveTo(75, 55, 78, 120, 82, 195) }
  vessel(ctx, lejPath, 10, '#1133BB', 2, '#4466CC', '#2244DD')

  // Right subclavian junction (runs horizontally)
  const rscvPath = () => { ctx.beginPath(); ctx.moveTo(258, 215); ctx.bezierCurveTo(272, 222, 310, 228, 350, 232) }
  vessel(ctx, rscvPath, 12, '#1133BB', 3, '#4466CC', '#2244DD')

  // Left subclavian junction
  const lscvPath = () => { ctx.beginPath(); ctx.moveTo(114, 215); ctx.bezierCurveTo(98, 222, 62, 228, 22, 232) }
  vessel(ctx, lscvPath, 12, '#1133BB', 3, '#4466CC', '#2244DD')

  // Jugular arch connecting the two (lower neck)
  const jarchPath = () => { ctx.beginPath(); ctx.moveTo(114, 170); ctx.bezierCurveTo(152, 165, 225, 165, 260, 170) }
  vessel(ctx, jarchPath, 9, '#1133BB', 2, '#4466CC', '#2244DD')

  // Inferior thyroid veins
  const ityL = () => { ctx.beginPath(); ctx.moveTo(145, 100); ctx.quadraticCurveTo(165, 110, 175, 135) }
  const ityR = () => { ctx.beginPath(); ctx.moveTo(232, 100); ctx.quadraticCurveTo(210, 110, 200, 135) }
  vessel(ctx, ityL, 6, '#1133BB', 1.5, '#4466CC', '#2244DD')
  vessel(ctx, ityR, 6, '#1133BB', 1.5, '#4466CC', '#2244DD')

  // Common carotids (red, alongside jugulars) — dashed for comparison
  ctx.save()
  ctx.strokeStyle = 'rgba(220,34,51,0.5)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.setLineDash([6, 5])
  ctx.beginPath(); ctx.moveTo(240, 10); ctx.bezierCurveTo(240, 65, 238, 135, 236, 220); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(138, 10); ctx.bezierCurveTo(138, 65, 136, 135, 134, 220); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Cross-section inset
  xsection(ctx, 348, 38, 18, '#112288', '#1133BB', '#4466FF')
  label(ctx, 'corte T.', 332, 64, 'rgba(255,255,255,0.3)', 9)

  // Labels
  label(ctx, 'v. yugular int. der.', 268, 72, 'rgba(80,130,255,0.85)', 9)
  label(ctx, 'v. yugular int. izq.', 22, 72, 'rgba(80,130,255,0.85)', 9)
  label(ctx, 'v. yugular ext.', 306, 38, 'rgba(60,100,220,0.55)', 9)
  label(ctx, 'v. subclavia', 274, 250, 'rgba(60,100,220,0.55)', 9)
  label(ctx, 'a. carótida (ref.)', 140, 150, 'rgba(255,80,100,0.35)', 8)
  label(ctx, 'arco yugular', 152, 158, 'rgba(60,100,220,0.45)', 8)

  ctx.restore()
}

// ─── NERVIOS ──────────────────────────────────────────────────────────────────

export function drawSciatica(ctx) {
  bg(ctx)
  ctx.save()

  // Lumbosacral plexus origin (faint L4–S3 vertebrae)
  const lumboLevels = [18, 38, 58, 78, 98]
  lumboLevels.forEach((y, i) => {
    ctx.fillStyle = 'rgba(180,180,200,0.1)'
    ctx.beginPath(); ctx.roundRect(160, y, 48, 15, 3); ctx.fill()
    ctx.fillStyle = 'rgba(200,200,220,0.25)'; ctx.font = '8px DM Sans'
    ctx.fillText(['L4','L5','S1','S2','S3'][i], 178, y + 11)
  })

  // Plexus roots (faint yellow lines converging)
  const roots = [[165, 18], [165, 38], [168, 58], [168, 78], [170, 98]]
  roots.forEach(([x, y]) => {
    ctx.strokeStyle = 'rgba(200,175,50,0.3)'; ctx.lineWidth = 3; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.quadraticCurveTo(175, 110, 182, 140); ctx.stroke()
  })

  // Piriformis muscle (cross-hatched rectangle)
  ctx.save()
  ctx.strokeStyle = 'rgba(180,100,120,0.2)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(130, 142, 90, 22, 4); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(180,100,120,0.06)'; ctx.fill()
  ctx.fillStyle = 'rgba(200,120,140,0.3)'; ctx.font = '8px DM Sans'; ctx.fillText('m. piriforme', 138, 157)
  ctx.restore()

  // Main sciatic nerve — golden
  const mainPath = () => {
    ctx.beginPath(); ctx.moveTo(182, 140)
    ctx.bezierCurveTo(178, 175, 172, 210, 168, 258)
  }
  vessel(ctx, mainPath, 20, '#AA8800', 5, '#FFDD44', '#FFD700')

  // Fascicle detail (thin dashed parallel strands inside the nerve)
  ctx.save()
  ctx.setLineDash([4, 5])
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = `rgba(255,220,50,${0.12 + Math.abs(i) * 0.04})`; ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(182 + i * 2.5, 140)
    ctx.bezierCurveTo(178 + i * 2.5, 175, 172 + i * 2, 210, 168 + i * 2, 258)
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.restore()

  // Division point (sciatic notch)
  ctx.beginPath(); ctx.arc(170, 210, 8, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(200,175,40,0.2)'; ctx.fill()
  ctx.strokeStyle = '#FFDD44'; ctx.lineWidth = 1; ctx.stroke()

  // Common peroneal nerve
  const cpPath = () => { ctx.beginPath(); ctx.moveTo(168, 210); ctx.bezierCurveTo(140, 220, 105, 232, 65, 255) }
  vessel(ctx, cpPath, 13, '#AA8800', 3, '#FFDD44', '#FFD700')

  // Deep peroneal branch
  const dpPath = () => { ctx.beginPath(); ctx.moveTo(112, 240); ctx.quadraticCurveTo(95, 250, 80, 258) }
  vessel(ctx, dpPath, 7, '#AA8800', 1.5, '#FFDD44', '#FFD700')

  // Superficial peroneal branch
  const spPath = () => { ctx.beginPath(); ctx.moveTo(100, 244); ctx.quadraticCurveTo(82, 252, 65, 258) }
  vessel(ctx, spPath, 7, '#AA8800', 1.5, '#FFDD44', '#FFD700')

  // Tibial nerve
  const tibPath = () => { ctx.beginPath(); ctx.moveTo(168, 210); ctx.bezierCurveTo(178, 230, 183, 242, 186, 258) }
  vessel(ctx, tibPath, 13, '#AA8800', 3, '#FFDD44', '#FFD700')

  // Sural nerve
  const suralPath = () => { ctx.beginPath(); ctx.moveTo(178, 232); ctx.quadraticCurveTo(200, 245, 218, 258) }
  vessel(ctx, suralPath, 7, '#AA8800', 1.5, '#FFDD44', '#FFD700')

  // Medial plantar branch
  const mpPath = () => { ctx.beginPath(); ctx.moveTo(186, 255); ctx.quadraticCurveTo(202, 258, 218, 258) }
  vessel(ctx, mpPath, 6, '#AA8800', 1, '#FFDD44', '#FFD700')

  // Labels
  label(ctx, 'n. ciático', 192, 180, 'rgba(255,210,40,0.85)', 10)
  label(ctx, 'plexo lumbosacro', 200, 75, 'rgba(255,210,40,0.4)', 9)
  label(ctx, 'n. peroneo común', 38, 250, 'rgba(255,210,40,0.65)', 9)
  label(ctx, 'n. tibial', 192, 250, 'rgba(255,210,40,0.65)', 9)

  ctx.restore()
}

export function drawVagus(ctx) {
  bg(ctx)
  ctx.save()

  // Medulla oblongata / brainstem (faint oval at top)
  ctx.strokeStyle = 'rgba(200,200,220,0.12)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.ellipse(162, 18, 30, 14, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(220,220,240,0.12)'; ctx.fill()
  ctx.fillStyle = 'rgba(200,200,220,0.3)'; ctx.font = '8px DM Sans'; ctx.fillText('bulbo', 150, 22)

  // Main vagus nerve trunk
  const mainPath = () => {
    ctx.beginPath()
    ctx.moveTo(162, 32)
    ctx.bezierCurveTo(158, 72, 165, 115, 158, 158)
    ctx.bezierCurveTo(150, 200, 152, 228, 150, 258)
  }
  vessel(ctx, mainPath, 16, '#997700', 4, '#FFEE44', '#FFCC00')

  // Superior and inferior ganglia (nodules)
  const ganglia = [[161, 48, 7], [160, 68, 5]]
  ganglia.forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = '#AA8800'; ctx.fill()
    ctx.strokeStyle = '#FFDD44'; ctx.lineWidth = 1; ctx.stroke()
  })

  // Pharyngeal branch
  const pharPath = () => { ctx.beginPath(); ctx.moveTo(159, 60); ctx.bezierCurveTo(120, 55, 88, 52, 60, 48) }
  vessel(ctx, pharPath, 8, '#AA8800', 2, '#FFEE44', '#FFCC00')

  // Superior laryngeal nerve
  const slnPath = () => { ctx.beginPath(); ctx.moveTo(160, 78); ctx.bezierCurveTo(128, 74, 100, 78, 72, 88) }
  vessel(ctx, slnPath, 7, '#AA8800', 1.5, '#FFEE44', '#FFCC00')

  // Recurrent laryngeal (loops around aorta/subclavian)
  ctx.save()
  ctx.strokeStyle = '#996600'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([6, 4])
  ctx.beginPath(); ctx.moveTo(157, 105); ctx.bezierCurveTo(100, 115, 55, 145, 65, 175)
  ctx.bezierCurveTo(75, 205, 120, 195, 148, 188); ctx.stroke()
  ctx.strokeStyle = '#FFDD44'; ctx.lineWidth = 1.5; ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Cardiopulmonary branches
  const cardBranches = [
    [155, 115, 118, 122, 85, 138],
    [154, 128, 115, 138, 80, 158],
    [152, 140, 112, 155, 75, 172],
  ]
  cardBranches.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 7, '#AA8800', 1.5, '#FFEE44', '#FFCC00')
  })

  // Gastric branches (lower)
  const gastBranches = [
    [149, 195, 110, 208, 75, 228],
    [148, 210, 112, 225, 80, 248],
  ]
  gastBranches.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 6, '#AA8800', 1.5, '#FFEE44', '#FFCC00')
  })

  // Celiac plexus branches
  const celiPath = () => { ctx.beginPath(); ctx.moveTo(149, 230); ctx.bezierCurveTo(130, 248, 108, 255, 82, 258) }
  vessel(ctx, celiPath, 6, '#AA8800', 1, '#FFEE44', '#FFCC00')

  // Labels
  label(ctx, 'n. vago (X par)', 170, 105, 'rgba(255,200,30,0.85)', 10)
  label(ctx, 'n. laríngeo rec.', 28, 168, 'rgba(255,200,30,0.55)', 9)
  label(ctx, 'ramas faríngeas', 24, 50, 'rgba(255,200,30,0.55)', 9)
  label(ctx, 'ramas cardiopulm.', 20, 148, 'rgba(255,200,30,0.55)', 9)
  label(ctx, 'ramas gástricas', 22, 235, 'rgba(255,200,30,0.55)', 9)

  ctx.restore()
}

export function drawMedian(ctx) {
  bg(ctx)
  ctx.save()

  // Brachial plexus cords origin (faint C5–T1)
  const roots = ['C6', 'C7', 'C8', 'T1']
  roots.forEach((lbl, i) => {
    ctx.fillStyle = 'rgba(180,180,200,0.1)'
    ctx.beginPath(); ctx.roundRect(10, 22 + i * 18, 30, 13, 2); ctx.fill()
    ctx.fillStyle = 'rgba(200,200,220,0.3)'; ctx.font = '8px DM Sans'
    ctx.fillText(lbl, 17, 32 + i * 18)
  })

  // Lateral cord
  const latPath = () => { ctx.beginPath(); ctx.moveTo(35, 28); ctx.bezierCurveTo(90, 35, 140, 50, 178, 72) }
  ctx.save()
  ctx.strokeStyle = '#886600'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.setLineDash([5, 4])
  latPath(); ctx.stroke()
  ctx.strokeStyle = '#FFCC44'; ctx.lineWidth = 2; latPath(); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Medial cord
  const medPath = () => { ctx.beginPath(); ctx.moveTo(35, 65); ctx.bezierCurveTo(90, 65, 140, 68, 178, 72) }
  ctx.save()
  ctx.strokeStyle = '#886600'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.setLineDash([5, 4])
  medPath(); ctx.stroke()
  ctx.strokeStyle = '#FFCC44'; ctx.lineWidth = 2; medPath(); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Brachial artery alongside (red — for comparison)
  ctx.save()
  ctx.strokeStyle = 'rgba(200,30,50,0.35)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.setLineDash([6, 5])
  ctx.beginPath(); ctx.moveTo(195, 68); ctx.bezierCurveTo(196, 118, 195, 170, 194, 240); ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // Main median nerve trunk
  const mainPath = () => {
    ctx.beginPath(); ctx.moveTo(178, 72)
    ctx.bezierCurveTo(178, 118, 176, 168, 175, 218)
  }
  vessel(ctx, mainPath, 14, '#997700', 4, '#FFEE44', '#FFBB00')

  // Fascicle detail
  ctx.save(); ctx.setLineDash([4, 5])
  for (let i = -1; i <= 1; i++) {
    ctx.strokeStyle = `rgba(255,220,50,${0.15 + Math.abs(i) * 0.05})`; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(178 + i * 2, 72); ctx.bezierCurveTo(178 + i * 2, 118, 176 + i * 2, 168, 175 + i * 2, 218); ctx.stroke()
  }
  ctx.setLineDash([]); ctx.restore()

  // Pronator teres landmark (compression site)
  ctx.save()
  ctx.strokeStyle = 'rgba(180,100,120,0.2)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(132, 118, 88, 18, 3); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(180,100,120,0.06)'; ctx.fill()
  ctx.fillStyle = 'rgba(200,120,140,0.3)'; ctx.font = '8px DM Sans'; ctx.fillText('m. pronador redondo', 136, 130)
  ctx.restore()

  // Anterior interosseous nerve
  const ainPath = () => { ctx.beginPath(); ctx.moveTo(174, 160); ctx.bezierCurveTo(205, 165, 235, 175, 258, 192) }
  vessel(ctx, ainPath, 7, '#997700', 1.5, '#FFDD44', '#FFBB00')

  // Carpal tunnel inset (wrist cross-section)
  ctx.save()
  ctx.strokeStyle = 'rgba(200,200,220,0.2)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(136, 215, 80, 26, 4); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(200,180,60,0.06)'; ctx.fill()
  ctx.fillStyle = 'rgba(200,180,60,0.35)'; ctx.font = '8px DM Sans'; ctx.fillText('túnel carpiano', 148, 232)
  ctx.restore()

  // Terminal branches in palm
  const terms = [
    [175, 218, 148, 238, 125, 255],
    [175, 218, 172, 238, 172, 255],
    [175, 218, 200, 238, 218, 255],
    [175, 218, 220, 242, 242, 258],
  ]
  terms.forEach(([x1,y1,cx,cy,x2,y2]) => {
    const p = () => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2) }
    vessel(ctx, p, 7, '#997700', 1.5, '#FFDD44', '#FFBB00')
  })

  // Palmar digital nerve dots
  const digits = [[125, 255], [172, 255], [218, 255], [242, 258]]
  digits.forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#AA8800'; ctx.fill()
    ctx.strokeStyle = '#FFDD44'; ctx.lineWidth = 1; ctx.stroke()
  })

  // Labels
  label(ctx, 'n. mediano', 188, 148, 'rgba(255,195,30,0.85)', 10)
  label(ctx, 'cordón lateral', 88, 22, 'rgba(255,195,30,0.55)', 9)
  label(ctx, 'cordón medial', 88, 62, 'rgba(255,195,30,0.55)', 9)
  label(ctx, 'a. braquial (ref.)', 200, 145, 'rgba(255,80,100,0.3)', 8)
  label(ctx, 'n. interóseo ant.', 225, 178, 'rgba(255,195,30,0.55)', 9)
  label(ctx, 'nn. digitales', 120, 248, 'rgba(255,195,30,0.5)', 9)

  ctx.restore()
}

// ─── TENDONES ────────────────────────────────────────────────────────────────

export function drawAchilles(ctx) {
  bg(ctx)
  ctx.save()

  // Gastrocnemius / soleus complex (muscle block, warm rose)
  ctx.fillStyle = 'rgba(180,95,105,0.10)'
  ctx.strokeStyle = 'rgba(200,120,130,0.18)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(108, 0, 165, 128, 8); ctx.fill(); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(210,135,145,0.3)'; ctx.font = '8px DM Sans'
  ctx.fillText('gastrocnemio', 128, 32)
  ctx.fillText('sóleo', 158, 48)

  // Calcaneus bone
  ctx.fillStyle = 'rgba(215,205,175,0.12)'
  ctx.strokeStyle = 'rgba(215,205,175,0.28)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(118, 208, 145, 52, 10); ctx.fill(); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(215,205,175,0.5)'; ctx.font = '9px DM Sans'
  ctx.fillText('calcáneo', 165, 238)

  // Kager's fat pad (triangular, anterior to tendon)
  ctx.fillStyle = 'rgba(195,175,70,0.07)'
  ctx.beginPath()
  ctx.moveTo(125, 128); ctx.lineTo(175, 128); ctx.lineTo(190, 208); ctx.lineTo(125, 208)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = 'rgba(195,175,70,0.13)'; ctx.lineWidth = 0.5; ctx.setLineDash([2, 3])
  ctx.stroke(); ctx.setLineDash([])
  ctx.fillStyle = 'rgba(195,175,70,0.28)'; ctx.font = '8px DM Sans'
  ctx.fillText('triángulo de Kager', 92, 178)

  // Main Achilles tendon — layered amber/cream collagen
  const mainPath = () => {
    ctx.beginPath()
    ctx.moveTo(175, 128)
    ctx.bezierCurveTo(174, 155, 172, 180, 188, 208)
  }
  ctx.save()
  ctx.shadowColor = '#C09030'; ctx.shadowBlur = 12
  ctx.strokeStyle = '#7A5010'; ctx.lineWidth = 32; ctx.lineCap = 'round'; mainPath(); ctx.stroke()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#C08828'; ctx.lineWidth = 24; mainPath(); ctx.stroke()
  ctx.strokeStyle = '#E0B850'; ctx.lineWidth = 14; mainPath(); ctx.stroke()
  ctx.strokeStyle = '#F5DC80'; ctx.lineWidth = 6; mainPath(); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,248,200,0.7)'; ctx.lineWidth = 2; mainPath(); ctx.stroke()
  ctx.restore()

  // Collagen fiber bundles (longitudinal fascicles — tendon hallmark)
  ctx.save()
  ctx.setLineDash([7, 4])
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = `rgba(255,235,140,${0.18 + 0.05 * Math.abs(i)})`
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(175 + i * 3.5, 128)
    ctx.bezierCurveTo(174 + i * 3.5, 155, 172 + i * 3, 180, 188 + i * 2, 208)
    ctx.stroke()
  }
  ctx.setLineDash([])
  ctx.restore()

  // Retrocalcaneal bursa (small oval, bluish sac)
  ctx.beginPath(); ctx.ellipse(186, 210, 9, 5, -0.25, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(90,160,255,0.18)'; ctx.fill()
  ctx.strokeStyle = 'rgba(90,160,255,0.4)'; ctx.lineWidth = 0.8; ctx.stroke()
  ctx.fillStyle = 'rgba(90,160,255,0.55)'; ctx.font = '7px DM Sans'
  ctx.fillText('bolsa', 192, 213)

  // Sharpey's fibers (periosteal insertion)
  ctx.save()
  ctx.strokeStyle = 'rgba(215,190,100,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3])
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(178 + i * 4, 210); ctx.lineTo(175 + i * 4, 226); ctx.stroke()
  }
  ctx.setLineDash([]); ctx.restore()

  // Cross-section inset (oval tendon profile)
  ctx.save()
  ctx.beginPath(); ctx.ellipse(345, 40, 22, 13, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#7A5010'; ctx.fill()
  ctx.beginPath(); ctx.ellipse(345, 40, 15, 9, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#C08828'; ctx.fill()
  ctx.beginPath(); ctx.ellipse(345, 40, 7, 4.5, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#F5DC80'; ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.5
  ctx.beginPath(); ctx.ellipse(345, 40, 22, 13, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.restore()
  label(ctx, 'corte T.', 326, 64, 'rgba(255,255,255,0.3)', 9)

  // Labels
  label(ctx, 'tendón de Aquiles', 196, 175, 'rgba(235,195,80,0.9)', 10)
  label(ctx, 'fascículos colágenos', 22, 158, 'rgba(235,195,80,0.55)', 9)
  label(ctx, 'inserción calcánea', 196, 222, 'rgba(215,185,90,0.6)', 9)
  label(ctx, 'fibras de Sharpey', 196, 234, 'rgba(215,185,90,0.42)', 8)

  ctx.restore()
}

export function drawPatellar(ctx) {
  bg(ctx)
  ctx.save()

  // Distal femur
  ctx.fillStyle = 'rgba(215,205,175,0.10)'
  ctx.strokeStyle = 'rgba(215,205,175,0.22)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(125, 0, 130, 38, 6); ctx.fill(); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(215,205,175,0.45)'; ctx.font = '8px DM Sans'
  ctx.fillText('fémur distal', 155, 22)

  // Patella (kneecap)
  ctx.fillStyle = 'rgba(215,205,175,0.18)'
  ctx.beginPath(); ctx.ellipse(190, 88, 44, 34, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgba(215,205,175,0.38)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.ellipse(190, 88, 44, 34, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(215,205,175,0.65)'; ctx.font = '10px DM Sans'
  ctx.fillText('rótula', 174, 92)

  // Proximal tibia
  ctx.fillStyle = 'rgba(215,205,175,0.10)'
  ctx.strokeStyle = 'rgba(215,205,175,0.22)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4])
  ctx.beginPath(); ctx.roundRect(125, 210, 130, 50, 6); ctx.fill(); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(215,205,175,0.4)'; ctx.font = '8px DM Sans'
  ctx.fillText('tibia proximal', 148, 237)

  // Quadriceps tendon (above patella)
  const quadPath = () => {
    ctx.beginPath(); ctx.moveTo(190, 4); ctx.bezierCurveTo(190, 20, 190, 38, 190, 54)
  }
  ctx.save()
  ctx.strokeStyle = '#7A5010'; ctx.lineWidth = 20; ctx.lineCap = 'round'; quadPath(); ctx.stroke()
  ctx.strokeStyle = '#C08828'; ctx.lineWidth = 14; quadPath(); ctx.stroke()
  ctx.strokeStyle = '#E8C060'; ctx.lineWidth = 7; quadPath(); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,240,180,0.7)'; ctx.lineWidth = 1.8; quadPath(); ctx.stroke()
  ctx.restore()

  // Patellar tendon/ligament (patella → tibia)
  const patPath = () => {
    ctx.beginPath()
    ctx.moveTo(190, 122)
    ctx.bezierCurveTo(188, 152, 186, 180, 185, 210)
  }
  ctx.save()
  ctx.shadowColor = '#B88020'; ctx.shadowBlur = 10
  ctx.strokeStyle = '#7A5010'; ctx.lineWidth = 26; ctx.lineCap = 'round'; patPath(); ctx.stroke()
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#C08828'; ctx.lineWidth = 20; patPath(); ctx.stroke()
  ctx.strokeStyle = '#E8C060'; ctx.lineWidth = 11; patPath(); ctx.stroke()
  ctx.strokeStyle = '#F8E090'; ctx.lineWidth = 4; patPath(); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,248,200,0.6)'; ctx.lineWidth = 1.5; patPath(); ctx.stroke()
  ctx.restore()

  // Collagen fascicles
  ctx.save()
  ctx.setLineDash([6, 4])
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = `rgba(255,235,130,${0.15 + 0.05 * Math.abs(i)})`
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(190 + i * 3, 122)
    ctx.bezierCurveTo(188 + i * 3, 152, 186 + i * 3, 180, 185 + i * 2, 210)
    ctx.stroke()
  }
  ctx.setLineDash([]); ctx.restore()

  // Medial retinaculum (stabilizing band)
  ctx.save()
  ctx.strokeStyle = 'rgba(195,175,70,0.3)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([7, 5])
  ctx.beginPath(); ctx.moveTo(146, 88); ctx.bezierCurveTo(128, 128, 132, 170, 148, 210); ctx.stroke()
  ctx.setLineDash([]); ctx.restore()

  // Lateral retinaculum
  ctx.save()
  ctx.strokeStyle = 'rgba(195,175,70,0.3)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([7, 5])
  ctx.beginPath(); ctx.moveTo(234, 88); ctx.bezierCurveTo(252, 128, 248, 170, 232, 210); ctx.stroke()
  ctx.setLineDash([]); ctx.restore()

  // Infrapatellar fat pad (Hoffa)
  ctx.fillStyle = 'rgba(195,175,60,0.07)'
  ctx.beginPath()
  ctx.moveTo(148, 122); ctx.bezierCurveTo(150, 162, 155, 188, 185, 210)
  ctx.lineTo(190, 122); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgba(195,175,60,0.3)'; ctx.font = '7px DM Sans'
  ctx.fillText('cojín graso de Hoffa', 95, 172)

  // Tibial tuberosity insertion (Sharpey's fibers)
  ctx.save()
  ctx.strokeStyle = 'rgba(215,190,100,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3])
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(180 + i * 4, 210); ctx.lineTo(178 + i * 4, 225); ctx.stroke()
  }
  ctx.setLineDash([]); ctx.restore()

  // Cross-section inset
  ctx.save()
  ctx.beginPath(); ctx.ellipse(343, 40, 20, 12, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#7A5010'; ctx.fill()
  ctx.beginPath(); ctx.ellipse(343, 40, 13, 8, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#C08828'; ctx.fill()
  ctx.beginPath(); ctx.ellipse(343, 40, 6, 4, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#F5DC80'; ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.5
  ctx.beginPath(); ctx.ellipse(343, 40, 20, 12, 0, 0, Math.PI * 2); ctx.stroke()
  ctx.restore()
  label(ctx, 'corte T.', 326, 62, 'rgba(255,255,255,0.3)', 9)

  // Labels
  label(ctx, 'tendón rotuliano', 200, 168, 'rgba(235,195,75,0.9)', 10)
  label(ctx, 'tendón cuadricipital', 200, 28, 'rgba(235,195,75,0.62)', 9)
  label(ctx, 'retináculo med.', 68, 152, 'rgba(195,175,70,0.5)', 9)
  label(ctx, 'retináculo lat.', 240, 152, 'rgba(195,175,70,0.5)', 9)
  label(ctx, 'tuberos. tibial', 196, 222, 'rgba(215,185,90,0.55)', 9)

  ctx.restore()
}

// ─── Item registry ────────────────────────────────────────────────────────────

export const ANATOMY_ITEMS = [
  {
    id: 'achilles',
    label: 'Tendón de Aquiles',
    type: 'tendones',
    draw: drawAchilles,
    region: 'Pierna',
    clinicalNote: 'El tendón más grueso del cuerpo (hasta 15 mm). Confluencia del gastrocnemio y sóleo. La zona hipovascular 2–6 cm proximal a la inserción calcánea concentra el 75 % de las roturas. Las fibras de Sharpey anclan el colágeno al periostio. La bolsa retrocalcánea puede inflamarse simulando tendinopatía.',
  },
  {
    id: 'patellar',
    label: 'Tendón Rotuliano',
    type: 'tendones',
    draw: drawPatellar,
    region: 'Rodilla',
    clinicalNote: 'Técnicamente un ligamento (hueso-hueso: rótula → tibia). Continuación del tendón cuadricipital; actúa como palanca del aparato extensor de la rodilla. La tuberosidad tibial es su inserción distal, afectada en la enfermedad de Osgood-Schlatter. Los retináculos medial y lateral estabilizan la rótula en el surco troclear.',
  },
  {
    id: 'carotid',
    label: 'Arteria Carótida',
    type: 'arterias',
    draw: drawCarotid,
    region: 'Cuello',
    clinicalNote: 'La bifurcación carotídea (C3-C4) es zona de alta incidencia de aterosclerosis. El seno carotídeo contiene barorreceptores de alta presión. La distinción arteria/vena yugular es crítica en cirugía cervical.',
  },
  {
    id: 'femoral',
    label: 'Arteria Femoral',
    type: 'arterias',
    draw: drawFemoral,
    region: 'Muslo',
    clinicalNote: 'La arteria femoral y la gran safena comparten el triángulo femoral (Scarpa). El acceso percutáneo femoral es el más frecuente en cateterismo cardíaco. La arteria femoral profunda es la principal irrigación del muslo.',
  },
  {
    id: 'pulmonary',
    label: 'Arteria Pulmonar',
    type: 'arterias',
    draw: drawPulmonary,
    region: 'Tórax',
    clinicalNote: 'Único gran vaso arterial que transporta sangre desoxigenada. La embolia pulmonar obstruye ramas segmentarias. La hipertensión pulmonar cursa con dilatación del tronco visible en radiografía.',
  },
  {
    id: 'venacava',
    label: 'Vena Cava',
    type: 'venas',
    draw: drawVenaCava,
    region: 'Tronco',
    clinicalNote: 'La VCS recibe la sangre del hemiazigos y azigos, importantes colaterales en oclusión de cava. La VCI atraviesa el diafragma por el hiato caval (T8). Las venas hepáticas drenan directamente en VCI.',
  },
  {
    id: 'porta',
    label: 'Vena Porta',
    type: 'venas',
    draw: drawPorta,
    region: 'Abdomen',
    clinicalNote: 'El sistema porta recoge toda la sangre del tubo digestivo y bazo. La hipertensión portal abre anastomosis porto-cava (várices esofágicas, caput medusae). Las tríadas portales (arteria+vena+ducto biliar) son la unidad histológica hepática.',
  },
  {
    id: 'yugular',
    label: 'Vena Yugular',
    type: 'venas',
    draw: drawYugular,
    region: 'Cuello',
    clinicalNote: 'La VYI derecha es el acceso venoso central preferido por su trayecto rectilíneo hacia la aurícula. La presión venosa yugular refleja la función del ventrículo derecho. El arco yugular une ambas VYI anteriores.',
  },
  {
    id: 'sciatic',
    label: 'Nervio Ciático',
    type: 'nervios',
    draw: drawSciatica,
    region: 'Pierna',
    clinicalNote: 'El nervio más grueso del cuerpo humano (2 cm). Emerge por la escotadura ciática mayor, inferior al piriforme (85%). La lesión proximal produce parálisis combinada peroneo+tibial. La radiculopatía L4-S1 simula lesión ciática.',
  },
  {
    id: 'vagus',
    label: 'Nervio Vago',
    type: 'nervios',
    draw: drawVagus,
    region: 'Tronco',
    clinicalNote: 'El X par craneal regula corazón, pulmón y vísceras abdominales. El nervio laríngeo recurrente rodea la arteria subclavia (D) y el cayado aórtico (I) — en riesgo en cirugía tiroidea. Las ramas gástricas forman el plexo de Auerbach.',
  },
  {
    id: 'median',
    label: 'Nervio Mediano',
    type: 'nervios',
    draw: drawMedian,
    region: 'Brazo',
    clinicalNote: 'Se forma en la axila por unión de cordones lateral (C6-C7) y medial (C8-T1). El síndrome del túnel carpiano es la neuropatía más frecuente. En lesión alta: signo de la mano del predicador. El n. interóseo anterior innerva FPL y FDP.',
  },
]

export function drawAnatomyToCanvas(canvas, drawFn) {
  canvas.width  = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  drawFn(ctx)
}
