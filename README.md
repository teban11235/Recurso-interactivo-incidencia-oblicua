# Radiación y Guías de Onda — Incidencia Oblicua y Polarización

Recurso web interactivo universitario de electromagnetismo para la asignatura **Radiación y Guías de Onda** (UTPL), diseñado para la explicación en aula y la exploración autónoma de ondas planas en incidencia oblicua y polarización.

- **Docente:** Esteban Briceño Sánchez
- **Institución:** Universidad Técnica Particular de Loja (UTPL)

## Módulos interactivos

1. **Onda Plana y Vector de Propagación** — Tríada ortogonal ($\mathbf{E}, \mathbf{H}, \mathbf{k}$), frentes de fase constante ($\mathbf{k}\cdot\mathbf{r} = \text{cte}$) y descomposición tangencial/normal.
2. **Incidencia Oblicua: Ley de Reflexión y Ley de Snell** — Emparejamiento de fase en $z = 0$, refracción entre medios dieléctricos y reflexión interna total (ángulo crítico).
3. **Polarización y Filtros Polarizadores** — Trayectoria temporal de $\mathbf{E}$ (lineal, circular y elíptica) y banco óptico de polarizadores (Ley de Malus).
4. **Polarización Paralela ($p$) y Perpendicular ($s$)** — Geometría de campos en el plano de incidencia, expresiones fasoriales y continuidad tangencial en la frontera.
5. **Ecuaciones de Fresnel y Ángulo de Brewster** — Curvas interactivas de $\Gamma_\parallel, \Gamma_\perp, \tau_\parallel, \tau_\perp$ y análisis de reflexión nula en medios dieléctricos y magnéticos.
6. **Ejercicios Guiados y Práctica** — Problemas paso a paso y autoevaluación numérica con retroalimentación inmediata.

## Tecnologías

- React 19 + TypeScript
- Vite 8 + Tailwind CSS 4
- KaTeX para renderizado matemático
- Canvas 2D / proyección 3D isométrica + gráficas SVG

## Ejecución local

**Requisitos:** Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre en el navegador `http://localhost:3000/`.

> **Nota en Windows PowerShell:** Si la política de ejecución restringe `npm.ps1`, ejecuta `npm.cmd install` y `npm.cmd run dev`.

### Otros scripts

- `npm run lint` — Verificación de tipos con TypeScript (`tsc --noEmit`).
- `npm run build` — Compilación de producción en `dist/`.
- `npm run preview` — Vista previa local de la compilación de producción.
- `npm run clean` — Elimina la carpeta `dist/`.

## Despliegue en GitHub Pages

El repositorio incluye un flujo automático de GitHub Actions en `.github/workflows/deploy.yml` que compila y publica la aplicación cada vez que haces `push` a la rama `main`.

Para activarlo en tu repositorio de GitHub:

1. Sube este proyecto a GitHub en la rama `main`.
2. Ve a **Settings → Pages** en tu repositorio.
3. En **Build and deployment → Source**, selecciona **GitHub Actions**.
4. Cada nuevo `push` a `main` ejecutará automáticamente la verificación de tipos, el build de Vite y el despliegue en GitHub Pages.
