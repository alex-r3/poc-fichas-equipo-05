import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Image as ImageIcon,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  StatusDot,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  cn,
  toast
} from '@glinui/ui';
import type { CatalogosMap } from '../../types/api';
import { CatalogSelect } from '../CatalogSelect';
import { Field } from '../ui';
import type { IngredienteForm, PasoForm } from './tiposWizard';

interface PasoCardProps {
  index: number;
  totalPasos: number;
  paso: PasoForm;
  ingredientes: IngredienteForm[];
  catalogos: CatalogosMap;
  defaultExpanded?: boolean;
  onChange: (next: PasoForm) => void;
  onDuplicate: () => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}

export function isPasoCompleto(p: PasoForm): boolean {
  return Boolean(
    p.descripcion.trim() &&
      p.tecnica_culinaria &&
      p.utensilio &&
      p.equipo &&
      p.tiempo_min &&
      Number(p.tiempo_min) > 0 &&
      p.responsable
  );
}

const TIEMPOS_RAPIDOS_MIN = ['5', '10', '15', '30', '45', '60'];

export function PasoCard({
  index,
  totalPasos,
  paso,
  ingredientes,
  catalogos,
  defaultExpanded = true,
  onChange,
  onDuplicate,
  onMove,
  onRemove
}: PasoCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const completo = isPasoCompleto(paso);

  useEffect(() => {
    if (!paso.evidenciaFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(paso.evidenciaFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [paso.evidenciaFile]);

  function handleFile(file: File | null) {
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error('La imagen supera el límite de 5 MB.');
      return;
    }
    if (file && !file.type.startsWith('image/')) {
      toast.error('Selecciona un archivo de imagen válido.');
      return;
    }
    onChange({ ...paso, evidenciaFile: file });
  }

  return (
    <Card variant="default" size="sm" className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--glass-1-surface)] px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
        >
          <Badge variant="default" size="md" className="bg-[var(--color-accent)] text-[var(--color-accent-foreground)]">
            Paso {index + 1}
          </Badge>
          <StatusDot status={completo ? 'success' : 'warning'} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {paso.descripcion.trim() || 'Nuevo paso de preparación'}
            </p>
            {!expanded && (
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                {[
                  paso.tiempo_min ? `${paso.tiempo_min} min` : null,
                  paso.tecnica_culinaria,
                  paso.evidenciaFile ? 'Con foto' : null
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
                disabled={index === 0}
                onClick={() => onMove(-1)}
                aria-label={`Subir paso ${index + 1}`}
                className="px-2"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent variant="frosted">Mover arriba</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={index === totalPasos - 1}
                onClick={() => onMove(1)}
                aria-label={`Bajar paso ${index + 1}`}
                className="px-2"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent variant="frosted">Mover abajo</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onDuplicate}
                aria-label={`Duplicar paso ${index + 1}`}
              >
                <Copy className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Duplicar</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent variant="frosted">
              Duplica técnica, utensilio, equipo y responsable para el siguiente paso
            </TooltipContent>
          </Tooltip>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
            onClick={onRemove}
          >
            <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Quitar</span>
          </Button>
        </div>
      </div>

      {expanded && (
        <CardContent className="space-y-4 p-4 sm:p-5">
          <Field label="Descripción del paso" required>
            <Textarea
              rows={2}
              placeholder="Describe brevemente qué se hace en este paso..."
              value={paso.descripcion}
              onChange={(e) => onChange({ ...paso, descripcion: e.target.value })}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <CatalogSelect
              label="Técnica culinaria"
              required
              value={paso.tecnica_culinaria}
              options={catalogos.tecnica_culinaria || []}
              onChange={(tecnica_culinaria) => onChange({ ...paso, tecnica_culinaria })}
            />

            <CatalogSelect
              label="Técnica local (opcional)"
              value={paso.tecnica_local}
              options={catalogos.tecnica_local || []}
              onChange={(tecnica_local) => onChange({ ...paso, tecnica_local })}
            />

            <CatalogSelect
              label="Utensilio"
              required
              value={paso.utensilio}
              options={catalogos.utensilio || []}
              onChange={(utensilio) => onChange({ ...paso, utensilio })}
            />

            <CatalogSelect
              label="Equipo"
              required
              value={paso.equipo}
              options={catalogos.equipo || []}
              onChange={(equipo) => onChange({ ...paso, equipo })}
            />

            <Field label="Tiempo (minutos)" required>
              <div className="space-y-1.5">
                <Input
                  type="number"
                  min={1}
                  placeholder="Ej. 15"
                  value={paso.tiempo_min}
                  onChange={(e) => onChange({ ...paso, tiempo_min: e.target.value })}
                />
                <div className="flex flex-wrap gap-1">
                  {TIEMPOS_RAPIDOS_MIN.map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => onChange({ ...paso, tiempo_min: min })}
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[11px] transition-colors',
                        paso.tiempo_min === min
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/15 font-semibold text-[var(--color-accent)]'
                          : 'border-[var(--color-border)] bg-[var(--glass-1-surface)] text-neutral-600 hover:border-[var(--color-accent)]/40 dark:text-neutral-300'
                      )}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
              </div>
            </Field>

            <CatalogSelect
              label="Responsable"
              required
              value={paso.responsable}
              options={catalogos.responsable_paso || []}
              onChange={(responsable) => onChange({ ...paso, responsable })}
            />
          </div>

          {ingredientes.length > 0 && (
            <div className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--glass-1-surface)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold">Ingredientes que intervienen en este paso</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...paso,
                        ingredientes_ordenes: ingredientes.map((_, iIdx) => iIdx + 1)
                      })
                    }
                    className="text-[11px] font-medium text-[var(--color-accent)] hover:underline"
                  >
                    Seleccionar todos
                  </button>
                  {paso.ingredientes_ordenes.length > 0 && (
                    <>
                      <span className="text-neutral-400">·</span>
                      <button
                        type="button"
                        onClick={() => onChange({ ...paso, ingredientes_ordenes: [] })}
                        className="text-[11px] text-neutral-500 hover:underline"
                      >
                        Ninguno
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ingredientes.map((ing, iIdx) => {
                  const ord = iIdx + 1;
                  const checked = paso.ingredientes_ordenes.includes(ord);
                  return (
                    <Button
                      key={ing.tempId}
                      type="button"
                      size="sm"
                      variant={checked ? 'default' : 'glass'}
                      onClick={() => {
                        const nextOrd = checked
                          ? paso.ingredientes_ordenes.filter((o) => o !== ord)
                          : [...paso.ingredientes_ordenes, ord];
                        onChange({ ...paso, ingredientes_ordenes: nextOrd });
                      }}
                      className={cn(
                        'h-7 rounded-full px-2.5 text-xs',
                        checked && 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)]'
                      )}
                    >
                      {checked && <Check className="mr-1 h-3 w-3" aria-hidden="true" />}
                      N.º {ord} {ing.nombre_comun || 'Sin nombre'}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Gesto ritual o regla asociada (opcional)">
              <Input
                placeholder="Ej. Mover siempre en el mismo sentido..."
                value={paso.gesto_ritual}
                onChange={(e) => onChange({ ...paso, gesto_ritual: e.target.value })}
              />
            </Field>

            <Field label="Evidencia fotográfica (máx. 5 MB)">
              {previewUrl && paso.evidenciaFile ? (
                <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--glass-1-surface)] p-2">
                  <img
                    src={previewUrl}
                    alt={`Vista previa paso ${index + 1}`}
                    className="h-14 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{paso.evidenciaFile.name}</p>
                    <p className="text-[11px] text-neutral-500">
                      {(paso.evidenciaFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Quitar imagen"
                    onClick={() => onChange({ ...paso, evidenciaFile: null })}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0] || null;
                    handleFile(file);
                  }}
                  className={cn(
                    'flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed px-3.5 text-xs transition-colors',
                    isDragging
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-foreground)]'
                      : 'border-[var(--color-border)] bg-[var(--glass-1-surface)] text-neutral-500 hover:border-[var(--color-accent)]/50 dark:text-neutral-400'
                  )}
                >
                  {isDragging ? (
                    <ImageIcon className="h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                  ) : (
                    <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {isDragging ? 'Suelta la foto aquí...' : 'Seleccionar o arrastrar imagen...'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleFile(e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </Field>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
