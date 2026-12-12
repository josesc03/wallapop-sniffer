import { useId } from 'react';

/** Ids del campo y de sus textos de ayuda / error, para enlazarlos con aria-describedby. */
export function useFieldIds(id?: string) {
  const generated = useId();
  const fieldId = id ?? generated;
  return { fieldId, hintId: `${fieldId}-hint`, errorId: `${fieldId}-error` };
}

/** Une los ids presentes en un valor para aria-describedby (undefined si no hay ninguno). */
export function describedBy(...ids: (string | false | null | undefined)[]): string | undefined {
  const value = ids.filter(Boolean).join(' ');
  return value === '' ? undefined : value;
}
