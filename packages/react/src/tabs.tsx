import * as RadixTabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
export function Tabs({
  label,
  items,
  value,
  onValueChange,
  keepMounted = true,
}: {
  label: string;
  items: readonly { id?: string; label: string; content: ReactNode }[];
  value?: string;
  onValueChange?: (value: string) => void;
  keepMounted?: boolean;
}) {
  return (
    <RadixTabs.Root
      defaultValue={items[0]?.id ?? "0"}
      value={value}
      onValueChange={onValueChange}
      className="py-tabs"
    >
      <RadixTabs.List aria-label={label}>
        {items.map(({ id, label }, i) => (
          <RadixTabs.Trigger key={id ?? label} value={id ?? String(i)}>
            {label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map(({ id, label, content }, i) => (
        <RadixTabs.Content
          key={id ?? label}
          value={id ?? String(i)}
          forceMount={keepMounted || undefined}
        >
          {content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
