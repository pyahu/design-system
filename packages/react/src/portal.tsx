"use client";
import {
  useId,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Button, Dialog } from "./controls.js";
import { initials } from "./initials.js";
import { Avatar, Navigation } from "./layout.js";
import { DataState } from "./data.js";

type Links = ComponentProps<typeof Navigation>;

export function Sidebar({
  toggleLabel,
  ...links
}: Links & { toggleLabel: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  return (
    <div
      className="py-sidebar-links"
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          open &&
          trigger.current?.getClientRects().length
        ) {
          setOpen(false);
          trigger.current.focus();
        }
      }}
    >
      <Button
        className="py-sidebar-toggle"
        ref={trigger}
        variant="secondary"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(!open);
        }}
      >
        {toggleLabel}
        <span aria-hidden="true" className="py-chevron" />
      </Button>
      <div
        id={id}
        onClick={(event) => {
          if (
            open &&
            event.target instanceof Element &&
            event.target.closest("a")
          ) {
            setOpen(false);
            if (trigger.current?.getClientRects().length)
              trigger.current.focus();
          }
        }}
      >
        <Navigation {...links} />
      </div>
    </div>
  );
}

type Trigger = { label: string; trigger: ReactNode };
function PortalMenu({
  label,
  trigger,
  align = "start",
  onCloseAutoFocus,
  children,
}: Trigger & {
  align?: "start" | "end";
  children: ReactNode;
  onCloseAutoFocus?: ComponentProps<typeof Menu.Content>["onCloseAutoFocus"];
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>
        <Button
          variant="ghost"
          className="py-portal-trigger"
          aria-label={label}
        >
          {trigger}
        </Button>
      </Menu.Trigger>
      <Menu.Content
        onCloseAutoFocus={onCloseAutoFocus}
        aria-label={label}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        className="py-popover py-menu py-portal-menu"
      >
        {children}
      </Menu.Content>
    </Menu.Root>
  );
}

export function AppSwitcher({
  label,
  trigger,
  items,
  current,
}: Links & Pick<Trigger, "trigger">) {
  const navigating = useRef(false);
  return (
    <PortalMenu
      label={label}
      trigger={trigger}
      onCloseAutoFocus={(event) => {
        // Let the destination take focus after client-side navigation. Escape still returns to the trigger.
        if (navigating.current) event.preventDefault();
        navigating.current = false;
      }}
    >
      {items.map((item) => (
        <Menu.Item
          asChild
          key={item.href}
          onSelect={() => {
            navigating.current = current !== item.href;
          }}
        >
          <a
            href={item.href}
            aria-current={current === item.href ? "page" : undefined}
          >
            {item.icon}
            {item.label}
          </a>
        </Menu.Item>
      ))}
    </PortalMenu>
  );
}

type Organization = { id: string; name: string; icon?: ReactNode };
export function OrganizationSwitcher({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: readonly Organization[];
  value: string;
  onChange: (id: string) => void;
}) {
  const selected = items.find((item) => item.id === value);
  return (
    <PortalMenu
      label={selected ? label + ", " + selected.name : label}
      trigger={
        <>
          {selected?.icon}
          <span className="py-org-name">{selected?.name ?? label}</span>
          <span className="py-chevron" aria-hidden="true" />
        </>
      }
    >
      <Menu.RadioGroup value={value} onValueChange={onChange}>
        {items.map((item) => (
          <Menu.RadioItem key={item.id} value={item.id}>
            {item.icon}
            {item.name}
            <Menu.ItemIndicator aria-hidden="true">✓</Menu.ItemIndicator>
          </Menu.RadioItem>
        ))}
      </Menu.RadioGroup>
    </PortalMenu>
  );
}

export function UserMenu({
  label,
  name,
  src,
  actions,
}: {
  label: string;
  name: string;
  src?: string;
  actions: readonly { label: string; onSelect: () => void; icon?: ReactNode }[];
}) {
  return (
    <PortalMenu
      align="end"
      label={(src ? "" : initials(name) + ", ") + label + ", " + name}
      trigger={<Avatar name={name} src={src} />}
    >
      <Menu.Label className="py-user-name">{name}</Menu.Label>
      {actions.map((action) => (
        <Menu.Item key={action.label} onSelect={action.onSelect}>
          {action.icon}
          {action.label}
        </Menu.Item>
      ))}
    </PortalMenu>
  );
}

export type NotificationItem = {
  id: string;
  title: string;
  description?: string;
  read: boolean;
};
export function NotificationCenter({
  items,
  trigger,
  label,
  title,
  emptyLabel,
  closeLabel,
  readLabel,
  alreadyReadLabel,
  readAllLabel,
  onRead,
}: Trigger & {
  items: readonly NotificationItem[];
  title: string;
  emptyLabel: string;
  closeLabel: string;
  readLabel: string;
  alreadyReadLabel: string;
  readAllLabel: string;
  onRead: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const unread = items.filter((item) => !item.read);
  return (
    <>
      <Button
        className="py-portal-trigger"
        variant="ghost"
        aria-haspopup="dialog"
        aria-label={label}
        onClick={(e) => {
          e.currentTarget.focus();
          setOpen(true);
        }}
      >
        {trigger}
        {unread.length > 0 && (
          <span className="py-unread" aria-hidden="true">
            {unread.length}
          </span>
        )}
      </Button>
      {open && (
        <Dialog placement="end" title={title} onDismiss={() => setOpen(false)}>
          <div className="py-actions">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {closeLabel}
            </Button>
            <Button
              variant="ghost"
              aria-disabled={!unread.length}
              onClick={() => {
                if (unread.length) onRead(unread.map((item) => item.id));
              }}
            >
              {readAllLabel}
            </Button>
          </div>
          {items.length === 0 ? (
            <DataState state="empty" title={emptyLabel} />
          ) : (
            <ul className="py-inbox">
              {items.map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong>
                  {item.description && <p>{item.description}</p>}
                  <Button
                    variant="ghost"
                    aria-disabled={item.read}
                    aria-label={
                      (item.read ? alreadyReadLabel : readLabel) +
                      ", " +
                      item.title
                    }
                    onClick={() => {
                      if (!item.read) onRead([item.id]);
                    }}
                  >
                    {item.read && <span aria-hidden="true">✓</span>}
                    {item.read ? alreadyReadLabel : readLabel}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Dialog>
      )}
    </>
  );
}

type AccessProps = Omit<ComponentProps<typeof DataState>, "state">;
export function PermissionDenied(props: AccessProps) {
  return <DataState {...props} state="denied" />;
}
export function SessionExpired(props: AccessProps) {
  return <DataState {...props} state="expired" />;
}
