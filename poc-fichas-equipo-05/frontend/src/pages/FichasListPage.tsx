import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Download, Eye, MapPin, PlusCircle, Search, X } from 'lucide-react';
import {
  Badge,
  Button,
  GlassCard,
  Heading,
  Input,
  Kbd,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast
} from '@glinui/ui';
import { descargarExcelFicha, fetchFichas } from '../api/services';
import { extraerMensajeError } from '../api/client';
import { useCatalogos } from '../hooks/useCatalogos';
import { EmptyState, ErrorState, LoadingState } from '../components/ui';

export function FichasListPage() {
  const [plato, setPlato] = useState('');
  const [comunidad, setComunidad] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { data: catalogos } = useCatalogos();

  const {
    data: fichas = [],
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['fichas', { plato, comunidad }],
    queryFn: () =>
      fetchFichas({
        ...(plato.trim() ? { plato: plato.trim() } : {}),
        ...(comunidad ? { comunidad } : {})
      })
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const comunidadOptions = useMemo(
    () => [
      { label: 'Todas las comunidades', value: '' },
      ...(catalogos?.comunidad || []).map((c) => ({
        label: c.nombre,
        value: c.nombre
      }))
    ],
    [catalogos?.comunidad]
  );

  const hayFiltros = Boolean(plato.trim() || comunidad);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <Heading level={1} size="md">
            Fichas de campo
          </Heading>
          <Text variant="muted" size="sm">
            Busca un plato tradicional o filtra por comunidad para consultar o exportar su registro.
          </Text>
        </div>

        {!isLoading && !isError && (
          <Badge variant="glass" size="md">
            {fichas.length} {fichas.length === 1 ? 'ficha registrada' : 'fichas registradas'}
          </Badge>
        )}
      </div>

      {/* Filtros con superficie GlassCard de @glinui/ui */}
      <GlassCard size="sm" className="grid gap-3 sm:grid-cols-[1fr_240px_auto]">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-400"
            aria-hidden="true"
          />
          <Input
            ref={searchInputRef}
            value={plato}
            onChange={(e) => setPlato(e.target.value)}
            placeholder="Buscar por nombre del plato..."
            aria-label="Buscar por nombre del plato"
            className="pl-10 pr-12"
          />
          {!plato && (
            <Kbd size="sm" className="pointer-events-none absolute right-3 hidden sm:inline-flex">
              /
            </Kbd>
          )}
        </div>

        <Select
          value={comunidad}
          options={comunidadOptions}
          onChange={(e) => setComunidad(e.target.value)}
          aria-label="Filtrar por comunidad"
        />

        {hayFiltros && (
          <Button
            type="button"
            variant="glass"
            onClick={() => {
              setPlato('');
              setComunidad('');
            }}
          >
            <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Limpiar
          </Button>
        )}
      </GlassCard>

      {isLoading && <LoadingState message="Cargando fichas registradas..." />}
      {isError && (
        <ErrorState message={extraerMensajeError(error)} onRetry={() => refetch()} />
      )}

      {!isLoading && !isError && fichas.length === 0 && (
        <EmptyState
          title={hayFiltros ? 'Sin resultados para tu búsqueda' : 'Aún no hay fichas registradas'}
          description={
            hayFiltros
              ? 'Prueba con otro nombre de plato o limpia los filtros activos.'
              : 'Inicia el primer registro de campo con el asistente rápido.'
          }
          action={
            hayFiltros ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPlato('');
                  setComunidad('');
                }}
              >
                Limpiar filtros
              </Button>
            ) : (
              <Button
                asChild
                variant="default"
                className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
              >
                <Link to="/fichas/nueva">
                  <PlusCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Crear primera ficha
                </Link>
              </Button>
            )
          }
        />
      )}

      {!isLoading && !isError && fichas.length > 0 && (
        <>
          {/* Tabla escritorio con Table de @glinui/ui */}
          <div className="hidden md:block">
            <Table variant="glass" size="md">
              <TableHeader>
                <TableRow>
                  <TableHead>Plato</TableHead>
                  <TableHead>Comunidad</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead align="right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fichas.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell>
                      <Link to={`/fichas/${f.id}`} className="group block">
                        <p className="font-semibold transition-colors group-hover:text-[var(--color-accent)]">
                          {f.nombre_comun_plato}
                        </p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {f.nombre_lengua_local}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell>{f.comunidad}</TableCell>
                    <TableCell className="text-neutral-500 dark:text-neutral-400">
                      {f.fecha_registro}
                    </TableCell>
                    <TableCell>
                      <Badge variant="glass" size="md">
                        {f.codigo}
                      </Badge>
                    </TableCell>
                    <TableCell align="right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Exportar Excel de ${f.codigo}`}
                              onClick={() =>
                                descargarExcelFicha(f.id, f.codigo)
                                  .then(() => toast.success(`Excel ${f.codigo} descargado.`))
                                  .catch((e) => toast.error(extraerMensajeError(e)))
                              }
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent variant="frosted">Exportar Excel</TooltipContent>
                        </Tooltip>

                        <Button asChild variant="glass" size="sm">
                          <Link to={`/fichas/${f.id}`}>
                            <Eye className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                            Abrir
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Tarjetas móvil */}
          <div className="grid gap-3 md:hidden">
            {fichas.map((f) => (
              <GlassCard key={f.id} size="sm" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold">{f.nombre_comun_plato}</h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {f.nombre_lengua_local}
                    </p>
                  </div>
                  <Badge variant="glass" size="sm">
                    {f.codigo}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {f.comunidad}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {f.fecha_registro}
                  </span>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button asChild variant="glass" size="sm" className="flex-1">
                    <Link to={`/fichas/${f.id}`}>
                      <Eye className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      Abrir ficha
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Exportar Excel de ${f.codigo}`}
                    onClick={() =>
                      descargarExcelFicha(f.id, f.codigo)
                        .then(() => toast.success(`Excel ${f.codigo} descargado.`))
                        .catch((e) => toast.error(extraerMensajeError(e)))
                    }
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
