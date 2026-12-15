"use client";
import {
  useId,
  useRef,
  useLayoutEffect,
  type ComponentProps,
  type ReactNode,
} from "react";

function classes(...values: (string | undefined)[]) {
  return values.filter(Boolean).join(" ");
}

type ButtonProps = ComponentProps<"button"> & {
  pendingLabel?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
};
export function Button({
  variant = "primary",
  pendingLabel,
  children,
  onClick,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes("py-button", "py-button--" + variant, className)}
      {...props}
      aria-busy={pendingLabel ? true : props["aria-busy"]}
      aria-disabled={pendingLabel ? true : props["aria-disabled"]}
      onClick={pendingLabel ? (e) => e.preventDefault() : onClick}
    >
      {pendingLabel || children}
    </button>
  );
}

type FieldProps = { label: string; hint?: string; error?: string };
function useField({
  label,
  hint,
  error,
  id,
  "aria-describedby": description,
}: FieldProps & { id?: string; "aria-describedby"?: string }) {
  const unique = useId();
  const controlId = id ?? unique;
  const noteId = controlId + "-note";
  const note = error || hint;
  return {
    label: <label htmlFor={controlId}>{label}</label>,
    control: {
      id: controlId,
      ...(error ? { "aria-invalid": true as const } : {}),
      "aria-describedby":
        classes(description, note ? noteId : undefined) || undefined,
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

export function TextField(props: ComponentProps<"input"> & FieldProps) {
  const { label, hint, error, className, ...input } = props;
  const field = useField({
    label,
    hint,
    error,
    id: input.id,
    "aria-describedby": input["aria-describedby"],
  });
  return (
    <div className="py-field">
      {field.label}
      <input
        {...input}
        {...field.control}
        className={classes("py-control", className)}
      />
      {field.note}
    </div>
  );
}

export function Select(props: ComponentProps<"select"> & FieldProps) {
  const { label, hint, error, className, ...select } = props;
  const field = useField({
    label,
    hint,
    error,
    id: select.id,
    "aria-describedby": select["aria-describedby"],
  });
  return (
    <div className="py-field">
      {field.label}
      <select
        {...select}
        {...field.control}
        className={classes("py-control", className)}
      />
      {field.note}
    </div>
  );
}

export function TextArea(props: ComponentProps<"textarea"> & FieldProps) {
  const { label, hint, error, className, ...textarea } = props;
  const field = useField({
    label,
    hint,
    error,
    id: textarea.id,
    "aria-describedby": textarea["aria-describedby"],
  });
  return (
    <div className="py-field">
      {field.label}
      <textarea
        {...textarea}
        {...field.control}
        className={classes("py-control", className)}
      />
      {field.note}
    </div>
  );
}

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & {
  tone?: "neutral" | "positive" | "warning" | "danger" | "info";
}) {
  return (
    <span
      className={classes("py-badge", "py-badge--" + tone, className)}
      {...props}
    />
  );
}

type DialogProps = {
  placement?: "center" | "end";
  role?: "dialog" | "alertdialog";
  title: string;
  children: ReactNode;
  onDismiss: () => void;
};
export function Dialog({
  title,
  children,
  onDismiss,
  placement = "center",
  role = "dialog",
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={"py-dialog py-dialog--" + placement}
      role={role}
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <h2 id={id}>{title}</h2>
      {children}
    </dialog>
  );
}
