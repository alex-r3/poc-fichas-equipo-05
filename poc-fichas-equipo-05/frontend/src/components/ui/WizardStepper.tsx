import { Check } from 'lucide-react';
import { Badge, Progress, StatusDot, cn } from '@glinui/ui';

export interface WizardStepMeta {
  label: string;
  hint: string;
  completed?: boolean;
}

interface WizardStepperProps {
  steps: WizardStepMeta[];
  currentStep: number;
  maxVisitedStep: number;
  onStepClick?: (index: number) => void;
}

/**
 * Indicador interactivo de progreso del asistente usando `Progress`, `Badge` y `StatusDot` de `@glinui/ui`.
 */
export function WizardStepper({
  steps,
  currentStep,
  maxVisitedStep,
  onStepClick
}: WizardStepperProps) {
  const progressValue = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <nav aria-label="Progreso del formulario" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="liquid" size="md">
            Paso {currentStep + 1} de {steps.length}
          </Badge>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {steps[currentStep]?.hint}
          </span>
        </div>
        <span className="text-xs font-semibold tabular-nums text-[var(--color-foreground)]">
          {progressValue}%
        </span>
      </div>

      <Progress value={progressValue} variant="liquid" size="sm" aria-label="Progreso total" />

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {steps.map((step, idx) => {
          const isCurrent = idx === currentStep;
          const isDone = Boolean(step.completed) || idx < currentStep;
          const canNavigate = Boolean(onStepClick && idx <= maxVisitedStep && idx !== currentStep);

          return (
            <li key={step.label} aria-current={isCurrent ? 'step' : undefined}>
              <button
                type="button"
                disabled={!canNavigate}
                onClick={() => canNavigate && onStepClick?.(idx)}
                className={cn(
                  'group flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all duration-fast ease-standard',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]',
                  isCurrent &&
                    'border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 text-[var(--color-foreground)] shadow-sm',
                  !isCurrent &&
                    isDone &&
                    'border-emerald-500/25 bg-emerald-500/[0.06] text-[var(--color-foreground)] hover:bg-emerald-500/10',
                  !isCurrent &&
                    !isDone &&
                    'border-[var(--color-border)] bg-[var(--glass-1-surface)] text-neutral-500 dark:text-neutral-400',
                  canNavigate ? 'cursor-pointer' : 'cursor-default'
                )}
              >
                <span
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                    isCurrent && 'bg-[var(--color-accent)] text-[var(--color-accent-foreground)]',
                    !isCurrent && isDone && 'bg-emerald-600 text-white',
                    !isCurrent && !isDone && 'bg-neutral-200/80 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                  )}
                >
                  {isDone && !isCurrent ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{step.label}</span>
                {isCurrent && <StatusDot status="info" size="sm" pulse />}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
