export type ModuleId =
  | 'onda-plana'
  | 'snell'
  | 'polarizacion'
  | 'paralela-perpendicular'
  | 'fresnel-brewster'
  | 'ejercicios';

export interface CourseModuleMeta {
  id: ModuleId;
  navLabel: string;
  title: string;
  subtitle: string;
  guidedPrompt: string;
  keyTakeaways: string[];
}

export const COURSE_INFO = {
  subject: 'Radiación y Guías de Onda',
  topicTitle: 'Incidencia Oblicua y Polarización de Ondas Planas',
  teacher: 'Esteban Briceño Sánchez',
  institution: 'Universidad Técnica Particular de Loja · UTPL',
};

export const COURSE_MODULES: CourseModuleMeta[] = [
  {
    id: 'onda-plana',
    navLabel: 'Onda Plana',
    title: 'Onda Plana Uniforme y Vector de Propagación',
    subtitle:
      'Representación general en medios sin pérdidas, relación de dispersión y ortogonalidad mutua entre $\\mathbf{E}$, $\\mathbf{H}$ y $\\mathbf{k}$.',
    guidedPrompt:
      'Muestra primero cómo el vector $\\mathbf{k}_i$ define la dirección de avance y cómo los frentes de fase constante $\\mathbf{k}_i\\cdot\\mathbf{r} = \\text{cte}$ se mantienen perpendiculares a $\\mathbf{k}_i$. Luego varía el ángulo $\\theta_i$ para descomponer $\\mathbf{k}_i$ en sus componentes tangencial $k_{ix}$ y normal $k_{iz}$.',
    keyTakeaways: [
      '$\\mathbf{E}$, $\\mathbf{H}$ y $\\mathbf{k}$ forman siempre una tríada mutuamente ortogonal en un medio sin pérdidas.',
      'La relación de dispersión $k^2 = \\omega^2\\mu\\varepsilon$ vincula la magnitud de $\\mathbf{k}$ con la frecuencia angular y las propiedades del medio.',
      'El plano de incidencia queda definido por el vector de propagación $\\mathbf{k}_i$ y el vector normal $\\mathbf{a}_n$ a la interfaz.',
    ],
  },
  {
    id: 'snell',
    navLabel: 'Reflexión y Snell',
    title: 'Incidencia Oblicua: Ley de Reflexión y Ley de Snell',
    subtitle:
      'Emparejamiento de fase en la frontera $z = 0$, conservación de la componente tangencial de $\\mathbf{k}$ y refracción entre medios dieléctricos.',
    guidedPrompt:
      'Activa la vista de frentes de onda y el emparejamiento de fase en $z = 0$ para demostrar visualmente por qué $k_{ix} = k_{rx} = k_{tx}$ exige $\\theta_r = \\theta_i$ y $n_1 \\sin\\theta_i = n_2 \\sin\\theta_t$. Prueba luego el preset Vidrio → Aire para evidenciar el ángulo crítico $\\theta_c$.',
    keyTakeaways: [
      'La continuidad en $z = 0$ para todo $x, y$ impone la misma frecuencia $\\omega$ y la misma componente tangencial $k_{ix} = k_{rx} = k_{tx}$.',
      'En el mismo medio $k_i = k_r = \\beta_1$, lo que conduce directamente a la Ley de Reflexión ($\\theta_r = \\theta_i$).',
      'Cuando la onda pasa a un medio con menor índice de refracción ($n_1 > n_2$), existe un ángulo crítico $\\theta_c$ a partir del cual ocurre reflexión interna total.',
    ],
  },
  {
    id: 'polarizacion',
    navLabel: 'Polarización',
    title: 'Polarización de una Onda y Filtros Polarizadores',
    subtitle:
      'Lugar geométrico de la punta del campo eléctrico $\\mathbf{E}$ en un plano transversal y control de amplitud mediante polarizadores rotatorios.',
    guidedPrompt:
      'Comienza con polarización lineal ($\\Delta\\phi = 0^\\circ$), cambia el desfase a $90^\\circ$ con $E_x = E_y$ para obtener polarización circular y luego ajusta una amplitud para formar una elipse. En la segunda pestaña, muestra cómo un polarizador intermedio a $45^\\circ$ vuelve a permitir el paso de la onda entre dos filtros cruzados.',
    keyTakeaways: [
      'La polarización describe la trayectoria que traza la punta del vector $\\mathbf{E}$ en función del tiempo sobre un plano perpendicular a $\\mathbf{k}$.',
      'Los tres estados fundamentales son polarización lineal, circular y elíptica.',
      'Un polarizador ideal transmite únicamente la proyección del campo eléctrico paralela a su eje de transmisión (Ley de Malus).',
    ],
  },
  {
    id: 'paralela-perpendicular',
    navLabel: 'Paralela y Perp.',
    title: 'Polarización Paralela (p) y Perpendicular (s) en la Frontera',
    subtitle:
      'Orientación de los campos $\\mathbf{E}$ y $\\mathbf{H}$ respecto al plano de incidencia $xz$, ecuaciones fasoriales y condiciones de frontera en $z = 0$.',
    guidedPrompt:
      'Alterna entre polarización paralela y perpendicular manteniendo la frontera $z = 0$ resaltada. Señala cómo cambian los símbolos $\\odot$ (saliente) y $\\otimes$ (entrante) entre $\\mathbf{H}$ y $\\mathbf{E}$, y verifica en vivo que la suma de componentes tangenciales en el Medio 1 iguala al Medio 2.',
    keyTakeaways: [
      'En polarización paralela (p), $\\mathbf{E}$ yace dentro del plano de incidencia $xz$ y $\\mathbf{H}$ es perpendicular a dicho plano ($\\mathbf{a}_y$).',
      'En polarización perpendicular (s o n), $\\mathbf{E}$ es perpendicular al plano de incidencia ($\\mathbf{a}_y$) y $\\mathbf{H}$ yace dentro del plano $xz$.',
      'Cualquier polarización arbitraria puede analizarse como combinación lineal de estos dos casos ortogonales.',
    ],
  },
  {
    id: 'fresnel-brewster',
    navLabel: 'Fresnel y Brewster',
    title: 'Ecuaciones de Fresnel y Ángulo de Brewster',
    subtitle:
      'Variación de los coeficientes de reflexión $\\Gamma$ y transmisión $\\tau$ con el ángulo de incidencia $\\theta_i$ y condición de reflexión nula.',
    guidedPrompt:
      'Pulsa «Ir al Ángulo de Brewster» para ubicar exactamente $\\theta_i = \\theta_{B\\parallel}$ y mostrar que el rayo reflejado desaparece ($\\Gamma_\\parallel = 0$) mientras la componente perpendicular aún se refleja. Finalmente cambia al preset de medios magnéticos para contrastar por qué $\\theta_{B\\perp}$ no existe en dieléctricos no magnéticos.',
    keyTakeaways: [
      'El ángulo de Brewster (ángulo de polarización) es el ángulo de incidencia donde el coeficiente de reflexión se anula ($\\Gamma = 0$).',
      'En medios no magnéticos ($\\mu_1 = \\mu_2 = \\mu_0$), siempre existe $\\theta_{B\\parallel} = \\arctan(n_2/n_1)$ para polarización paralela, pero nunca existe $\\theta_{B\\perp}$.',
      'Si una onda con polarización arbitraria incide al ángulo de Brewster, la onda reflejada queda polarizada exclusivamente en forma perpendicular.',
    ],
  },
  {
    id: 'ejercicios',
    navLabel: 'Ejercicios',
    title: 'Ejercicios Guiados de Clase y Práctica Interactiva',
    subtitle:
      'Resolución paso a paso de los problemas de propagación e incidencia oblicua con visualización geométrica y verificación numérica.',
    guidedPrompt:
      'Utiliza los botones de revelación progresiva para resolver cada literal en la pizarra junto con los estudiantes antes de mostrar el resultado final, y asigna los retos interactivos para comprobar la comprensión.',
    keyTakeaways: [
      'Identifica siempre primero el vector de propagación $\\mathbf{k}$ a partir de la fase de la onda y su magnitud $k = \\beta$.',
      'Compara la dirección de $\\mathbf{E}$ con el plano de incidencia (definido por $\\mathbf{k}$ y $\\mathbf{a}_n$) para clasificar la polarización antes de elegir la fórmula de Fresnel.',
      'Verifica la consistencia del resultado comprobando que $k_{ix} = k_{rx} = k_{tx}$ y que se cumplen las relaciones entre $\\Gamma$ y $\\tau$.',
    ],
  },
];
