import type { ReactNode } from 'react';
import { HelpCircle } from 'lucide-react';
import { Label, Text, Tooltip, TooltipContent, TooltipTrigger, cn } from '@glinui/ui';

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  helperText?: string;
  tooltip?: string;
  error?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * Contenedor accesible de campo de formulario compuesto sobre primitivas `@glinui/ui`
 * (`Label`, `Tooltip`, `Text`), con soporte para ayuda contextual y acciones rápidas.
 */
export function Field({
  label,
  htmlFor,
  required,
  helperText,
  tooltip,
  error,
  action,
  className,
  children
}: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Label htmlFor={htmlFor} size="md" className="leading-snug">
            <span>{label}</span>
            {required && (
              <span className="ml-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true">
                *
              </span>
            )}
          </Label>

          {tooltip && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`Ayuda sobre ${label}`}
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-neutral-400 transition-colors hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent variant="frosted" className="max-w-xs leading-relaxed">
                {tooltip}
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {action}
      </div>

      {children}

      {helperText && !error && (
        <Text variant="muted" size="sm" className="text-[11px] leading-snug opacity-80">
          {helperText}
        </Text>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
