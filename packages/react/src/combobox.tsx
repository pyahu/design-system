"use client";
import { Combobox as Base } from "@base-ui/react/combobox";
import { useId, useRef } from "react";

type Props = {
  label: string;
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
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  return (
    <Base.Root<string, boolean>
      name={props.name}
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
        <label htmlFor={id}>{props.label}</label>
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
              <Base.Input id={id} />
            </Base.Chips>
          )}
          {!props.multiple && <Base.Input id={id} />}
          <Base.Trigger aria-label={props.toggleLabel}>
            <span className="py-chevron" />
          </Base.Trigger>
        </Base.InputGroup>
        <Base.Portal container={container}>
          <Base.Positioner className="py-combo-position" sideOffset={5}>
            <Base.Popup className="py-options">
              <Base.Empty>{props.emptyLabel}</Base.Empty>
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
