import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronsUpDown,
  Clock,
  Edit3,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  RotateCcw,
  Sparkles,
  UserCheck
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  GlassCard,
  Heading,
  Input,
  Label,
  MorphingTabs,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Separator,
  StatusDot,
  Text,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
  toast
} from '@glinui/ui';
import { crearFicha, fetchInformantes, subirEvidenciaPaso } from '../api/services';
import { extraerMensajeError } from '../api/client';
import { useCatalogos } from '../hooks/useCatalogos';
import { CatalogSelect } from '../components/CatalogSelect';
import { IngredienteCard, isIngredienteCompleto } from '../components/wizard/IngredienteCard';
import { PasoCard, isPasoCompleto } from '../components/wizard/PasoCard';
import {
  ESTADO_INICIAL_WIZARD,
  crearIngredienteVacio,
  crearPasoVacio,
  type FichaWizardState
} from '../components/wizard/tiposWizard';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  WizardStepper,
  type WizardStepMeta
} from '../components/ui';

const DRAFT_STORAGE_KEY = 'fichas_campo_borrador_v1';
const LAST_LOCATION_KEY = 'fichas_campo_ultima_ubicacion_v1';

interface UltimaUbicacion {
  comunidad: string;
  altitud_msnm: string;
  latitud: string;
  longitud: string;
  idioma_entrevista: string;
}

const TIEMPOS_PLATO_RAPIDOS = ['0.5', '1', '1.5', '2', '3', '4'];

function cargarBorrador(): { form: FichaWizardState; step: number; hasDraft: boolean } {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { form: ESTADO_INICIAL_WIZARD, step: 0, hasDraft: false };
    const parsed = JSON.parse(raw) as { form?: Partial<FichaWizardState>; step?: number };
    if (!parsed?.form) return { form: ESTADO_INICIAL_WIZARD, step: 0, hasDraft: false };

    const merged: FichaWizardState = {
      ...ESTADO_INICIAL_WIZARD,
      ...parsed.form,
      ingredientes: Array.isArray(parsed.form.ingredientes) ? parsed.form.ingredientes : [],
      pasos: Array.isArray(parsed.form.pasos)
        ? parsed.form.pasos.map((p) => ({ ...p, evidenciaFile: null }))
        : []
    };

    const tieneContenido = Boolean(
      merged.comunidad ||
        merged.informante_codigo ||
        merged.informante_id ||
        merged.nombre_comun_plato ||
        merged.ingredientes.length > 0 ||
        merged.pasos.length > 0
    );

    return {
      form: merged,
      step: typeof parsed.step === 'number' ? Math.max(0, Math.min(4, parsed.step)) : 0,
      hasDraft: tieneContenido
    };
  } catch {
    return { form: ESTADO_INICIAL_WIZARD, step: 0, hasDraft: false };
  }
}

function cargarUltimaUbicacion(): UltimaUbicacion | null {
  try {
    const raw = localStorage.getItem(LAST_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UltimaUbicacion;
    return parsed?.comunidad ? parsed : null;
  } catch {
    return null;
  }
}

export function NuevaFichaPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: catalogos, isLoading, isError, error, refetch } = useCatalogos();
  const { data: informantes = [] } = useQuery({
    queryKey: ['informantes'],
    queryFn: fetchInformantes
  });

  const initialDraft = useMemo(() => cargarBorrador(), []);
  const ultimaUbicacion = useMemo(() => cargarUltimaUbicacion(), []);

  const [step, setStep] = useState(initialDraft.step);
  const [maxVisitedStep, setMaxVisitedStep] = useState(initialDraft.step);
  const [form, setForm] = useState<FichaWizardState>(initialDraft.form);
  const [borradorRestaurado, setBorradorRestaurado] = useState(initialDraft.hasDraft);
  const [modalReiniciar, setModalReiniciar] = useState(false);

  const [enviando, setEnviando] = useState(false);
  const [estadoEnvio, setEstadoEnvio] = useState<string>('');
  const [buscandoGps, setBuscandoGps] = useState(false);
  const [openInformante, setOpenInformante] = useState(false);
  const [intentoPaso, setIntentoPaso] = useState<Record<number, boolean>>({});
  const [ingredienteAEliminar, setIngredienteAEliminar] = useState<{
    idx: number;
    pasosAfectados: number[];
  } | null>(null);

  const motivoRef = useRef<HTMLTextAreaElement>(null);

  // Guardado automático continuo en localStorage (sin objetos File no serializables)
  useEffect(() => {
    try {
      const serializable: FichaWizardState = {
        ...form,
        pasos: form.pasos.map((p) => ({ ...p, evidenciaFile: null }))
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ form: serializable, step }));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [form, step]);

  // Auto-foco anticipado cuando aparece el motivo de baja preparación
  useEffect(() => {
    if (form.frecuencia === 'Ya casi no se prepara') {
      setTimeout(() => motivoRef.current?.focus(), 60);
    }
  }, [form.frecuencia]);

  const informanteSeleccionado = useMemo(
    () => informantes.find((i) => String(i.id) === form.informante_id) || null,
    [informantes, form.informante_id]
  );

  function setField<K extends keyof FichaWizardState>(key: K, val: FichaWizardState[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function obtenerGpsActual() {
    if (!('geolocation' in navigator)) {
      toast.error('Tu navegador o dispositivo no soporta geolocalización.');
      return;
    }
    setBuscandoGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, altitude } = pos.coords;
        setForm((prev) => ({
          ...prev,
          latitud: latitude.toFixed(6),
          longitud: longitude.toFixed(6),
          altitud_msnm:
            altitude !== null && !prev.altitud_msnm
              ? String(Math.round(altitude))
              : prev.altitud_msnm
        }));
        toast.success('Ubicación GPS aplicada.');
        setBuscandoGps(false);
      },
      () => {
        toast.error('No se pudo obtener la ubicación GPS. Verifica los permisos.');
        setBuscandoGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function sugerirCodigoInformante() {
    const baseComunidad = (form.comunidad || 'CAM')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 3)
      .toUpperCase();
    const prefijo = baseComunidad || 'CAM';
    const siguiente = String(informantes.length + 1).padStart(3, '0');
    setField('informante_codigo', `INF-${prefijo}-${siguiente}`);
  }

  function aplicarUbicacionGuardada(u: UltimaUbicacion) {
    setForm((prev) => ({
      ...prev,
      comunidad: u.comunidad || prev.comunidad,
      altitud_msnm: u.altitud_msnm || prev.altitud_msnm,
      latitud: u.latitud || prev.latitud,
      longitud: u.longitud || prev.longitud,
      idioma_entrevista: u.idioma_entrevista || prev.idioma_entrevista
    }));
    toast.success(`Datos de ubicación de ${u.comunidad} aplicados.`);
  }

  function reiniciarFormulario() {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setForm({
      ...ESTADO_INICIAL_WIZARD,
      fecha_registro: new Date().toISOString().slice(0, 10)
    });
    setStep(0);
    setMaxVisitedStep(0);
    setIntentoPaso({});
    setBorradorRestaurado(false);
    setModalReiniciar(false);
    toast.success('Formulario reiniciado.');
  }

  if (isLoading) return <LoadingState message="Cargando catálogos del instrumento..." />;
  if (isError || !catalogos) {
    return <ErrorState message={extraerMensajeError(error)} onRetry={() => refetch()} />;
  }

  const totalMinPasos = form.pasos.reduce((acc, p) => acc + (Number(p.tiempo_min) || 0), 0);
  const totalHorasPasos = (totalMinPasos / 60).toFixed(2);
  const diferenciaTiempo = Math.abs(
    Number(totalHorasPasos) - Number(form.tiempo_total_horas || 0)
  );

  const ingredientesCompletos = form.ingredientes.filter(isIngredienteCompleto).length;
  const pasosCompletos = form.pasos.filter(isPasoCompleto).length;

  function validarPaso(targetStep: number): string | null {
    if (targetStep === 0) {
      if (!form.fecha_registro || !form.comunidad || !form.altitud_msnm) {
        return 'Completa fecha de registro, comunidad y altitud.';
      }
      if ((form.latitud && !form.longitud) || (!form.latitud && form.longitud)) {
        return 'Ingresa latitud y longitud juntas, o deja ambos campos vacíos.';
      }
      if (form.usarInformanteExistente) {
        if (!form.informante_id) return 'Selecciona un informante existente.';
      } else {
        if (
          !form.informante_codigo.trim() ||
          !form.rango_edad ||
          !form.sexo ||
          !form.rol_comunidad
        ) {
          return 'Completa código, rango de edad, sexo y rol del informante.';
        }
      }
      if (!form.idioma_entrevista || form.anios_preparando === '' || !form.aprendio_de) {
        return 'Completa idioma de la entrevista, años preparando y de quién aprendió.';
      }
    }

    if (targetStep === 1) {
      if (
        !form.nombre_comun_plato.trim() ||
        !form.nombre_lengua_local.trim() ||
        !form.tipo_plato ||
        !form.ocasion_principal ||
        !form.frecuencia ||
        !form.tiempo_total_horas ||
        !form.quien_prepara_actual
      ) {
        return 'Completa todos los campos obligatorios del plato.';
      }
      if (form.frecuencia === 'Ya casi no se prepara' && !form.frecuencia_motivo.trim()) {
        return 'Explica el motivo por el que ya casi no se prepara el plato.';
      }
    }

    if (targetStep === 2) {
      for (let i = 0; i < form.ingredientes.length; i++) {
        if (!isIngredienteCompleto(form.ingredientes[i])) {
          return `Completa los campos obligatorios del ingrediente N.º ${i + 1}.`;
        }
      }
    }

    if (targetStep === 3) {
      for (let i = 0; i < form.pasos.length; i++) {
        if (!isPasoCompleto(form.pasos[i])) {
          return `Completa los campos obligatorios del paso ${i + 1} (tiempo mayor a 0 minutos).`;
        }
      }
    }

    return null;
  }

  const stepsMeta: WizardStepMeta[] = [
    {
      label: 'Informante',
      hint: 'Ubicación e informante',
      completed: validarPaso(0) === null
    },
    {
      label: 'Plato',
      hint: 'Identidad, frecuencia y significado',
      completed: validarPaso(1) === null
    },
    {
      label: 'Ingredientes',
      hint: `${form.ingredientes.length} agregado(s)`,
      completed: form.ingredientes.length > 0 && validarPaso(2) === null
    },
    {
      label: 'Preparación',
      hint: `${form.pasos.length} paso(s) · ${totalMinPasos} min`,
      completed: form.pasos.length > 0 && validarPaso(3) === null
    },
    {
      label: 'Revisión',
      hint: 'Consentimiento y confirmación',
      completed: form.consentimiento_informado
    }
  ];

  function ejecutarEliminacionIngrediente(idx: number) {
    const ordenEliminado = idx + 1;
    const nuevosIngs = form.ingredientes.filter((_, i) => i !== idx);
    const nuevosPasos = form.pasos.map((p) => ({
      ...p,
      ingredientes_ordenes: p.ingredientes_ordenes
        .filter((o) => o !== ordenEliminado)
        .map((o) => (o > ordenEliminado ? o - 1 : o))
    }));
    setForm((prev) => ({
      ...prev,
      ingredientes: nuevosIngs,
      pasos: nuevosPasos
    }));
    setIngredienteAEliminar(null);
  }

  function solicitarEliminarIngrediente(idx: number) {
    const orden = idx + 1;
    const pasosAfectados = form.pasos
      .map((p, pIdx) => (p.ingredientes_ordenes.includes(orden) ? pIdx + 1 : null))
      .filter((n): n is number => n !== null);

    if (pasosAfectados.length > 0) {
      setIngredienteAEliminar({ idx, pasosAfectados });
    } else {
      ejecutarEliminacionIngrediente(idx);
    }
  }

  function duplicarIngrediente(idx: number) {
    const orig = form.ingredientes[idx];
    const copia = {
      ...orig,
      tempId: crypto.randomUUID(),
      nombre_comun: '',
      nombre_local: '',
      nombre_cientifico: '',
      cantidad: ''
    };
    const siguiente = [...form.ingredientes];
    siguiente.splice(idx + 1, 0, copia);
    setField('ingredientes', siguiente);
    toast.success('Ingrediente duplicado. Escribe el nuevo nombre y cantidad.');
  }

  function duplicarPaso(idx: number) {
    const orig = form.pasos[idx];
    const copia = {
      ...orig,
      tempId: crypto.randomUUID(),
      descripcion: '',
      gesto_ritual: '',
      evidenciaFile: null
    };
    const siguiente = [...form.pasos];
    siguiente.splice(idx + 1, 0, copia);
    setField('pasos', siguiente);
    toast.success('Paso duplicado con la misma técnica, utensilio y equipo.');
  }

  function moverPaso(idx: number, direction: -1 | 1) {
    const target = idx + direction;
    if (target < 0 || target >= form.pasos.length) return;
    const copy = [...form.pasos];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setField('pasos', copy);
  }

  function avanzar() {
    setIntentoPaso((prev) => ({ ...prev, [step]: true }));
    const err = validarPaso(step);
    if (err) {
      toast.error(err);
      return;
    }
    const nextStep = Math.min(step + 1, stepsMeta.length - 1);
    setStep(nextStep);
    setMaxVisitedStep((m) => Math.max(m, nextStep));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function irAPaso(idx: number) {
    setStep(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function guardarFicha() {
    if (!form.consentimiento_informado) {
      toast.error('Debes confirmar el consentimiento informado del informante (RF-14).');
      return;
    }

    setEnviando(true);
    setEstadoEnvio('Registrando ficha...');
    try {
      const significados = [form.significado_1, form.significado_2, form.significado_3].filter(
        Boolean
      );

      const payload: Record<string, unknown> = {
        consentimiento_informado: true,
        fecha_registro: form.fecha_registro,
        comunidad: form.comunidad,
        altitud_msnm: Number(form.altitud_msnm),
        ...(form.latitud && form.longitud
          ? { latitud: Number(form.latitud), longitud: Number(form.longitud) }
          : {}),
        idioma_entrevista: form.idioma_entrevista,
        anios_preparando: Number(form.anios_preparando),
        aprendio_de: form.aprendio_de,
        ...(form.relato_aprendizaje.trim()
          ? { relato_aprendizaje: form.relato_aprendizaje.trim() }
          : {}),
        nombre_comun_plato: form.nombre_comun_plato.trim(),
        nombre_lengua_local: form.nombre_lengua_local.trim(),
        tipo_plato: form.tipo_plato,
        ocasion_principal: form.ocasion_principal,
        frecuencia: form.frecuencia,
        ...(form.frecuencia === 'Ya casi no se prepara'
          ? { frecuencia_motivo: form.frecuencia_motivo.trim() }
          : {}),
        tiempo_total_horas: Number(form.tiempo_total_horas),
        quien_prepara_actual: form.quien_prepara_actual,
        ...(form.como_come ? { como_come: form.como_come } : {}),
        ...(form.como_sirve ? { como_sirve: form.como_sirve } : {}),
        ...(form.orden_servicio ? { orden_servicio: form.orden_servicio } : {}),
        ...(form.comida_dia ? { comida_dia: form.comida_dia } : {}),
        significados,
        ingredientes: form.ingredientes.map((ing) => ({
          nombre_comun: ing.nombre_comun.trim(),
          ...(ing.nombre_local.trim() ? { nombre_local: ing.nombre_local.trim() } : {}),
          ...(ing.nombre_cientifico.trim()
            ? { nombre_cientifico: ing.nombre_cientifico.trim() }
            : {}),
          categoria: ing.categoria,
          ...(ing.valor_energetico ? { valor_energetico: ing.valor_energetico } : {}),
          parte_utilizada: ing.parte_utilizada,
          unidad: ing.unidad,
          cantidad: ing.cantidad.trim(),
          procesamiento_previo: ing.procesamiento_previo,
          es_indispensable: ing.es_indispensable,
          obtencion: ing.obtencion,
          disponibilidad_actual: ing.disponibilidad_actual,
          disponibilidades: ing.disponibilidades
        })),
        pasos: form.pasos.map((p) => ({
          descripcion: p.descripcion.trim(),
          tecnica_culinaria: p.tecnica_culinaria,
          ...(p.tecnica_local ? { tecnica_local: p.tecnica_local } : {}),
          utensilio: p.utensilio,
          equipo: p.equipo,
          tiempo_min: Number(p.tiempo_min),
          responsable: p.responsable,
          ...(p.gesto_ritual.trim() ? { gesto_ritual: p.gesto_ritual.trim() } : {}),
          ingredientes_ordenes: p.ingredientes_ordenes
        }))
      };

      if (form.usarInformanteExistente) {
        payload.informante_id = Number(form.informante_id);
      } else {
        payload.informante = {
          codigo: form.informante_codigo.trim(),
          rango_edad: form.rango_edad,
          sexo: form.sexo,
          rol_comunidad: form.rol_comunidad
        };
      }

      const fichaCreada = await crearFicha(payload);

      const pasosCreados = fichaCreada.pasos || [];
      const conEvidencia = form.pasos.filter((p) => Boolean(p.evidenciaFile)).length;
      if (conEvidencia > 0) {
        setEstadoEnvio(`Subiendo ${conEvidencia} evidencia(s)...`);
      }

      for (let i = 0; i < form.pasos.length; i++) {
        const archivo = form.pasos[i].evidenciaFile;
        const pasoBackend = pasosCreados.find((pb) => pb.orden === i + 1);
        if (archivo && pasoBackend) {
          await subirEvidenciaPaso(fichaCreada.id, pasoBackend.id, archivo);
        }
      }

      // Guardar última ubicación para agilizar la siguiente entrevista en la misma comunidad
      localStorage.setItem(
        LAST_LOCATION_KEY,
        JSON.stringify({
          comunidad: form.comunidad,
          altitud_msnm: form.altitud_msnm,
          latitud: form.latitud,
          longitud: form.longitud,
          idioma_entrevista: form.idioma_entrevista
        })
      );
      localStorage.removeItem(DRAFT_STORAGE_KEY);

      queryClient.invalidateQueries({ queryKey: ['fichas'] });
      queryClient.invalidateQueries({ queryKey: ['informantes'] });
      toast.success(`Ficha registrada con el código ${fichaCreada.codigo}.`);
      navigate(`/fichas/${fichaCreada.id}`);
    } catch (err) {
      toast.error(extraerMensajeError(err));
    } finally {
      setEnviando(false);
      setEstadoEnvio('');
    }
  }

  const mostrarError = Boolean(intentoPaso[step]);

  return (
    <div className="space-y-6">
      {/* Encabezado y estado de auto-guardado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Heading level={1} size="md">
            Nueva ficha de campo
          </Heading>
          <Text variant="muted" size="sm" className="mt-0.5">
            Los campos con <span className="text-rose-600 dark:text-rose-400">*</span> son
            obligatorios. Usa los atajos rápidos para agilizar la entrevista.
          </Text>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="glass" size="md" className="gap-2">
            <StatusDot status="success" size="sm" />
            <span>Autoguardado activo</span>
          </Badge>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalReiniciar(true)}
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Reiniciar
              </Button>
            </TooltipTrigger>
            <TooltipContent variant="frosted">Limpia el borrador y empieza de cero</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {borradorRestaurado && (
        <Alert variant="info" size="sm" className="flex items-center justify-between gap-3">
          <div>
            <AlertTitle className="text-xs font-semibold">Borrador recuperado</AlertTitle>
            <AlertDescription className="text-xs">
              Continuaste exactamente donde dejaste la ficha anterior (las fotos deben volver a
              adjuntarse si recargaste la página).
            </AlertDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setBorradorRestaurado(false)}
          >
            Entendido
          </Button>
        </Alert>
      )}

      <WizardStepper
        steps={stepsMeta}
        currentStep={step}
        maxVisitedStep={maxVisitedStep}
        onStepClick={irAPaso}
      />

      {/* Paso 1: Registro e informante */}
      {step === 0 && (
        <GlassCard size="md" className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Datos del registro e informante</CardTitle>
              <CardDescription>
                Completa primero la ubicación e identifica a la persona portadora del saber.
              </CardDescription>
            </div>

            <div className="flex flex-wrap gap-2">
              {ultimaUbicacion && !form.comunidad && (
                <Button
                  type="button"
                  variant="liquid"
                  size="sm"
                  onClick={() => aplicarUbicacionGuardada(ultimaUbicacion)}
                >
                  <Sparkles className="mr-1.5 h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                  Usar última ubicación ({ultimaUbicacion.comunidad})
                </Button>
              )}

              <Button
                type="button"
                variant="glass"
                size="sm"
                disabled={buscandoGps}
                onClick={obtenerGpsActual}
              >
                {buscandoGps ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Navigation className="mr-1.5 h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                )}
                {buscandoGps ? 'Ubicando...' : 'Obtener GPS actual'}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field
              label="Fecha de registro"
              required
              error={mostrarError && !form.fecha_registro ? 'Selecciona la fecha.' : undefined}
            >
              <Input
                type="date"
                value={form.fecha_registro}
                onChange={(e) => setField('fecha_registro', e.target.value)}
              />
            </Field>

            <CatalogSelect
              label="Comunidad"
              required
              value={form.comunidad}
              options={catalogos.comunidad || []}
              error={mostrarError && !form.comunidad ? 'Selecciona una comunidad.' : undefined}
              onChange={(v) => setField('comunidad', v)}
            />

            <Field
              label="Altitud (m s. n. m.)"
              required
              tooltip="Altura sobre el nivel del mar de la comunidad donde se realiza la entrevista."
              error={mostrarError && !form.altitud_msnm ? 'Ingresa la altitud.' : undefined}
            >
              <Input
                type="number"
                placeholder="Ej. 2860"
                value={form.altitud_msnm}
                onChange={(e) => setField('altitud_msnm', e.target.value)}
              />
            </Field>

            <Field
              label="Latitud GPS"
              helperText="Opcional. Completa junto con longitud."
              error={
                mostrarError && !form.latitud && form.longitud
                  ? 'Falta la latitud para completar el par GPS.'
                  : undefined
              }
            >
              <Input
                type="number"
                step="any"
                placeholder="Ej. 0.1945"
                value={form.latitud}
                onChange={(e) => setField('latitud', e.target.value)}
              />
            </Field>

            <Field
              label="Longitud GPS"
              helperText="Opcional. Completa junto con latitud."
              error={
                mostrarError && form.latitud && !form.longitud
                  ? 'Falta la longitud para completar el par GPS.'
                  : undefined
              }
            >
              <Input
                type="number"
                step="any"
                placeholder="Ej. -78.0672"
                value={form.longitud}
                onChange={(e) => setField('longitud', e.target.value)}
              />
            </Field>
          </div>

          <Separator variant="gradient" />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">Información de la persona informante</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Si ya entrevistaste a esta persona antes, selecciónala para evitar reescribir sus
                  datos.
                </p>
              </div>

              <MorphingTabs
                size="sm"
                variant="glass"
                activeId={form.usarInformanteExistente ? 'existente' : 'nuevo'}
                onTabChange={(id) => setField('usarInformanteExistente', id === 'existente')}
                items={[
                  { id: 'nuevo', label: 'Nuevo informante' },
                  {
                    id: 'existente',
                    label: `Ya registrado (${informantes.length})`,
                    disabled: informantes.length === 0
                  }
                ]}
              />
            </div>

            {form.usarInformanteExistente ? (
              <div className="space-y-3">
                <Field
                  label="Buscar informante registrado"
                  required
                  className="max-w-xl"
                  error={
                    mostrarError && !form.informante_id
                      ? 'Selecciona un informante de la lista.'
                      : undefined
                  }
                >
                  <Popover open={openInformante} onOpenChange={setOpenInformante}>
                    <PopoverTrigger
                      type="button"
                      variant="default"
                      className={cn(
                        'h-10 w-full justify-between rounded-xl px-3.5 text-sm font-medium',
                        !informanteSeleccionado && 'text-neutral-400'
                      )}
                    >
                      <span className="truncate">
                        {informanteSeleccionado
                          ? `${informanteSeleccionado.codigo} — ${informanteSeleccionado.rol_comunidad} (${informanteSeleccionado.rango_edad})`
                          : 'Buscar por código, rol o comunidad...'}
                      </span>
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      variant="frosted"
                      className="w-[var(--radix-popover-trigger-width)] p-0"
                    >
                      <Command variant="ghost">
                        <CommandInput placeholder="Escribe código o rol..." />
                        <CommandList className="max-h-60">
                          <CommandEmpty>No se encontraron informantes.</CommandEmpty>
                          <CommandGroup>
                            {informantes.map((inf) => (
                              <CommandItem
                                key={inf.id}
                                value={`${inf.codigo} ${inf.rol_comunidad} ${inf.rango_edad}`}
                                onSelect={() => {
                                  setField('informante_id', String(inf.id));
                                  setOpenInformante(false);
                                }}
                                className="cursor-pointer justify-between"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium">
                                    {inf.codigo} — {inf.rol_comunidad}
                                  </p>
                                  <p className="text-xs text-neutral-500">
                                    {inf.rango_edad} · {inf.sexo}
                                    {inf.fichas?.length
                                      ? ` · ${inf.fichas.length} ficha(s) previa(s)`
                                      : ''}
                                  </p>
                                </div>
                                {String(inf.id) === form.informante_id && (
                                  <Check className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                                )}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </Field>

                {informanteSeleccionado && (
                  <Alert variant="success" size="sm" className="flex flex-wrap items-center justify-between gap-3">
                    <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <div className="flex-1 text-xs">
                      <span className="font-semibold">{informanteSeleccionado.codigo}</span> ·{' '}
                      {informanteSeleccionado.rol_comunidad} ({informanteSeleccionado.rango_edad},{' '}
                      {informanteSeleccionado.sexo})
                    </div>
                    {informanteSeleccionado.fichas &&
                      informanteSeleccionado.fichas.length > 0 &&
                      !form.comunidad && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const ultima = informanteSeleccionado.fichas![0];
                            setField('comunidad', ultima.comunidad);
                            toast.success(`Comunidad «${ultima.comunidad}» prellenada.`);
                          }}
                        >
                          <MapPin className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                          Usar comunidad ({informanteSeleccionado.fichas[0].comunidad})
                        </Button>
                      )}
                  </Alert>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field
                  label="Código del informante"
                  required
                  error={
                    mostrarError && !form.informante_codigo.trim()
                      ? 'Ingresa un código identificador.'
                      : undefined
                  }
                  action={
                    <button
                      type="button"
                      onClick={sugerirCodigoInformante}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] hover:underline"
                    >
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      Sugerir
                    </button>
                  }
                >
                  <Input
                    placeholder="Ej. INF-ZUL-001"
                    value={form.informante_codigo}
                    onChange={(e) => setField('informante_codigo', e.target.value)}
                  />
                </Field>

                <CatalogSelect
                  label="Rango de edad"
                  required
                  value={form.rango_edad}
                  options={catalogos.rango_edad || []}
                  error={mostrarError && !form.rango_edad ? 'Selecciona el rango.' : undefined}
                  onChange={(v) => setField('rango_edad', v)}
                />

                <CatalogSelect
                  label="Sexo"
                  required
                  value={form.sexo}
                  options={catalogos.sexo || []}
                  error={mostrarError && !form.sexo ? 'Selecciona una opción.' : undefined}
                  onChange={(v) => setField('sexo', v)}
                />

                <CatalogSelect
                  label="Rol en la comunidad"
                  required
                  value={form.rol_comunidad}
                  options={catalogos.rol_comunidad || []}
                  error={mostrarError && !form.rol_comunidad ? 'Selecciona el rol.' : undefined}
                  onChange={(v) => setField('rol_comunidad', v)}
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <CatalogSelect
                label="Idioma de la entrevista"
                required
                value={form.idioma_entrevista}
                options={catalogos.idioma || []}
                error={mostrarError && !form.idioma_entrevista ? 'Selecciona el idioma.' : undefined}
                onChange={(v) => setField('idioma_entrevista', v)}
              />

              <Field
                label="Años preparando este plato"
                required
                error={
                  mostrarError && form.anios_preparando === ''
                    ? 'Ingresa los años de experiencia.'
                    : undefined
                }
              >
                <Input
                  type="number"
                  min={0}
                  max={120}
                  placeholder="Ej. 25"
                  value={form.anios_preparando}
                  onChange={(e) => setField('anios_preparando', e.target.value)}
                />
              </Field>

              <CatalogSelect
                label="¿De quién aprendió?"
                required
                value={form.aprendio_de}
                options={catalogos.fuente_aprendizaje || []}
                error={mostrarError && !form.aprendio_de ? 'Selecciona una fuente.' : undefined}
                onChange={(v) => setField('aprendio_de', v)}
              />
            </div>

            <Field label="Relato o detalle de cómo aprendió (opcional)">
              <Textarea
                rows={2}
                placeholder="Breve historia de transmisión familiar o comunitaria..."
                value={form.relato_aprendizaje}
                onChange={(e) => setField('relato_aprendizaje', e.target.value)}
              />
            </Field>
          </div>
        </GlassCard>
      )}

      {/* Paso 2: Plato y significado */}
      {step === 1 && (
        <GlassCard size="md" className="space-y-6">
          <div>
            <CardTitle>Plato, significado y hospitalidad</CardTitle>
            <CardDescription>
              Registra el nombre tradicional, frecuencia de consumo y su significado cultural.
            </CardDescription>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field
              label="Nombre común del plato"
              required
              error={
                mostrarError && !form.nombre_comun_plato.trim()
                  ? 'Ingresa el nombre del plato.'
                  : undefined
              }
            >
              <Input
                placeholder="Ej. Locro de papas"
                value={form.nombre_comun_plato}
                onChange={(e) => setField('nombre_comun_plato', e.target.value)}
              />
            </Field>

            <Field
              label="Nombre en lengua local / kichwa"
              required
              error={
                mostrarError && !form.nombre_lengua_local.trim()
                  ? 'Ingresa el nombre en lengua local.'
                  : undefined
              }
            >
              <Input
                placeholder="Ej. Papa api"
                value={form.nombre_lengua_local}
                onChange={(e) => setField('nombre_lengua_local', e.target.value)}
              />
            </Field>

            <CatalogSelect
              label="Tipo de plato"
              required
              value={form.tipo_plato}
              options={catalogos.tipo_plato || []}
              error={mostrarError && !form.tipo_plato ? 'Selecciona el tipo.' : undefined}
              onChange={(v) => setField('tipo_plato', v)}
            />

            <CatalogSelect
              label="Ocasión principal"
              required
              value={form.ocasion_principal}
              options={catalogos.ocasion || []}
              error={mostrarError && !form.ocasion_principal ? 'Selecciona la ocasión.' : undefined}
              onChange={(v) => setField('ocasion_principal', v)}
            />

            <CatalogSelect
              label="Frecuencia de preparación"
              required
              value={form.frecuencia}
              options={catalogos.frecuencia_preparacion || []}
              error={mostrarError && !form.frecuencia ? 'Selecciona la frecuencia.' : undefined}
              onChange={(v) => {
                setField('frecuencia', v);
                if (v !== 'Ya casi no se prepara') setField('frecuencia_motivo', '');
              }}
            />

            <Field
              label="Tiempo total declarado (horas)"
              required
              tooltip="Tiempo aproximado que indica el informante; se conserva separado de la suma exacta de los pasos."
              error={
                mostrarError && !form.tiempo_total_horas
                  ? 'Indica el tiempo aproximado.'
                  : undefined
              }
            >
              <div className="space-y-1.5">
                <Input
                  type="number"
                  step="0.25"
                  min="0.1"
                  placeholder="Ej. 2.5"
                  value={form.tiempo_total_horas}
                  onChange={(e) => setField('tiempo_total_horas', e.target.value)}
                />
                <div className="flex flex-wrap gap-1">
                  {TIEMPOS_PLATO_RAPIDOS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setField('tiempo_total_horas', h)}
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[11px] transition-colors',
                        form.tiempo_total_horas === h
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/15 font-semibold text-[var(--color-accent)]'
                          : 'border-[var(--color-border)] bg-[var(--glass-1-surface)] text-neutral-600 hover:border-[var(--color-accent)]/40 dark:text-neutral-300'
                      )}
                    >
                      {h} h
                    </button>
                  ))}
                </div>
              </div>
            </Field>

            <CatalogSelect
              label="¿Quién lo prepara actualmente?"
              required
              value={form.quien_prepara_actual}
              options={catalogos.quien_prepara || []}
              error={
                mostrarError && !form.quien_prepara_actual
                  ? 'Selecciona quién lo prepara.'
                  : undefined
              }
              onChange={(v) => setField('quien_prepara_actual', v)}
            />
          </div>

          {form.frecuencia === 'Ya casi no se prepara' && (
            <Alert variant="warning" className="space-y-2 pl-4 [&>svg]:hidden">
              <Field
                label="Explica por qué ya casi no se prepara"
                required
                error={
                  mostrarError && !form.frecuencia_motivo.trim()
                    ? 'Explica brevemente el motivo.'
                    : undefined
                }
              >
                <Textarea
                  ref={motivoRef}
                  rows={2}
                  placeholder="Ej. Escasez de ingredientes nativos, cambio generacional..."
                  value={form.frecuencia_motivo}
                  onChange={(e) => setField('frecuencia_motivo', e.target.value)}
                />
              </Field>
            </Alert>
          )}

          <Separator variant="gradient" />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Significado del plato (hasta 3)</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <CatalogSelect
                label="Significado principal"
                value={form.significado_1}
                options={catalogos.significado || []}
                onChange={(v) => setField('significado_1', v)}
              />
              <CatalogSelect
                label="Segundo significado (opcional)"
                value={form.significado_2}
                options={(catalogos.significado || []).filter(
                  (o) => o.es_otro || o.nombre !== form.significado_1
                )}
                onChange={(v) => setField('significado_2', v)}
              />
              <CatalogSelect
                label="Tercer significado (opcional)"
                value={form.significado_3}
                options={(catalogos.significado || []).filter(
                  (o) =>
                    o.es_otro ||
                    (o.nombre !== form.significado_1 && o.nombre !== form.significado_2)
                )}
                onChange={(v) => setField('significado_3', v)}
              />
            </div>
          </div>

          <Accordion type="single" collapsible variant="ghost">
            <AccordionItem value="servicio" variant="outline" size="sm">
              <AccordionTrigger size="sm">
                <span>Servicio y hospitalidad (opcional — expandir si aplica)</span>
              </AccordionTrigger>
              <AccordionContent size="sm">
                <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-4">
                  <CatalogSelect
                    label="¿Cómo se come?"
                    value={form.como_come}
                    options={catalogos.como_come || []}
                    onChange={(v) => setField('como_come', v)}
                  />
                  <CatalogSelect
                    label="¿Cómo se sirve?"
                    value={form.como_sirve}
                    options={catalogos.como_sirve || []}
                    onChange={(v) => setField('como_sirve', v)}
                  />
                  <CatalogSelect
                    label="Orden de servicio"
                    value={form.orden_servicio}
                    options={catalogos.orden_servicio || []}
                    onChange={(v) => setField('orden_servicio', v)}
                  />
                  <CatalogSelect
                    label="Comida del día"
                    value={form.comida_dia}
                    options={catalogos.comida_dia || []}
                    onChange={(v) => setField('comida_dia', v)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </GlassCard>
      )}

      {/* Paso 3: Ingredientes */}
      {step === 2 && (
        <div className="space-y-4">
          <GlassCard size="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-semibold">
                Ingredientes ({form.ingredientes.length})
              </h2>
              {form.ingredientes.length > 0 && (
                <Badge
                  variant={
                    ingredientesCompletos === form.ingredientes.length ? 'success' : 'warning'
                  }
                  size="sm"
                >
                  {ingredientesCompletos}/{form.ingredientes.length} completo(s)
                </Badge>
              )}
            </div>

            <Button
              type="button"
              variant="default"
              size="md"
              className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
              onClick={() =>
                setField('ingredientes', [...form.ingredientes, crearIngredienteVacio()])
              }
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Añadir ingrediente
            </Button>
          </GlassCard>

          {form.ingredientes.length === 0 ? (
            <EmptyState
              title="Aún no has agregado ingredientes"
              description="Añade los ingredientes del plato. Puedes duplicar uno existente para capturar ingredientes similares en segundos."
              action={
                <Button
                  type="button"
                  variant="liquid"
                  onClick={() => setField('ingredientes', [crearIngredienteVacio()])}
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Agregar primer ingrediente
                </Button>
              }
            />
          ) : (
            <>
              <div className="space-y-3">
                {form.ingredientes.map((ing, idx) => (
                  <IngredienteCard
                    key={ing.tempId}
                    index={idx}
                    ingrediente={ing}
                    catalogos={catalogos}
                    defaultExpanded={idx === form.ingredientes.length - 1 || !isIngredienteCompleto(ing)}
                    onChange={(next) => {
                      const copy = [...form.ingredientes];
                      copy[idx] = next;
                      setField('ingredientes', copy);
                    }}
                    onDuplicate={() => duplicarIngrediente(idx)}
                    onRemove={() => solicitarEliminarIngrediente(idx)}
                  />
                ))}
              </div>

              <div className="flex justify-center pt-1">
                <Button
                  type="button"
                  variant="glass"
                  onClick={() =>
                    setField('ingredientes', [...form.ingredientes, crearIngredienteVacio()])
                  }
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Añadir otro ingrediente
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Paso 4: Preparación y evidencia */}
      {step === 3 && (
        <div className="space-y-4">
          <GlassCard size="sm" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-semibold">
                  Pasos de preparación ({form.pasos.length})
                </h2>
                {form.pasos.length > 0 && (
                  <Badge
                    variant={pasosCompletos === form.pasos.length ? 'success' : 'warning'}
                    size="sm"
                  >
                    {pasosCompletos}/{form.pasos.length} completo(s)
                  </Badge>
                )}
              </div>

              <Button
                type="button"
                variant="default"
                size="md"
                className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
                onClick={() => setField('pasos', [...form.pasos, crearPasoVacio()])}
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Añadir paso
              </Button>
            </div>

            {form.tiempo_total_horas && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--glass-1-surface)] px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                  <span>
                    Suma de pasos: <strong>{totalMinPasos} min</strong> ({totalHorasPasos} h)
                  </span>
                </div>
                <span className="text-neutral-500 dark:text-neutral-400">
                  Declarado en entrevista: <strong>{form.tiempo_total_horas} h</strong>
                </span>
              </div>
            )}
          </GlassCard>

          {form.pasos.length === 0 ? (
            <EmptyState
              title="Aún no has agregado pasos de preparación"
              description="Describe los pasos en orden, vincula los ingredientes y adjunta fotos si dispones de evidencia."
              action={
                <Button
                  type="button"
                  variant="liquid"
                  onClick={() => setField('pasos', [crearPasoVacio()])}
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Agregar primer paso
                </Button>
              }
            />
          ) : (
            <>
              <div className="space-y-3">
                {form.pasos.map((p, idx) => (
                  <PasoCard
                    key={p.tempId}
                    index={idx}
                    totalPasos={form.pasos.length}
                    paso={p}
                    ingredientes={form.ingredientes}
                    catalogos={catalogos}
                    defaultExpanded={idx === form.pasos.length - 1 || !isPasoCompleto(p)}
                    onChange={(next) => {
                      const copy = [...form.pasos];
                      copy[idx] = next;
                      setField('pasos', copy);
                    }}
                    onDuplicate={() => duplicarPaso(idx)}
                    onMove={(dir) => moverPaso(idx, dir)}
                    onRemove={() =>
                      setField(
                        'pasos',
                        form.pasos.filter((_, i) => i !== idx)
                      )
                    }
                  />
                ))}
              </div>

              <div className="flex justify-center pt-1">
                <Button
                  type="button"
                  variant="glass"
                  onClick={() => setField('pasos', [...form.pasos, crearPasoVacio()])}
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Añadir siguiente paso
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Paso 5: Revisión final */}
      {step === 4 && (
        <GlassCard size="md" className="space-y-5">
          <div>
            <CardTitle>Revisa tu ficha antes de confirmar</CardTitle>
            <CardDescription>
              Verifica el resumen y confirma el consentimiento informado para guardar la ficha.
            </CardDescription>
          </div>

          {/* Checklist interactivo con acceso directo a edición */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="outline" size="sm" className="flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <StatusDot status={validarPaso(0) === null ? 'success' : 'warning'} label="Informante" size="sm" />
                <Button type="button" variant="ghost" size="sm" onClick={() => irAPaso(0)}>
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              <p className="truncate text-sm font-semibold">
                {form.comunidad || 'Sin comunidad'}
              </p>
              <p className="truncate text-xs text-neutral-500">
                {form.usarInformanteExistente
                  ? informanteSeleccionado?.codigo || 'Existente'
                  : form.informante_codigo || 'Nuevo informante'}
              </p>
            </Card>

            <Card variant="outline" size="sm" className="flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <StatusDot status={validarPaso(1) === null ? 'success' : 'warning'} label="Plato" size="sm" />
                <Button type="button" variant="ghost" size="sm" onClick={() => irAPaso(1)}>
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              <p className="truncate text-sm font-semibold">
                {form.nombre_comun_plato || 'Sin nombre'}
              </p>
              <p className="truncate text-xs text-neutral-500">
                {form.nombre_lengua_local || '—'} · {form.tipo_plato || '—'}
              </p>
            </Card>

            <Card variant="outline" size="sm" className="flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <StatusDot
                  status={form.ingredientes.length > 0 && validarPaso(2) === null ? 'success' : 'warning'}
                  label="Ingredientes"
                  size="sm"
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => irAPaso(2)}>
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              <p className="text-sm font-semibold">
                {form.ingredientes.length} ingrediente(s)
              </p>
              <p className="text-xs text-neutral-500">
                {form.ingredientes.filter((i) => i.es_indispensable).length} indispensable(s)
              </p>
            </Card>

            <Card variant="outline" size="sm" className="flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <StatusDot
                  status={form.pasos.length > 0 && validarPaso(3) === null ? 'success' : 'warning'}
                  label="Preparación"
                  size="sm"
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => irAPaso(3)}>
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              <p className="text-sm font-semibold">{form.pasos.length} paso(s)</p>
              <p className="text-xs text-neutral-500">
                {form.pasos.filter((p) => p.evidenciaFile).length} foto(s) adjunta(s)
              </p>
            </Card>
          </div>

          {/* Comparativa de tiempos */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Card variant="matte" size="sm">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Tiempo declarado (entrevista)
              </p>
              <p className="mt-1 text-lg font-semibold">{form.tiempo_total_horas || 0} h</p>
            </Card>
            <Card
              variant="glass"
              size="sm"
              className="border-emerald-500/25 bg-emerald-500/[0.08]"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Tiempo calculado por pasos
              </p>
              <p className="mt-1 text-lg font-semibold text-emerald-800 dark:text-emerald-200">
                {totalMinPasos} min ({totalHorasPasos} h)
              </p>
            </Card>
          </div>

          {diferenciaTiempo > 0.05 && form.pasos.length > 0 && (
            <Alert variant="warning" className="flex flex-wrap items-center justify-between gap-3">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="flex-1 text-sm">
                El tiempo calculado por pasos ({totalHorasPasos} h) difiere del tiempo manual
                declarado ({form.tiempo_total_horas} h). Se conservarán ambos valores por separado.
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setField('tiempo_total_horas', totalHorasPasos);
                  toast.success(`Tiempo declarado ajustado a ${totalHorasPasos} h.`);
                }}
              >
                Igualar a {totalHorasPasos} h
              </Button>
            </Alert>
          )}

          {/* Consentimiento informado */}
          <label
            htmlFor="consentimiento-informado"
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm transition-colors',
              form.consentimiento_informado
                ? 'border-emerald-500/40 bg-emerald-500/[0.07]'
                : 'border-[var(--color-border)] bg-[var(--glass-1-surface)] hover:border-[var(--color-accent)]/40'
            )}
          >
            <Checkbox
              id="consentimiento-informado"
              variant="liquid"
              className="mt-0.5"
              checked={form.consentimiento_informado}
              onCheckedChange={(checked) => setField('consentimiento_informado', Boolean(checked))}
            />
            <span className="leading-relaxed">
              <strong>Consentimiento informado (obligatorio):</strong> Confirmo que se obtuvo el
              consentimiento libre, previo e informado de la persona informante para registrar y
              conservar este saber tradicional.
            </span>
          </label>

          {enviando && (
            <div className="space-y-1.5">
              <Progress indeterminate variant="liquid" size="sm" />
              <p className="text-center text-xs text-neutral-500">{estadoEnvio}</p>
            </div>
          )}
        </GlassCard>
      )}

      {/* Botonera de navegación */}
      <div className="flex items-center justify-between pt-2">
        <Button
          type="button"
          variant="glass"
          disabled={step === 0 || enviando}
          onClick={() => setStep((s) => Math.max(s - 1, 0))}
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Anterior
        </Button>

        {step < stepsMeta.length - 1 ? (
          <Button
            type="button"
            variant="default"
            className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
            onClick={avanzar}
          >
            <span>Guardar y continuar</span>
            <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="default"
            disabled={enviando || !form.consentimiento_informado}
            className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]"
            onClick={guardarFicha}
          >
            {enviando ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="mr-1.5 h-4 w-4" aria-hidden="true" />
            )}
            {enviando ? estadoEnvio || 'Guardando...' : 'Confirmar registro'}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(ingredienteAEliminar)}
        title="¿Eliminar este ingrediente?"
        description={
          ingredienteAEliminar
            ? `Este ingrediente se utiliza en el paso ${ingredienteAEliminar.pasosAfectados.join(', ')}. Si continúas, se desvinculará automáticamente de esos pasos.`
            : ''
        }
        confirmLabel="Sí, quitar ingrediente"
        onCancel={() => setIngredienteAEliminar(null)}
        onConfirm={() => {
          if (ingredienteAEliminar) ejecutarEliminacionIngrediente(ingredienteAEliminar.idx);
        }}
      />

      <ConfirmDialog
        open={modalReiniciar}
        title="¿Reiniciar esta ficha?"
        description="Se limpiará el borrador actual guardado en este dispositivo para iniciar una ficha nueva desde cero."
        confirmLabel="Sí, reiniciar"
        onCancel={() => setModalReiniciar(false)}
        onConfirm={reiniciarFormulario}
      />
    </div>
  );
}
