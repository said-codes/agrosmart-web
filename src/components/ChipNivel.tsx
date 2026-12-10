import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { NivelRiesgo } from '../types/api';
import { AppChip } from './AppChip';

export function ChipNivel({
  nivel,
  compact = false,
}: {
  nivel: NivelRiesgo;
  compact?: boolean;
}) {
  if (nivel === 'alto') {
    return (
      <AppChip tone="danger">
        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{compact ? 'Alto' : 'Riesgo alto'}</span>
      </AppChip>
    );
  }
  if (nivel === 'medio') {
    return (
      <AppChip tone="warn">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{compact ? 'Medio' : 'Riesgo medio'}</span>
      </AppChip>
    );
  }
  return (
    <AppChip tone="success">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{compact ? 'Bajo' : 'Riesgo bajo'}</span>
    </AppChip>
  );
}
