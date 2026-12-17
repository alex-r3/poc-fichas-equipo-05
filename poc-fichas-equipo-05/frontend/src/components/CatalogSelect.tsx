import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Plus, X } from 'lucide-react';
import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  cn
} from '@glinui/ui';
import type { CatalogoItem } from '../types/api';
import { Field } from './ui';

interface CatalogSelectProps {
  label: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
  options: CatalogoItem[];
  placeholder?: string;
  helperText?: string;
  tooltip?: string;
  error?: string;
  disabled?: boolean;
  /** Muestra botones rápidos de 1 toque cuando el catálogo tiene pocas opciones (<= 4). */
  quickPillsThreshold?: number;
}

function normalizarTexto(txt: string): string {
  return txt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Selector de catálogo optimizado para registro rápido en campo usando primitivas `@glinui/ui`:
 * - Catálogos compactos (<= 4 opciones): botones de 1 solo toque.
 * - Catálogos medianos/extensos: combobox buscable (`Popover` + `Command`) insensible a tildes.
 * - RF-06: si existe `es_otro`, permite especificar directamente desde la búsqueda o al elegir "Otro".
 */
export function CatalogSelect({
  label,
  required,
  value,
  onChange,
  options,
  placeholder = 'Selecciona o busca...',
  helperText,
  tooltip,
  error,
  disabled,
  quickPillsThreshold = 4
}: CatalogSelectProps) {
  const id = useId();
  const inputOtroRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const opcionOtro = useMemo(() => options.find((o) => o.es_otro), [options]);
  const esValorEnLista = useMemo(
    () => options.some((o) => !o.es_otro && o.nombre === value),
    [options, value]
  );

  const [modoOtro, setModoOtro] = useState(false);

  useEffect(() => {
    if (value && !esValorEnLista && opcionOtro) {
      setModoOtro(true);
    } else if (!value && !open && esValorEnLista) {
      setModoOtro(false);
    }
  }, [value, esValorEnLista, opcionOtro, open]);

  const usarQuickPills =
    !disabled && options.length > 0 && options.length <= quickPillsThreshold && !opcionOtro;

  const filteredOptions = useMemo(() => {
    const q = normalizarTexto(search);
    if (!q) return options;
    return options.filter((o) => normalizarTexto(o.nombre).includes(q));
  }, [options, search]);

  const exactMatchExists = useMemo(() => {
    const q = normalizarTexto(search);
    return options.some((o) => normalizarTexto(o.nombre) === q);
  }, [options, search]);

  function handleSelectItem(item: CatalogoItem) {
    if (item.es_otro) {
      setModoOtro(true);
      onChange('');
      setOpen(false);
      setSearch('');
      setTimeout(() => inputOtroRef.current?.focus(), 40);
    } else {
      setModoOtro(false);
      onChange(item.nombre);
      setOpen(false);
      setSearch('');
    }
  }

  function handleSelectCustomSearch() {
    const custom = search.trim();
    if (!custom) return;
    setModoOtro(true);
    onChange(custom);
    setOpen(false);
    setSearch('');
  }

  return (
    <Field
      label={label}
      htmlFor={id}
      required={required}
      helperText={helperText}
      tooltip={tooltip}
      error={error}
    >
      {usarQuickPills ? (
        <div
          id={id}
          role="radiogroup"
          aria-label={label}
          className="flex flex-wrap gap-1.5"
        >
          {options.map((item) => {
            const active = value === item.nombre;
            return (
              <Button
                key={`${item.id}-${item.nombre}`}
                type="button"
                size="sm"
                variant={active ? 'default' : 'glass'}
                onClick={() => onChange(active && !required ? '' : item.nombre)}
                aria-checked={active}
                role="radio"
                className={cn(
                  'h-9 rounded-xl px-3 text-xs font-medium',
                  active && 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)]'
                )}
              >
                {active && <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />}
                {item.nombre}
              </Button>
            );
          })}
        </div>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <div className="relative flex items-center">
            <PopoverTrigger
              id={id}
              type="button"
              variant="default"
              disabled={disabled}
              aria-expanded={open}
              aria-invalid={Boolean(error)}
              className={cn(
                'h-10 w-full justify-between rounded-xl px-3.5 text-sm font-medium shadow-sm',
                'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-foreground)]/25',
                'dark:border-white/10 dark:bg-white/[0.04]',
                !value && !modoOtro && 'text-neutral-400 dark:text-neutral-500',
                error && 'border-rose-500 ring-1 ring-rose-500/30',
                value && !required && !disabled && 'pr-9'
              )}
            >
              <span className="truncate">
                {modoOtro
                  ? value
                    ? `Otro: ${value}`
                    : opcionOtro?.nombre || 'Otro (especificar)'
                  : value || placeholder}
              </span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
            </PopoverTrigger>

            {value && !required && !disabled && (
              <button
                type="button"
                aria-label={`Limpiar ${label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setModoOtro(false);
                  onChange('');
                }}
                className="absolute right-8 inline-flex h-6 w-6 items-center justify-center rounded-md text-neutral-400 hover:bg-black/5 hover:text-[var(--color-foreground)] dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <PopoverContent
            align="start"
            variant="frosted"
            className="w-[var(--radix-popover-trigger-width)] min-w-[240px] p-0"
          >
            <Command shouldFilter={false} variant="ghost">
              <CommandInput
                placeholder="Buscar opción..."
                value={search}
                onValueChange={setSearch}
              />
              <CommandList className="max-h-60">
                <CommandEmpty>
                  {opcionOtro && search.trim() ? (
                    <button
                      type="button"
                      onClick={handleSelectCustomSearch}
                      className="mx-auto inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)]/10 px-3 py-1.5 text-xs font-medium text-[var(--color-accent)] hover:bg-[var(--color-accent)]/20"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Usar «{search.trim()}»
                    </button>
                  ) : (
                    <span className="text-xs text-neutral-500">Sin coincidencias.</span>
                  )}
                </CommandEmpty>

                <CommandGroup>
                  {filteredOptions.map((item) => {
                    const selected = item.es_otro ? modoOtro : value === item.nombre;
                    return (
                      <CommandItem
                        key={`${item.id}-${item.nombre}`}
                        value={item.nombre}
                        onSelect={() => handleSelectItem(item)}
                        className="cursor-pointer justify-between"
                      >
                        <span className="truncate">{item.nombre}</span>
                        {selected && (
                          <Check
                            className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                            aria-hidden="true"
                          />
                        )}
                      </CommandItem>
                    );
                  })}

                  {opcionOtro && search.trim() && !exactMatchExists && filteredOptions.length > 0 && (
                    <CommandItem
                      value={`__custom__${search}`}
                      onSelect={handleSelectCustomSearch}
                      className="cursor-pointer text-[var(--color-accent)]"
                    >
                      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Usar «{search.trim()}» (Otro)</span>
                    </CommandItem>
                  )}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      )}

      {modoOtro && opcionOtro && (
        <Input
          ref={inputOtroRef}
          type="text"
          variant="glass"
          className="mt-1.5"
          placeholder="Escribe cuál..."
          aria-label={`Especificar ${label}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}
