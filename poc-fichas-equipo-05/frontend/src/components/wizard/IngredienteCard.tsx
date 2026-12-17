import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Skeleton,
  StatusDot,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn
} from '@glinui/ui';
import type { CatalogoItem, CatalogosMap } from '../../types/api';
import { fetchPartesPorCategoria } from '../../api/services';
import { CatalogSelect } from '../CatalogSelect';
import { Field } from '../ui';
import type { IngredienteForm } from './tiposWizard';

interface IngredienteCardProps {
  index: number;
  ingrediente: IngredienteForm;
  catalogos: CatalogosMap;
  defaultExpanded?: boolean;
  onChange: (next: IngredienteForm) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export function isIngredienteCompleto(ing: IngredienteForm): boolean {
  return Boolean(
    ing.nombre_comun.trim() &&
      ing.categoria &&
      ing.parte_utilizada &&
      ing.cantidad.trim() &&
      ing.unidad &&
      ing.procesamiento_previo &&
      ing.obtencion &&
      ing.disponibilidad_actual
  );
}

const CANTIDADES_RAPIDAS = ['Al gusto', '1 puñado', '1 taza', '2 unidades'];

export function IngredienteCard({
  index,
  ingrediente,
  catalogos,
  defaultExpanded = true,
  onChange,
  onDuplicate,
  onRemove
}: IngredienteCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [partes, setPartes] = useState<CatalogoItem[]>(catalogos.parte_utilizada || []);
  const [cargandoPartes, setCargandoPartes] = useState(false);
  const [mostrarOtroPeriodo, setMostrarOtroPeriodo] = useState(false);
  const [otroPeriodo, setOtroPeriodo] = useState('');
  const [avisoParte, setAvisoParte] = useState<string | null>(null);

  const completo = isIngredienteCompleto(ingrediente);

  useEffect(() => {
    let activo = true;
    if (!ingrediente.categoria) {
      setPartes([]);
      setAvisoParte(null);
      return;
    }
    setCargandoPartes(true);
    fetchPartesPorCategoria(ingrediente.categoria)
      .then((res) => {
        if (!activo) return;
        setPartes(res);

        // Acción anticipada: si hay una única parte específica (además de "Otro"), preseleccionarla.
        const especificas = res.filter((p) => !p.es_otro);
        if (!ingrediente.parte_utilizada && especificas.length === 1) {
          onChange({ ...ingrediente, parte_utilizada: especificas[0].nombre });
          setAvisoParte(null);
          return;
        }

        if (
          ingrediente.parte_utilizada &&
          !res.some((p) => p.nombre === ingrediente.parte_utilizada || p.es_otro)
        ) {
          onChange({ ...ingrediente, parte_utilizada: '' });
          setAvisoParte('Al cambiar la categoría, selecciona nuevamente la parte utilizada.');
        } else {
          setAvisoParte(null);
        }
      })
      .catch(() => {
        if (activo) setPartes(catalogos.parte_utilizada || []);
      })
      .finally(() => {
        if (activo) setCargandoPartes(false);
      });
    return () => {
      activo = false;
    };
  }, [ingrediente.categoria]);

  const periodosCatalogo = catalogos.periodo_disponibilidad || [];

  function togglePeriodo(nombre: string, esOtro: boolean) {
    if (esOtro) {
      setMostrarOtroPeriodo((prev) => !prev);
      return;
    }

    const yaExiste = ingrediente.disponibilidades.includes(nombre);
    if (yaExiste) {
      onChange({
        ...ingrediente,
        disponibilidades: ingrediente.disponibilidades.filter((p) => p !== nombre)
      });
      return;
    }

    if (nombre === 'Todo el año') {
      onChange({ ...ingrediente, disponibilidades: ['Todo el año'] });
    } else {
      const filtrados = ingrediente.disponibilidades.filter((p) => p !== 'Todo el año');
      onChange({ ...ingrediente, disponibilidades: [...filtrados, nombre] });
    }
  }

  function agregarOtroPeriodo() {
    const valor = otroPeriodo.trim();
    if (!valor || ingrediente.disponibilidades.includes(valor)) return;
    const filtrados = ingrediente.disponibilidades.filter((p) => p !== 'Todo el año');
    onChange({ ...ingrediente, disponibilidades: [...filtrados, valor] });
    setOtroPeriodo('');
    setMostrarOtroPeriodo(false);
  }

  const extrasPersonalizados = ingrediente.disponibilidades.filter(
    (d) => !periodosCatalogo.some((p) => !p.es_otro && p.nombre === d)
  );

  return (
    <Card variant="default" size="sm" className="overflow-hidden p-0">
      {/* Cabecera compacta con resumen y acciones rápidas */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--glass-1-surface)] px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-lg"
        >
          <Badge variant="default" size="md" className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]">
            N.º {index + 1}
          </Badge>
          <StatusDot
            status={completo ? 'success' : 'warning'}
            size="sm"
            aria-label={completo ? 'Ingrediente completo' : 'Faltan campos obligatorios'}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {ingrediente.nombre_comun || 'Nuevo ingrediente'}
            </p>
            {!expanded && (
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                {[
                  ingrediente.cantidad && ingrediente.unidad
                    ? `${ingrediente.cantidad} · ${ingrediente.unidad}`
                    : ingrediente.cantidad,
                  ingrediente.categoria,
                  ingrediente.es_indispensable ? 'Indispensable' : 'Opcional'
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Sin completar'}
              </p>
            )}
          </div>
          {expanded ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
          )}
        </button>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onDuplicate}
                aria-label={`Duplicar ingrediente ${index + 1}`}
              >
                <Copy className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Duplicar</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent variant="frosted">
              Copia categoría, obtención y disponibilidad para añadir otro similar en segundos
            </TooltipContent>
          </Tooltip>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
          >
            <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Quitar</span>
          </Button>
        </div>
      </div>

      {expanded && (
        <CardContent className="space-y-4 p-4 sm:p-5">
          {avisoParte && (
            <Alert variant="warning" size="sm">
              <AlertDescription>{avisoParte}</AlertDescription>
            </Alert>
          )}

          {/* Campos principales siempre visibles */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Nombre común" required>
              <Input
                value={ingrediente.nombre_comun}
                onChange={(e) => onChange({ ...ingrediente, nombre_comun: e.target.value })}
                placeholder="Ej. Papa chola"
              />
            </Field>

            <CatalogSelect
              label="Categoría"
              required
              value={ingrediente.categoria}
              options={catalogos.categoria_ingrediente || []}
              onChange={(categoria) => onChange({ ...ingrediente, categoria, parte_utilizada: '' })}
            />

            {cargandoPartes ? (
              <div className="space-y-1.5">
                <Label size="md">Parte utilizada *</Label>
                <Skeleton variant="glass" className="h-10 w-full rounded-xl" />
              </div>
            ) : (
              <CatalogSelect
                label="Parte utilizada"
                required
                disabled={!ingrediente.categoria}
                placeholder={
                  ingrediente.categoria ? 'Selecciona la parte' : 'Elige primero la categoría'
                }
                value={ingrediente.parte_utilizada}
                options={partes}
                onChange={(parte_utilizada) => {
                  setAvisoParte(null);
                  onChange({ ...ingrediente, parte_utilizada });
                }}
              />
            )}

            <Field
              label="Cantidad"
              required
              helperText="Puedes escribirla en lenguaje natural o usar un atajo."
            >
              <div className="space-y-1.5">
                <Input
                  placeholder="Ej. 2 atados, al gusto"
                  value={ingrediente.cantidad}
                  onChange={(e) => onChange({ ...ingrediente, cantidad: e.target.value })}
                />
                {!ingrediente.cantidad && (
                  <div className="flex flex-wrap gap-1">
                    {CANTIDADES_RAPIDAS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onChange({ ...ingrediente, cantidad: preset })}
                        className="rounded-full border border-[var(--color-border)] bg-[var(--glass-1-surface)] px-2 py-0.5 text-[11px] text-neutral-600 transition-colors hover:border-[var(--color-accent)]/40 hover:text-[var(--color-foreground)] dark:text-neutral-300"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Field>

            <CatalogSelect
              label="Unidad"
              required
              value={ingrediente.unidad}
              options={catalogos.unidad || []}
              onChange={(unidad) => onChange({ ...ingrediente, unidad })}
            />

            <CatalogSelect
              label="Procesamiento previo"
              required
              value={ingrediente.procesamiento_previo}
              options={catalogos.procesamiento_previo || []}
              onChange={(procesamiento_previo) => onChange({ ...ingrediente, procesamiento_previo })}
            />

            <CatalogSelect
              label="Forma de obtención"
              required
              value={ingrediente.obtencion}
              options={catalogos.obtencion || []}
              onChange={(obtencion) => onChange({ ...ingrediente, obtencion })}
            />

            <CatalogSelect
              label="Disponibilidad actual"
              required
              value={ingrediente.disponibilidad_actual}
              options={catalogos.disponibilidad_actual || []}
              onChange={(disponibilidad_actual) =>
                onChange({ ...ingrediente, disponibilidad_actual })
              }
            />

            <div className="flex items-end pb-1">
              <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--glass-1-surface)] px-3.5 py-2.5">
                <div className="space-y-0.5">
                  <Label htmlFor={`indisp-${ingrediente.tempId}`} size="sm" className="cursor-pointer">
                    ¿Es indispensable?
                  </Label>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {ingrediente.es_indispensable ? 'No puede faltar en el plato' : 'Se puede sustituir'}
                  </p>
                </div>
                <Switch
                  id={`indisp-${ingrediente.tempId}`}
                  variant="liquid"
                  checked={ingrediente.es_indispensable}
                  onCheckedChange={(checked) =>
                    onChange({ ...ingrediente, es_indispensable: checked })
                  }
                />
              </div>
            </div>
          </div>

          {/* Disponibilidad agrícola múltiple en 1 toque (RF-09) */}
          <div className="space-y-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--glass-1-surface)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold">
                Períodos o meses de disponibilidad (selección rápida)
              </p>
              {ingrediente.disponibilidades.length > 0 && (
                <Badge variant="success" size="sm">
                  {ingrediente.disponibilidades.length} seleccionado(s)
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {periodosCatalogo.map((p) => {
                const selected = !p.es_otro && ingrediente.disponibilidades.includes(p.nombre);
                return (
                  <Button
                    key={p.id}
                    type="button"
                    size="sm"
                    variant={selected ? 'default' : p.es_otro && mostrarOtroPeriodo ? 'outline' : 'glass'}
                    onClick={() => togglePeriodo(p.nombre, p.es_otro)}
                    className={cn(
                      'h-7 rounded-full px-2.5 text-xs',
                      selected && 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)]'
                    )}
                  >
                    {selected && <Check className="mr-1 h-3 w-3" aria-hidden="true" />}
                    {p.nombre}
                  </Button>
                );
              })}
            </div>

            {mostrarOtroPeriodo && (
              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <Input
                  size="sm"
                  placeholder="Escribe otro período o festividad..."
                  value={otroPeriodo}
                  onChange={(e) => setOtroPeriodo(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      agregarOtroPeriodo();
                    }
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={agregarOtroPeriodo}>
                  <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  Agregar
                </Button>
              </div>
            )}

            {extrasPersonalizados.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {extrasPersonalizados.map((per) => (
                  <Badge key={per} variant="info" size="md" className="gap-1">
                    {per}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...ingrediente,
                          disponibilidades: ingrediente.disponibilidades.filter((p) => p !== per)
                        })
                      }
                      aria-label={`Quitar ${per}`}
                      className="rounded-full p-0.5 hover:bg-black/10"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Datos complementarios en Accordion de @glinui/ui */}
          <Accordion type="single" collapsible variant="ghost">
            <AccordionItem value="complementarios" variant="outline" size="sm">
              <AccordionTrigger size="sm">
                <span>Más datos del ingrediente (opcional)</span>
              </AccordionTrigger>
              <AccordionContent size="sm">
                <div className="grid gap-4 pt-2 sm:grid-cols-3">
                  <Field label="Nombre en kichwa / local">
                    <Input
                      value={ingrediente.nombre_local}
                      onChange={(e) => onChange({ ...ingrediente, nombre_local: e.target.value })}
                    />
                  </Field>
                  <Field label="Nombre científico">
                    <Input
                      value={ingrediente.nombre_cientifico}
                      onChange={(e) =>
                        onChange({ ...ingrediente, nombre_cientifico: e.target.value })
                      }
                    />
                  </Field>
                  <CatalogSelect
                    label="Valor energético"
                    value={ingrediente.valor_energetico}
                    options={catalogos.valor_energetico || []}
                    onChange={(valor_energetico) => onChange({ ...ingrediente, valor_energetico })}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      )}
    </Card>
  );
}
