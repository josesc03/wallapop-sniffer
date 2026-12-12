import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/cn';
import { clampProgress } from './clamp-progress';

export interface CircularProgressProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Valor continuo de 0 a 100. */
  value: number;
  /** Nombre accesible (no hay etiqueta visible aparte del porcentaje). */
  label: string;
}

const SIZE = 48;
const STROKE = 5;
const RADIUS = (SIZE - STROKE) / 2;

/**
 * Circular Progress (Figma 32:379): 48px, trazo de 5px, empieza arriba y avanza en sentido
 * horario, con el porcentaje en el centro. La animación respeta prefers-reduced-motion
 * (regla global en globals.css).
 */
export function CircularProgress({ value, label, className, ...props }: CircularProgressProps) {
  const percent = clampProgress(value);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn('relative inline-flex size-12 items-center justify-center', className)}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-(--progress-track)"
        />
        {percent > 0 && (
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            pathLength={100}
            strokeDasharray={`${percent} 100`}
            // Extremos redondeados como en Figma, salvo el anillo completo
            strokeLinecap={percent < 100 ? 'round' : 'butt'}
            className="stroke-(--progress-fill) transition-[stroke-dasharray] duration-300"
          />
        )}
      </svg>
      <span
        aria-hidden="true"
        className="relative font-body text-data-sm text-(--progress-label-fg)"
      >
        {Math.round(percent)}%
      </span>
    </div>
  );
}
