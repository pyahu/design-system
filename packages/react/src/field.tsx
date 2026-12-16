import { useId } from "react";
export type FieldProps = {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
};
export function useField({
  label,
  hint,
  required,
  error,
  id,
  "aria-describedby": description,
}: FieldProps & { id?: string; "aria-describedby"?: string }) {
  const unique = useId();
  const controlId = id ?? unique;
  const noteId = controlId + "-note";
  const note = error || hint;
  return {
    label: (
      <label htmlFor={controlId}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
    ),
    control: {
      id: controlId,
      ...(error ? { "aria-invalid": true as const } : {}),
      "aria-describedby":
        [description, note ? noteId : undefined].filter(Boolean).join(" ") ||
        undefined,
    },
    note: note && (
      <span
        className={error ? "py-error" : "py-hint"}
        id={noteId}
        role={error ? "alert" : undefined}
      >
        {note}
      </span>
    ),
  };
}
