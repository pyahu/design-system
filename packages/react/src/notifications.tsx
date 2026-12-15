"use client";
import { Toaster as Sonner, type ToasterProps } from "sonner";
export { toast, useSonner, type ToasterProps } from "sonner";
export function Toaster({
  toastOptions,
  className = "",
  ...props
}: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      closeButton
      {...props}
      className={"py-toaster " + className}
      toastOptions={{
        ...toastOptions,
        classNames: {
          ...toastOptions?.classNames,
          toast: "py-toast " + (toastOptions?.classNames?.toast ?? ""),
        },
      }}
    />
  );
}
