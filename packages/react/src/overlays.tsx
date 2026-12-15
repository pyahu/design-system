import type { ReactNode } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import * as Floating from "@radix-ui/react-popover";
import * as Hint from "@radix-ui/react-tooltip";
import { Command } from "cmdk";
import { Button, Dialog } from "./controls.js";

// Render inside the local theme and any native dialog's top layer.
const placement = { sideOffset: 8, collisionPadding: 12 };

export function Popover({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Floating.Root>
      <Floating.Trigger asChild>
        <Button variant="secondary">{label}</Button>
      </Floating.Trigger>
      <Floating.Content
        {...placement}
        role="group"
        aria-label={label}
        className="py-popover"
      >
        {children}
      </Floating.Content>
    </Floating.Root>
  );
}
export function Tooltip({
  label,
  description,
}: {
  label: string;
  description: string;
}) {
  return (
    <Hint.Provider delayDuration={350}>
      <Hint.Root>
        <Hint.Trigger className="py-tip">{label}</Hint.Trigger>
        <Hint.Content {...placement} className="py-tooltip">
          {description}
        </Hint.Content>
      </Hint.Root>
    </Hint.Provider>
  );
}

export function Disclosure({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="py-disclosure">
      <summary>{title}</summary>
      {children}
    </details>
  );
}

type Action = { label: string; onSelect: () => void };
export function DropdownMenu({
  label,
  actions,
}: {
  label: string;
  actions: readonly Action[];
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <Button variant="secondary">
          {label} <span className="py-chevron" aria-hidden="true" />
        </Button>
      </Menu.Trigger>
      <Menu.Content
        {...placement}
        className="py-popover py-menu"
        aria-label={label}
      >
        {actions.map((action) => (
          <Menu.Item key={action.label} onSelect={action.onSelect}>
            {action.label}
          </Menu.Item>
        ))}
      </Menu.Content>
    </Menu.Root>
  );
}

export function CommandDialog({
  title,
  searchLabel,
  emptyLabel,
  closeLabel,
  actions,
  onDismiss,
}: {
  title: string;
  searchLabel: string;
  emptyLabel: string;
  closeLabel: string;
  actions: readonly Action[];
  onDismiss: () => void;
}) {
  return (
    <Dialog title={title} onDismiss={onDismiss}>
      <Command label={searchLabel} tabIndex={undefined}>
        <div className="py-field">
          <span aria-hidden="true">{searchLabel}</span>
          <Command.Input className="py-control" aria-label={searchLabel} />
        </div>
        <Command.List className="py-commands" label={title}>
          <Command.Empty role="status">{emptyLabel}</Command.Empty>
          {actions.map((action) => (
            <Command.Item
              key={action.label}
              value={action.label}
              onSelect={() => {
                onDismiss();
                action.onSelect();
              }}
            >
              {action.label}
            </Command.Item>
          ))}
        </Command.List>
      </Command>
      <div className="py-actions">
        <Button variant="secondary" onClick={onDismiss}>
          {closeLabel}
        </Button>
      </div>
    </Dialog>
  );
}
