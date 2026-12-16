"use client";
import { Combobox as Base } from "@base-ui/react/combobox";
import { useRef, type Ref } from "react";
import { useField, type FieldProps } from "./field.js";

type Props = FieldProps & {
  id?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: () => void;
  onSearch?: (value: string) => void;
  busyLabel?: string;
  "aria-describedby"?: string;
  emptyLabel: string;
  toggleLabel: string;
  items: readonly string[];
  name?: string;
  disabled?: boolean;
} & (
    | {
        multiple: true;
        value: string[];
        onChange: (items: string[]) => void;
        removeLabel: (item: string) => string;
      }
    | {
        multiple?: false;
        value: string | null;
        onChange: (item: string | null) => void;
      }
  );

export function Combobox(props: Props) {
  const field = useField(props);
  const container = useRef<HTMLDivElement>(null);
  return (
    <Base.Root<string, boolean>
      name={props.name}
      onInputValueChange={props.onSearch}
      required={props.required}
      disabled={props.disabled}
      items={props.items}
      multiple={props.multiple}
      value={props.value}
      onValueChange={(next) => {
        if (props.multiple) {
          if (Array.isArray(next)) props.onChange(next);
        } else if (!Array.isArray(next)) props.onChange(next);
      }}
    >
      <div ref={container} className="py-field">
        {field.label}
        <Base.InputGroup className="py-control py-combo">
          {props.multiple && (
            <Base.Chips className="py-chips">
              {props.value.map((item) => (
                <Base.Chip key={item} className="py-chip">
                  {item}
                  <Base.ChipRemove aria-label={props.removeLabel(item)}>
                    ×
                  </Base.ChipRemove>
                </Base.Chip>
              ))}
              <Base.Input
                {...field.control}
                ref={props.ref}
                aria-required={props.required}
                aria-busy={!!props.busyLabel}
                onBlur={props.onBlur}
              />
            </Base.Chips>
          )}
          {!props.multiple && (
            <Base.Input
              {...field.control}
              ref={props.ref}
              aria-required={props.required}
              aria-busy={!!props.busyLabel}
              onBlur={props.onBlur}
            />
          )}
          <Base.Trigger aria-label={props.toggleLabel}>
            <span className="py-chevron" />
          </Base.Trigger>
        </Base.InputGroup>
        {field.note}
        {props.busyLabel && (
          <span className="py-hint" role="status">
            {props.busyLabel}
          </span>
        )}
        <Base.Portal container={container}>
          <Base.Positioner className="py-combo-position" sideOffset={5}>
            <Base.Popup className="py-options">
              {!props.busyLabel && <Base.Empty>{props.emptyLabel}</Base.Empty>}
              <Base.List>
                {(item: string) => (
                  <Base.Item key={item} value={item}>
                    {item}
                    <Base.ItemIndicator>✓</Base.ItemIndicator>
                  </Base.Item>
                )}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </div>
    </Base.Root>
  );
}
