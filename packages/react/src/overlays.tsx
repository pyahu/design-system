import { useId, useRef, useState, type ReactNode } from "react";
import { Button, Dialog, TextField } from "./controls.js";

export function Popover({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <>
      <Button variant="secondary" popoverTarget={id}>
        {label}
      </Button>
      <div
        id={id}
        role="group"
        aria-label={label}
        popover="auto"
        className="py-popover"
      >
        {children}
      </div>
    </>
  );
}

export function Tooltip({
  label,
  description,
}: {
  label: string;
  description: string;
}) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <span
      className="py-tip"
      onMouseEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !dismissed) {
          event.stopPropagation();
          setDismissed(true);
        }
      }}
    >
      <button
        type="button"
        aria-describedby={id}
        onClick={() => setDismissed(false)}
      >
        {label}
      </button>
      <span role="tooltip" id={id} hidden={dismissed}>
        {description}
      </span>
    </span>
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
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function focus(index: number) {
    const buttons = menu.current?.querySelectorAll("button");
    if (buttons?.length)
      buttons[(index + buttons.length) % buttons.length]?.focus();
  }
  function close() {
    menu.current?.hidePopover();
    trigger.current?.focus();
  }
  return (
    <>
      <Button
        ref={trigger}
        variant="secondary"
        aria-haspopup="menu"
        popoverTarget={id}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            menu.current?.showPopover();
            focus(event.key === "ArrowDown" ? 0 : -1);
          }
        }}
      >
        {label} <span className="py-chevron" aria-hidden="true" />
      </Button>
      <div
        ref={menu}
        className="py-popover py-menu"
        popover="auto"
        id={id}
        role="menu"
        aria-label={label}
        onToggle={(event) => {
          if (
            event.newState === "open" &&
            menu.current?.matches(":popover-open") &&
            !menu.current.contains(document.activeElement)
          )
            focus(0);
        }}
        onKeyDown={(event) => {
          const current = Array.from(event.currentTarget.children).indexOf(
            event.target as Element,
          );
          if (event.key === "Tab") {
            close();
            return;
          }
          const targets: Record<string, number> = {
            ArrowDown: current + 1,
            ArrowUp: current - 1,
            Home: 0,
            End: -1,
          };
          if (Object.hasOwn(targets, event.key)) {
            event.preventDefault();
            focus(targets[event.key]);
          }
        }}
      >
        {actions.map((action) => (
          <button
            key={action.label}
            role="menuitem"
            type="button"
            tabIndex={-1}
            onClick={() => {
              close();
              action.onSelect();
            }}
          >
            {action.label}
          </button>
        ))}
      </div>
    </>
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
  const [query, setQuery] = useState("");
  const matches = actions.filter((a) =>
    a.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function run(action: Action) {
    onDismiss();
    action.onSelect();
  }
  return (
    <Dialog title={title} onDismiss={onDismiss}>
      <TextField
        label={searchLabel}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            matches[0]
          ) {
            event.preventDefault();
            run(matches[0]);
          }
        }}
      />
      <div className="py-commands">
        {matches.map((item) => (
          <Button variant="ghost" key={item.label} onClick={() => run(item)}>
            {item.label}
          </Button>
        ))}
        {!matches.length && <span role="status">{emptyLabel}</span>}
      </div>
      <div className="py-actions">
        <Button variant="secondary" onClick={onDismiss}>
          {closeLabel}
        </Button>
      </div>
    </Dialog>
  );
}
