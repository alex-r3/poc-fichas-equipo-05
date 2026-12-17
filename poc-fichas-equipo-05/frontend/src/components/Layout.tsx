import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Moon, PlusCircle, Sun } from 'lucide-react';
import {
  Badge,
  Button,
  GlassNavbar,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@glinui/ui';

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isNew = location.pathname === '/fichas/nueva';

  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('fichas_theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('fichas_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('fichas_theme', 'light');
    }
  }, [dark]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--color-background)] text-[var(--color-foreground)]">
      {/* Fondo ambiental sutil para resaltar superficies Liquid Glass de @glinui/ui */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/[0.08] blur-3xl dark:bg-emerald-400/[0.08]" />
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-teal-500/[0.06] blur-3xl dark:bg-teal-400/[0.07]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-amber-500/[0.05] blur-3xl dark:bg-amber-400/[0.05]" />
      </div>

      <GlassNavbar size="md" className="border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-1 py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-accent-foreground)] shadow-sm">
              <BookOpenText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold leading-tight sm:text-base">
                  Fichas de Campo
                </p>
                <Badge variant="glass" size="sm" className="hidden sm:inline-flex">
                  PoC
                </Badge>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Saberes Ancestrales
              </p>
            </div>
          </Link>

          <nav aria-label="Acciones principales" className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="glass"
                  size="sm"
                  aria-label={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
                  onClick={() => setDark((d) => !d)}
                  className="h-9 w-9 px-0"
                >
                  {dark ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent variant="frosted">
                {dark ? 'Tema claro' : 'Tema oscuro'}
              </TooltipContent>
            </Tooltip>

            {isNew ? (
              <Button asChild variant="glass" size="md">
                <Link to="/">
                  <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  <span>Listado</span>
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                variant="default"
                size="md"
                className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)] hover:opacity-95"
              >
                <Link to="/fichas/nueva">
                  <PlusCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  <span>Nueva ficha</span>
                </Link>
              </Button>
            )}
          </nav>
        </div>
      </GlassNavbar>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>

      <footer className="mt-8">
        <Separator variant="gradient" size="sm" />
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-neutral-500 sm:flex-row sm:px-6 dark:text-neutral-400">
          <span>Registro Digital de Fichas de Campo — Saberes Ancestrales</span>
          <span>Diseñado con @glinui/ui &amp; @glinui/tokens</span>
        </div>
      </footer>
    </div>
  );
}
