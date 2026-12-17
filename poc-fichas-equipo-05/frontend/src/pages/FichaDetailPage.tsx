import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Image as ImageIcon,
  MapPin,
  Trash2,
  User
} from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Chip,
  GlassBreadcrumb,
  GlassCard,
  Heading,
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  toast
} from '@glinui/ui';
import {
  descargarExcelFicha,
  eliminarFicha,
  fetchFichaById,
  fetchResumenFicha
} from '../api/services';
import { extraerMensajeError, resolverUrlEvidencia } from '../api/client';
import { ConfirmDialog, ErrorState, LoadingState } from '../components/ui';

export function FichaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [modalEliminar, setModalEliminar] = useState(false);
  const [imagenAmpliada, setImagenAmpliada] = useState<{ url: string; titulo: string } | null>(
    null
  );

  const {
    data: ficha,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['ficha', id],
    queryFn: () => fetchFichaById(id!),
    enabled: Boolean(id)
  });

  const { data: resumen } = useQuery({
    queryKey: ['ficha-resumen', ficha?.id],
    queryFn: () => fetchResumenFicha(ficha!.id),
    enabled: Boolean(ficha?.id)
  });

  const deleteMut = useMutation({
    mutationFn: () => eliminarFicha(ficha!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fichas'] });
      toast.success(`Ficha ${ficha?.codigo} eliminada.`);
      navigate('/');
    },
    onError: (err) => toast.error(extraerMensajeError(err))
  });

  if (isLoading) return <LoadingState message="Cargando ficha..." />;
  if (isError || !ficha) {
    return (
      <ErrorState
        message={extraerMensajeError(error) || 'Ficha no encontrada.'}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <GlassBreadcrumb
            items={[
              { id: 'listado', label: 'Fichas de campo', onClick: () => navigate('/') },
              { id: 'detalle', label: ficha.codigo }
            ]}
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <Heading level={1} size="md">
              {ficha.nombre_comun_plato}
            </Heading>
            <Badge
              variant="default"
              size="lg"
              className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
            >
              {ficha.codigo}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {ficha.comunidad} ({ficha.altitud_msnm} m s. n. m.)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {ficha.fecha_registro}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="default"
            className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
            onClick={() =>
              descargarExcelFicha(ficha.id, ficha.codigo)
                .then(() => toast.success('Archivo Excel descargado.'))
                .catch((e) => toast.error(extraerMensajeError(e)))
            }
          >
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Exportar Excel
          </Button>
          <Button
            type="button"
            variant="outline"
            className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
            onClick={() => setModalEliminar(true)}
          >
            <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Eliminar
          </Button>
        </div>
      </div>

      {/* Resumen automático (RF-13) */}
      {resumen && (
        <GlassCard size="md" className="space-y-4">
          <CardTitle className="text-base">Resumen automático</CardTitle>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="matte" size="sm">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Ingredientes</p>
              <p className="mt-1 text-xl font-semibold">
                {resumen.total_ingredientes}{' '}
                <span className="text-xs font-normal text-neutral-500">
                  ({resumen.ingredientes_indispensables} indispensables)
                </span>
              </p>
            </Card>
            <Card variant="matte" size="sm">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Pasos registrados</p>
              <p className="mt-1 text-xl font-semibold">{resumen.pasos_registrados}</p>
            </Card>
            <Card variant="matte" size="sm">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Tiempo declarado (entrevista)
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xl font-semibold">
                <Clock className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                {resumen.tiempo_total_declarado_horas} h
              </p>
            </Card>
            <Card
              variant="glass"
              size="sm"
              className="border-emerald-500/25 bg-emerald-500/[0.08]"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Tiempo calculado (suma de pasos)
              </p>
              <p className="mt-1 text-xl font-semibold text-emerald-800 dark:text-emerald-200">
                {resumen.tiempo_total_pasos_min} min{' '}
                <span className="text-xs font-normal">
                  ({resumen.tiempo_total_pasos_horas} h)
                </span>
              </p>
            </Card>
          </div>

          {resumen.aviso_tiempo ? (
            <Alert variant="warning">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{resumen.aviso_tiempo}</AlertDescription>
            </Alert>
          ) : (
            <Alert variant="success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>
                El tiempo declarado y el calculado por pasos coinciden.
              </AlertDescription>
            </Alert>
          )}
        </GlassCard>
      )}

      {/* Navegación por pestañas de @glinui/ui */}
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList variant="glass" size="md" className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="general" variant="glass">
            Ficha general
          </TabsTrigger>
          <TabsTrigger value="ingredientes" variant="glass">
            Ingredientes ({ficha.ingredientes?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="pasos" variant="glass">
            Preparación ({ficha.pasos?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" variant="ghost" className="p-0">
          <div className="grid gap-6 lg:grid-cols-2">
            <GlassCard size="md" className="space-y-4">
              <CardHeader className="p-0">
                <CardTitle className="flex items-center gap-2 text-base">
                  <User className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
                  Registro e informante
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-0">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Código informante
                    </dt>
                    <dd className="font-medium">{ficha.informante?.codigo || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Rol en la comunidad
                    </dt>
                    <dd className="font-medium">{ficha.informante?.rol_comunidad || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Rango de edad / Sexo
                    </dt>
                    <dd className="font-medium">
                      {ficha.informante?.rango_edad} · {ficha.informante?.sexo}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Idioma de la entrevista
                    </dt>
                    <dd className="font-medium">{ficha.idioma_entrevista}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Años preparando
                    </dt>
                    <dd className="font-medium">{ficha.anios_preparando} años</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      ¿De quién aprendió?
                    </dt>
                    <dd className="font-medium">{ficha.aprendio_de}</dd>
                  </div>
                </dl>
                {ficha.relato_aprendizaje && (
                  <Text
                    variant="muted"
                    size="sm"
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--glass-1-surface)] p-3"
                  >
                    {ficha.relato_aprendizaje}
                  </Text>
                )}
              </CardContent>
            </GlassCard>

            <GlassCard size="md" className="space-y-4">
              <CardHeader className="p-0">
                <CardTitle className="text-base">Plato y significado</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-0">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Nombre en lengua local
                    </dt>
                    <dd className="font-medium">{ficha.nombre_lengua_local}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">Tipo de plato</dt>
                    <dd className="font-medium">{ficha.tipo_plato}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">
                      Ocasión principal
                    </dt>
                    <dd className="font-medium">{ficha.ocasion_principal}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400">Frecuencia</dt>
                    <dd className="font-medium">{ficha.frecuencia}</dd>
                  </div>
                </dl>
                {ficha.frecuencia_motivo && (
                  <Alert variant="warning">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>Motivo de baja preparación</AlertTitle>
                    <AlertDescription>{ficha.frecuencia_motivo}</AlertDescription>
                  </Alert>
                )}
                <div className="flex flex-wrap gap-2">
                  {(ficha.significados || []).map((s) => (
                    <Badge key={s.orden} variant="glass" size="md">
                      {s.orden}. {s.significado}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </GlassCard>
          </div>
        </TabsContent>

        <TabsContent value="ingredientes" variant="ghost" className="p-0">
          <GlassCard size="md">
            <CardContent className="grid gap-3 p-0 sm:grid-cols-2">
              {(ficha.ingredientes || []).map((ing) => (
                <Card key={ing.id} variant="outline" size="sm" className="space-y-2 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        N.º {ing.orden} — {ing.nombre_comun}
                      </p>
                      {ing.nombre_local && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {ing.nombre_local}
                        </p>
                      )}
                    </div>
                    {ing.es_indispensable && (
                      <Badge variant="success" size="sm">
                        Indispensable
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {ing.cantidad} · {ing.unidad} · {ing.categoria} ({ing.parte_utilizada})
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Obtención: {ing.obtencion} · Disponibilidad:{' '}
                    <strong className="text-[var(--color-foreground)]">
                      {ing.disponibilidad_actual}
                    </strong>
                  </p>
                  {(ing.disponibilidades || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ing.disponibilidades!.map((d) => (
                        <Chip key={d.periodo} variant="glass" size="sm">
                          {d.periodo}
                        </Chip>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </CardContent>
          </GlassCard>
        </TabsContent>

        <TabsContent value="pasos" variant="ghost" className="p-0">
          <GlassCard size="md" className="space-y-4">
            {(ficha.pasos || []).map((p) => {
              const imgUrl = resolverUrlEvidencia(p.url_evidencia);
              return (
                <Card
                  key={p.id}
                  variant="outline"
                  size="sm"
                  className="flex flex-col gap-4 sm:flex-row"
                >
                  <div className="flex-1 space-y-1.5 text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant="glass" size="sm">
                        Paso {p.orden}
                      </Badge>
                      <span className="text-xs font-medium text-neutral-500">
                        {p.tiempo_min} min
                      </span>
                    </div>
                    <p>{p.descripcion}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Técnica: {p.tecnica_culinaria} · Utensilio: {p.utensilio} · Equipo:{' '}
                      {p.equipo} · Responsable: {p.responsable}
                    </p>
                    {p.gesto_ritual && (
                      <p className="text-xs italic text-neutral-500 dark:text-neutral-400">
                        Gesto ritual: {p.gesto_ritual}
                      </p>
                    )}
                    {(p.ingredientes_usados || []).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {p.ingredientes_usados!.map((i) => (
                          <Chip key={i.id} variant="glass" tone="info" size="sm">
                            N.º {i.orden} {i.nombre_comun}
                          </Chip>
                        ))}
                      </div>
                    )}
                  </div>

                  {imgUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setImagenAmpliada({ url: imgUrl, titulo: `Evidencia del paso ${p.orden}` })
                      }
                      className="group relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-[var(--color-border)] sm:w-44"
                    >
                      <img
                        src={imgUrl}
                        alt={`Evidencia del paso ${p.orden}`}
                        className="h-full w-full object-cover transition-transform duration-normal group-hover:scale-105"
                      />
                    </button>
                  ) : (
                    <div className="flex h-24 w-full shrink-0 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--glass-1-surface)] text-xs text-neutral-400 sm:h-32 sm:w-44">
                      <ImageIcon className="mr-1.5 h-4 w-4" aria-hidden="true" /> Sin foto
                    </div>
                  )}
                </Card>
              );
            })}
          </GlassCard>
        </TabsContent>
      </Tabs>

      <Modal open={Boolean(imagenAmpliada)} onOpenChange={(o) => !o && setImagenAmpliada(null)}>
        <ModalContent variant="frosted" size="lg">
          <ModalHeader>
            <ModalTitle>{imagenAmpliada?.titulo}</ModalTitle>
          </ModalHeader>
          {imagenAmpliada && (
            <img
              src={imagenAmpliada.url}
              alt={imagenAmpliada.titulo}
              className="max-h-[70vh] w-full rounded-xl object-contain"
            />
          )}
        </ModalContent>
      </Modal>

      <ConfirmDialog
        open={modalEliminar}
        title={`¿Eliminar la ficha ${ficha.codigo}?`}
        description="Esta acción eliminará la ficha completa junto con todos sus ingredientes, pasos y evidencias fotográficas. No se puede deshacer."
        confirmLabel="Sí, eliminar ficha"
        loading={deleteMut.isPending}
        onCancel={() => setModalEliminar(false)}
        onConfirm={() => deleteMut.mutate()}
      />
    </div>
  );
}
