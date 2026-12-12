import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { clampProgress } from './clamp-progress';

export interface ProgressBarProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Valor continuo de 0 a 100 (Figma muestra los pasos 0 / 25 / 50 / 75 / 100). */
  value: number;
  /** Etiqueta visible bajo la barra; también es el nombre accesible. */
  label: ReactNode;
}

/** Progress Bar (Figma 5:607): pista de 8px redondeada, relleno Brand, etiqueta Caption. */
export function ProgressBar({ value, label, className, ...props }: ProgressBarProps) {
  const labelId = useId();
  const percent = clampProgress(value);

  return (
    <div className={cn('flex flex-col gap-2', className)} {...props}>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="h-(--progress-bar-height) w-full overflow-hidden rounded-full bg-(--progress-track)"
      >
        <div
          className="h-full rounded-full bg-(--progress-fill) transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p id={labelId} className="font-body text-caption text-(--progress-label-fg)">
        {label}
      </p>
    </div>
  );
}
