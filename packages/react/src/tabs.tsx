import * as RadixTabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
export function Tabs({
  label,
  items,
}: {
  label: string;
  items: readonly { label: string; content: ReactNode }[];
}) {
  return (
    <RadixTabs.Root defaultValue="0" className="py-tabs">
      <RadixTabs.List aria-label={label}>
        {items.map(({ label }, i) => (
          <RadixTabs.Trigger key={label} value={String(i)}>
            {label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map(({ label, content }, i) => (
        <RadixTabs.Content key={label} value={String(i)} forceMount>
          {content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
