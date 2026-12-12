import { createContext, useContext } from 'react';

export interface RadioGroupContextValue {
  name: string;
  /** Valor seleccionado en modo controlado; undefined en modo no controlado. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  invalid: boolean;
  describedBy?: string;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export function useRadioGroup(): RadioGroupContextValue {
  const context = useContext(RadioGroupContext);
  if (!context) throw new Error('<Radio> must be used inside <RadioGroup>');
  return context;
}
