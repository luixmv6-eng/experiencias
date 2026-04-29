# MedVision — Plataforma educativa para daltonismo en medicina

## Tecnologías
- **React 19** + **Vite 8** (bundler ultrarrápido)
- **Framer Motion** (animaciones de producción)
- **Tailwind CSS v4** (@tailwindcss/vite)
- **Radix UI** (componentes accesibles)
- **Lucide React** (iconos)
- **Canvas 2D API** (filtros y simulador)

## Instalar y ejecutar
```bash
npm install
npm run dev
```

## Construir para producción
```bash
npm run build
```
Los archivos listos para desplegar quedan en `/dist`.

## Abrir sin servidor (doble clic)
Abre `dist/index.html` directamente en tu navegador — todos los assets usan rutas relativas (`base: './'`).

## Estructura
```
src/
  components/     # Nav, Home, Profile, Gallery, Simulator, About
  hooks/          # useProfile — contexto global de perfil
  utils/
    colorFilters.js   # Matrices de simulación (Brettel 1997)
    anatomyDrawer.js  # 9 ilustraciones anatómicas procedurales
```

## Filtros de color
Basados en el modelo de Brettel, Viénot & Mollon (1997) con linealización gamma sRGB completa.
Pipeline: sRGB → linearizar → matriz LMS → re-gamma → sRGB.
