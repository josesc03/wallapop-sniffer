import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type TooltipPlacement = 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export interface TooltipProps {
  /** Contenido breve, no esencial y no interactivo (spec §10.3). */
  content: ReactNode;
  /** Un único elemento enfocable (botón, enlace…). */
  children: ReactNode;
  /**
   * Posición respecto al disparador. Figma: top-end = RightBottom, top-start = LeftBottom,
   * bottom-end = RightUpper, bottom-start = LeftUpper (la esquina recta apunta al disparador).
   */
  placement?: TooltipPlacement;
  delayDuration?: number;
  className?: string;
}

/**
 * Tooltip (Figma 5:601) sobre Radix: se abre con hover y foco, se cierra con Escape sin mover
 * el foco, y sigue abierto mientras el puntero está encima (WCAG 1.4.13).
 *
 * Sin flecha: una esquina sin redondear apunta al disparador (). Se lee de
 * data-side / data-align, así sigue siendo correcta cuando Radix voltea el tooltip por falta de
 * espacio.
 */
export function Tooltip({
  content,
  children,
  placement = 'top-end',
  delayDuration = 300,
  className,
}: TooltipProps) {
  const [side, align] = placement.split('-') as ['top' | 'bottom', 'start' | 'end'];

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={4}
            className={cn(
              'z-50 max-w-(--tooltip-max-width) rounded-md px-3 py-2 font-body text-body',
              'border-(length:--field-border-width) border-(--tooltip-border) bg-(--tooltip-bg) text-(--tooltip-fg)',
              'data-[side=top]:data-[align=end]:rounded-br-none',
              'data-[side=top]:data-[align=start]:rounded-bl-none',
              'data-[side=bottom]:data-[align=end]:rounded-tr-none',
              'data-[side=bottom]:data-[align=start]:rounded-tl-none',
              className,
            )}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
