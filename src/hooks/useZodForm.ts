import { useCallback, useState } from 'react';
import type { z } from 'zod';

type Errors<T> = Partial<Record<keyof T, string>>;

/** Small form helper: values + per-field errors from a Zod schema. Errors appear on submit, then update live. */
export function useZodForm<S extends z.ZodType<Record<string, unknown>>>(
  schema: S,
  initial: z.input<S> & Record<string, string>,
) {
  type Values = z.input<S> & Record<string, string>;
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors<Values>>({});
  const [submitted, setSubmitted] = useState(false);

  const check = useCallback(
    (next: Values): z.output<S> | null => {
      const result = schema.safeParse(next);
      if (result.success) {
        setErrors({});
        return result.data as z.output<S>;
      }
      const map: Errors<Values> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof Values | undefined;
        if (key !== undefined && map[key] === undefined) map[key] = issue.message;
      }
      setErrors(map);
      return null;
    },
    [schema],
  );

  const setValue = useCallback(
    (field: keyof Values, value: string) => {
      setValues((cur) => {
        const next = { ...cur, [field]: value };
        if (submitted) check(next);
        return next;
      });
    },
    [submitted, check],
  );

  const validate = useCallback((): z.output<S> | null => {
    setSubmitted(true);
    return check(values);
  }, [check, values]);

  const setServerError = useCallback((field: keyof Values, message: string) => setErrors((e) => ({ ...e, [field]: message })), []);

  return { values, setValues, setValue, errors, validate, setServerError };
}
