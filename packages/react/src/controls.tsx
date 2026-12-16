"use client";
import { useField, type FieldProps } from "./field.js";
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

export function TextField(props: ComponentProps<"input"> & FieldProps) {
  const { label, hint, error, className, ...input } = props;
  const field = useField({
    label,
    hint,
    error,
    required: input.required,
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
    required: select.required,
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
    required: textarea.required,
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
