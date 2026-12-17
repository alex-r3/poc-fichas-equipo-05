import type { ReactNode } from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  GlassCard,
  Heading,
  Skeleton,
  Text
} from '@glinui/ui';

export function LoadingState({ message = 'Cargando información...' }: { message?: string }) {
  return (
    <GlassCard size="md" role="status" aria-live="polite" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Skeleton variant="glass" size="md" className="w-48" />
        <Skeleton variant="glass" size="sm" className="w-24 rounded-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton variant="liquid" className="h-20" />
        <Skeleton variant="liquid" className="h-20" />
        <Skeleton variant="liquid" className="h-20" />
      </div>
      <Text variant="muted" size="sm" className="text-center">
        {message}
      </Text>
    </GlassCard>
  );
}

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Alert variant="destructive" className="flex items-start justify-between gap-4">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">
        <AlertTitle>No se pudo cargar la información</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="shrink-0">
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Reintentar
        </Button>
      )}
    </Alert>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <GlassCard
      size="lg"
      className="flex flex-col items-center justify-center border-dashed text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <Inbox className="h-5 w-5 text-neutral-500" aria-hidden="true" />
      </div>
      <Heading level={3} size="sm" className="mt-3 text-base">
        {title}
      </Heading>
      <Text variant="muted" size="sm" className="mt-1 max-w-md">
        {description}
      </Text>
      {action && <div className="mt-4">{action}</div>}
    </GlassCard>
  );
}
