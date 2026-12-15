import { useId, type ComponentProps, type ReactNode } from "react";
import { Button, Dialog } from "./controls.js";

type ChoiceProps = Omit<
  ComponentProps<"input">,
  "type" | "role" | "children"
> & { label: ReactNode };
export function Checkbox({ label, ...props }: ChoiceProps) {
  return (
    <label className="py-choice">
      <input {...props} type="checkbox" />
      {label}
    </label>
  );
}
export function Switch({ label, ...props }: ChoiceProps) {
  return (
    <label className="py-choice">
      <input {...props} type="checkbox" role="switch" />
      {label}
    </label>
  );
}
export function RadioGroup({
  label,
  options,
  name,
  value,
  onChange,
  disabled,
  required,
}: {
  label: string;
  name?: string;
  options: readonly { label: string; value: string; disabled?: boolean }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className="py-radio" disabled={disabled}>
      <legend>{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="py-choice">
          <input
            type="radio"
            name={name ?? id}
            required={required}
            checked={value === option.value}
            value={option.value}
            onChange={() => onChange(option.value)}
            disabled={option.disabled}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
export function ConfirmDialog({
  title,
  children,
  cancelLabel,
  confirmLabel,
  onConfirm,
  onDismiss,
  destructive = false,
}: {
  title: string;
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  onDismiss: () => void;
  destructive?: boolean;
}) {
  return (
    <Dialog title={title} role="alertdialog" onDismiss={onDismiss}>
      {children}
      <div className="py-actions">
        <Button variant="secondary" onClick={onDismiss}>
          {cancelLabel}
        </Button>
        <Button
          variant={destructive ? "danger" : "primary"}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
