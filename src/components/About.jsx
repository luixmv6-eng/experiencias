import { motion } from 'framer-motion'
import { PROFILE_LIST } from '../utils/colorFilters'

const STATS = [
  { n: '8%',   l: 'Hombres con daltonismo' },
  { n: '0.5%', l: 'Mujeres afectadas' },
  { n: '300M', l: 'Personas en el mundo' },
  { n: '1/12', l: 'Hombres con algún tipo' },
]

const TYPE_COLORS = {
  deuteranopia: { bg: 'rgba(0,200,150,0.06)',  border: 'rgba(0,200,150,0.2)',  accent: '#00C896' },
  protanopia:   { bg: 'rgba(232,87,42,0.06)',  border: 'rgba(232,87,42,0.2)', accent: '#E8572A' },
  tritanopia:   { bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.2)',accent: '#3B82F6' },
}

const MEDICINE_IMPACTS = [
  {
    title: 'Atlas anatómicos',
    desc: 'Los colores rojo/verde en diagramas vasculares son el principal obstáculo. Afecta directamente la distinción arterio-venosa en ilustraciones estándar.'
  },
  {
    title: 'Histología',
    desc: 'Las tinciones H&E (hematoxilina-eosina) usan rosa y morado. La protanopia hace que los tejidos teñidos en rojo sean casi invisibles.'
  },
  {
    title: 'Imagen médica',
    desc: 'Mapas de calor en PET/SPECT, resonancias funcionales y ecografías Doppler color dependen de escalas de color que afectan a personas con daltonismo.'
  },
  {
    title: 'Cirugía',
    desc: 'La identificación de tejidos vasculares durante procedimientos puede verse comprometida si el cirujano tiene protanopia o deuteranopia no diagnosticada.'
  },
]

export default function About() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="mb-10">
          <p className="text-xs font-medium tracking-widest uppercase text-white/30 mb-2">Acerca de</p>
          <h2 className="font-display text-3xl font-700 text-white mb-3">Daltonismo en medicina</h2>
          <p className="text-white/40 text-sm leading-relaxed max-w-xl">
            El daltonismo afecta a millones de profesionales de la salud en formación, generando barreras
            en el estudio de estructuras anatómicas codificadas por color.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10"
        >
          {STATS.map(({n,l}) => (
            <div key={l} className="rounded-xl p-4 text-center"
              style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
              <p className="font-display text-2xl font-700 text-white mb-0.5">{n}</p>
              <p className="text-[11px] text-white/35 leading-tight">{l}</p>
            </div>
          ))}
        </motion.div>

        {/* Profile descriptions */}
        <motion.div
          initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
          className="space-y-3 mb-10"
        >
          <h3 className="font-display text-base font-600 text-white mb-4">Tipos de daltonismo</h3>
          {PROFILE_LIST.map((p, i) => {
            const c = TYPE_COLORS[p.id]
            return (
              <motion.div
                key={p.id}
                initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} transition={{delay:0.25+i*0.08}}
                className="rounded-xl p-4"
                style={{ background: c.bg, border: `1px solid ${c.border}`, borderLeft: `3px solid ${c.accent}` }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: c.accent }} />
                  <h4 className="text-sm font-600 font-display" style={{ color: c.accent }}>{p.label}</h4>
                  <span className="text-xs text-white/30 ml-auto">Prevalencia: {p.prevalence} en hombres</span>
                </div>
                <p className="text-xs text-white/50 leading-relaxed">{p.description}</p>
                <p className="text-xs text-white/35 mt-1.5 leading-relaxed">
                  <span className="font-medium text-white/50">Impacto clínico: </span>{p.impact}
                </p>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Medicine impacts */}
        <motion.div
          initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.35}}
        >
          <h3 className="font-display text-base font-600 text-white mb-4">Impacto en la educación médica</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MEDICINE_IMPACTS.map(({title,desc},i) => (
              <motion.div
                key={title}
                initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.4+i*0.07}}
                className="rounded-xl p-4"
                style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)' }}
              >
                <h4 className="text-sm font-medium text-white/80 mb-1.5">{title}</h4>
                <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* References */}
        <motion.div
          initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
          className="mt-10 pt-6 text-xs text-white/25 leading-relaxed space-y-1"
          style={{ borderTop:'1px solid rgba(255,255,255,0.06)' }}
        >
          <p className="font-medium text-white/40 mb-2">Referencias y metodología</p>
          <p>· Brettel, H., Viénot, F. & Mollon, J.D. (1997). Computerized simulation of color appearance for dichromats. JOSA A, 14(10), 2647–2655.</p>
          <p>· Machado, G.M., Oliveira, M.M. & Fernandes, L.A.F. (2009). A Physiologically-based Model for Simulation of Color Vision Deficiency. IEEE Transactions on Visualization and Computer Graphics.</p>
          <p>· IEC 61966-2-1:1999 — sRGB color space standard (linearización gamma).</p>
          <p>· Bredenkamp J.K. (2005). Implications of color vision deficiency in medical practice. Clinical Anatomy, 18(7), 481–491.</p>
        </motion.div>
      </div>
    </div>
  )
}
