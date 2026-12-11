import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Compass, Moon, Presentation, Sun } from 'lucide-react';
import { COURSE_INFO, COURSE_MODULES, ModuleId } from './data/curriculum';
import { ThemeMode, applyTheme, getInitialTheme } from './utils/theme';
import { MathText } from './components/MathTex';
import { PlaneWaveLab } from './components/modules/PlaneWaveLab';
import { SnellLab } from './components/modules/SnellLab';
import { PolarizationLab } from './components/modules/PolarizationLab';
import { ParallelPerpendicularLab } from './components/modules/ParallelPerpendicularLab';
import { FresnelBrewsterLab } from './components/modules/FresnelBrewsterLab';
import { ExercisesLab } from './components/modules/ExercisesLab';

type TeachingMode = 'guided' | 'explore';

interface TopNavItem {
  label: string;
  target: ModuleId;
  matches: ModuleId[];
}

const TOP_NAV_ITEMS: TopNavItem[] = [
  { label: 'Incidencia', target: 'onda-plana', matches: ['onda-plana', 'snell'] },
  { label: 'Polarización', target: 'polarizacion', matches: ['polarizacion'] },
  { label: 'Paralela y Perp.', target: 'paralela-perpendicular', matches: ['paralela-perpendicular'] },
  { label: 'Fresnel y Brewster', target: 'fresnel-brewster', matches: ['fresnel-brewster'] },
  { label: 'Ejercicios', target: 'ejercicios', matches: ['ejercicios'] },
];

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('onda-plana');
  const [teachingMode, setTeachingMode] = useState<TeachingMode>('guided');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const currentIdx = COURSE_MODULES.findIndex((m) => m.id === activeModule);
  const currentMeta = COURSE_MODULES[currentIdx] ?? COURSE_MODULES[0];
  const prevMeta = currentIdx > 0 ? COURSE_MODULES[currentIdx - 1] : null;
  const nextMeta =
    currentIdx >= 0 && currentIdx < COURSE_MODULES.length - 1
      ? COURSE_MODULES[currentIdx + 1]
      : null;

  const selectModule = (id: ModuleId) => {
    setActiveModule(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActiveLab = () => {
    switch (activeModule) {
      case 'onda-plana':
        return <PlaneWaveLab />;
      case 'snell':
        return <SnellLab />;
      case 'polarizacion':
        return <PolarizationLab />;
      case 'paralela-perpendicular':
        return <ParallelPerpendicularLab />;
      case 'fresnel-brewster':
        return <FresnelBrewsterLab />;
      case 'ejercicios':
        return <ExercisesLab />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Institutional UTPL Gold hairline accent */}
      <div className="h-1 w-full bg-[#F5B800]" />

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="w-full flex items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 h-16">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => selectModule('onda-plana')}
            className="font-display text-lg font-bold tracking-tight text-[#003F6E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003F6E]"
          >
            {COURSE_INFO.subject}
          </button>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Navegación temática principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {TOP_NAV_ITEMS.map((item) => {
              const isActive = item.matches.includes(activeModule);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => selectModule(item.target)}
                  className={`relative py-5 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#003F6E] font-semibold'
                      : 'text-slate-600 hover:text-[#003F6E]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#003F6E]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B800]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#F5B800]" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#003F6E]" />
                  <span className="hidden sm:inline">Oscuro</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                setTeachingMode((m) => (m === 'guided' ? 'explore' : 'guided'))
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#003F6E] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-[#002C4E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B800]"
            >
              {teachingMode === 'guided' ? (
                <>
                  <Compass className="h-4 w-4" />
                  Cambiar a Exploración
                </>
              ) : (
                <>
                  <Presentation className="h-4 w-4" />
                  Cambiar a Clase Guiada
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Classroom Workspace */}
      <main className="w-full flex-1 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-5 sm:py-6 space-y-5">
        {/* Compact Course & Teacher Identity Header */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
            <span className="font-semibold text-[#003F6E]">{COURSE_INFO.institution}</span>
            <span aria-hidden="true">·</span>
            <span>Docente: {COURSE_INFO.teacher}</span>
            <span aria-hidden="true">·</span>
            <span>
              {teachingMode === 'guided'
                ? 'Modo Clase Guiada'
                : 'Modo Exploración Libre'}
            </span>
          </div>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between border-b border-slate-200 pb-5">
            <div className="min-w-0 flex-1 space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#003F6E]">
                {currentMeta.title}
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                <MathText text={currentMeta.subtitle} />
              </p>
            </div>

            {/* Complete 6-Module Segmented Selector */}
            <div
              role="tablist"
              aria-label="Módulos interactivos del tema"
              className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 max-w-full shrink-0"
            >
              {COURSE_MODULES.map((mod) => {
                const isSelected = mod.id === activeModule;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectModule(mod.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-white text-[#003F6E] shadow-sm font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mod.navLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guided Teaching Callout (shown cleanly in Modo Clase Guiada) */}
          {teachingMode === 'guided' && (
            <div className="rounded-xl border border-[#003F6E]/15 bg-[#EBF3F9]/60 px-5 py-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="space-y-1 max-w-5xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#003F6E]">
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Guía de demostración en aula</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  <MathText text={currentMeta.guidedPrompt} />
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  type="button"
                  disabled={!prevMeta}
                  onClick={() => prevMeta && selectModule(prevMeta.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={!nextMeta}
                  onClick={() => nextMeta && selectModule(nextMeta.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#003F6E] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#002C4E] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  Siguiente
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Active Interactive Simulation Stage */}
        <section aria-label={currentMeta.title}>{renderActiveLab()}</section>

        {/* Conceptual Synthesis Strip */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#003F6E]">
            Ideas clave para recordar
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {currentMeta.keyTakeaways.map((point, idx) => (
              <div
                key={idx}
                className={`${idx > 0 ? 'md:border-l md:border-slate-200 md:pl-4' : ''}`}
              >
                <p className="text-sm leading-relaxed text-slate-700">
                  <MathText text={point} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sequential Topic Navigation Footer Bar */}
        <nav
          aria-label="Avance entre temas"
          className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5"
        >
          <div>
            {prevMeta && (
              <button
                type="button"
                onClick={() => selectModule(prevMeta.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-[#003F6E] hover:text-[#003F6E]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{prevMeta.navLabel}</span>
              </button>
            )}
          </div>
          <div>
            {nextMeta && (
              <button
                type="button"
                onClick={() => selectModule(nextMeta.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#003F6E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#002C4E]"
              >
                <span>Continuar a {nextMeta.navLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </nav>
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="w-full flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-5 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-[#003F6E]">{COURSE_INFO.subject}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{COURSE_INFO.topicTitle}</span>
          </div>
          <div>
            <span>Docente: {COURSE_INFO.teacher}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{COURSE_INFO.institution}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
