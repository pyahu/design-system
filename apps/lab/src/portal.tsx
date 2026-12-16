import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  Building2,
  CircleDollarSign,
  Clock3,
  Boxes,
  LayoutGrid,
  Languages,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import {
  AppShell,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  Dialog,
  KeyValueList,
} from "@pyahu/react";
import {
  AppSwitcher,
  NotificationCenter,
  OrganizationSwitcher,
  PermissionDenied,
  SessionExpired,
  Sidebar,
  UserMenu,
} from "@pyahu/react/portal";
import { Reference } from "./reference";
import "./portal.css";

const copy = {
  en: {
    home: "Overview",
    orders: "Orders",
    billing: "Billing",
    app: "Switch app",
    org: "Organization",
    user: "Account",
    profile: "Profile",
    language: "Português",
    expire: "Simulate session expiry",
    notice: "Notifications",
    unread: "unread",
    read: "Mark as read",
    seen: "Read",
    readAll: "Mark all as read",
    close: "Close",
    noRows: "No pending items",
    invoices: "Invoices",
    empty: "No notifications yet",
    nav: "Workspace",
    menu: "Menu",
    trail: "Page path",
    recent: "Recent orders",
    view: "View all",
    open: "Awaiting shipment",
    shipped: "Shipped",
    due: "Outstanding invoices",
    invoice: "Invoice",
    paid: "Paid",
    pending: "Pending",
    customer: "Customer",
    amount: "Amount",
    ship: "Mark as shipped",
    received: "Order received",
    denied: "Access denied",
    reason: "Your role in this organization does not include billing.",
    back: "Back to overview",
    expired: "Session expired",
    again: "Start a new demo session to continue.",
    restart: "Restart demo",
    demo: "Demo data",
    hint: "Try Billing in Harbor Studio or simulate session expiry in the account menu.",
    docs: "Portal guide",
    account: "Demo account",
    details: "Order details",
    all: "All orders",
    filter: "Show pending only",
  },
  pt: {
    home: "Visão geral",
    orders: "Pedidos",
    billing: "Faturamento",
    app: "Trocar aplicativo",
    org: "Organização",
    user: "Conta",
    profile: "Perfil",
    language: "English",
    expire: "Simular sessão expirada",
    notice: "Notificações",
    unread: "por ler",
    read: "Marcar como lida",
    seen: "Lida",
    readAll: "Marcar todas como lidas",
    close: "Fechar",
    noRows: "Nenhum item pendente",
    invoices: "Faturas",
    empty: "Nenhuma notificação",
    nav: "Área de trabalho",
    menu: "Menu",
    trail: "Caminho da página",
    recent: "Pedidos recentes",
    view: "Ver todos",
    open: "Aguardando envio",
    shipped: "Enviado",
    due: "Faturas em aberto",
    invoice: "Fatura",
    paid: "Pago",
    pending: "Pendente",
    customer: "Cliente",
    amount: "Valor",
    ship: "Marcar como enviado",
    received: "Pedido recebido",
    denied: "Acesso negado",
    reason: "Seu perfil nesta organização não permite acessar o faturamento.",
    back: "Voltar à visão geral",
    expired: "Sessão expirada",
    again: "Inicie uma nova sessão de demonstração para continuar.",
    restart: "Reiniciar demonstração",
    demo: "Dados fictícios",
    hint: "Abra o faturamento da Harbor Studio ou simule uma sessão expirada no menu da conta.",
    docs: "Guia do portal",
    account: "Conta de demonstração",
    details: "Detalhes do pedido",
    all: "Todos os pedidos",
    filter: "Ver apenas pendentes",
  },
};

type Order = {
  id: string;
  customer: string;
  total: number;
  shipped: boolean;
  paid: boolean;
};
const organizations = [
  {
    id: "atlas",
    name: "Atlas Works",
    billing: true,
    orders: [
      {
        id: "1084",
        customer: "Cedar & Co.",
        total: 960,
        shipped: false,
        paid: false,
      },
      {
        id: "1083",
        customer: "Marlow Studio",
        total: 1280,
        shipped: true,
        paid: true,
      },
      {
        id: "1082",
        customer: "Pine & Field",
        total: 420,
        shipped: false,
        paid: true,
      },
      {
        id: "1081",
        customer: "Cobalt Lab",
        total: 665,
        shipped: true,
        paid: false,
      },
    ],
  },
  {
    id: "harbor",
    name: "Harbor Studio",
    billing: false,
    orders: [
      {
        id: "1084",
        customer: "River Office",
        total: 350,
        shipped: false,
        paid: true,
      },
      {
        id: "2050",
        customer: "Grove House",
        total: 560,
        shipped: true,
        paid: false,
      },
    ],
  },
];
type Locale = keyof typeof copy;
const user = "Alex Morgan";
export default function Portal({ route }: { route: string }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [expired, setExpired] = useState(false);
  const t = copy[locale];
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(expired);
  useLayoutEffect(() => {
    document.title =
      (expired ? t.expired : panel.current?.querySelector("h1")?.textContent) +
      " · Pyahu UI Lab";
    if (previous.current === expired) return;
    previous.current = expired;
    panel.current?.querySelector("h1")?.focus();
  }, [expired, t]);
  return (
    <div ref={panel} lang={locale === "pt" ? "pt-BR" : "en"}>
      {expired ? (
        <div className="portal-expired">
          <h1 tabIndex={-1}>{t.nav}</h1>
          <SessionExpired
            title={t.expired}
            description={t.again}
            action={
              <Button onClick={() => setExpired(false)}>{t.restart}</Button>
            }
          />
        </div>
      ) : (
        <Workspace
          locale={locale}
          route={route}
          onLanguage={() => setLocale(locale === "en" ? "pt" : "en")}
          onExpire={() => setExpired(true)}
        />
      )}
    </div>
  );
}

function Workspace({
  locale,
  route,
  onLanguage,
  onExpire,
}: {
  locale: Locale;
  route: string;
  onLanguage: () => void;
  onExpire: () => void;
}) {
  const [orgId, setOrgId] = useState(organizations[0].id);
  const [profile, setProfile] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const t = copy[locale];
  const org = organizations.find((o) => o.id === orgId)!;
  // Different organizations may use the same order numbers.
  const orderKey = (id: string) => org.id + "/" + id;
  const orders = org.orders.map((order) => ({
    ...order,
    shipped: order.shipped || sent.includes(orderKey(order.id)),
  }));
  const items = [
    { label: t.home, href: "#portal", icon: <Boxes /> },
    { label: t.orders, href: "#portal/orders", icon: <ShoppingBag /> },
    { label: t.billing, href: "#portal/billing", icon: <ReceiptText /> },
  ];
  const current = items.find((item) => item.href === route) ?? items[0];
  const home = current === items[0];
  const billing = current === items[2];
  const denied = billing && !org.billing;
  const messages = orders
    .map((order) => ({
      id:
        orderKey(order.id) +
        (sent.includes(orderKey(order.id)) ? "-sent" : "-new"),
      title:
        (sent.includes(orderKey(order.id)) ? t.shipped : t.received) +
        " · #" +
        order.id,
      description: order.customer,
    }))
    .map((item) => ({ ...item, read: seen.includes(item.id) }));
  const unread = messages.filter((m) => !m.read).length;
  const money = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  return (
    <>
      <AppShell
        toolbar={
          <>
            <AppSwitcher
              label={t.app}
              trigger={<LayoutGrid />}
              items={items}
              current={current.href}
            />
            <div className="portal-org">
              <OrganizationSwitcher
                label={t.org}
                items={organizations.map((o) => ({
                  ...o,
                  icon: <Building2 />,
                }))}
                value={orgId}
                onChange={setOrgId}
              />
            </div>
            <NotificationCenter
              label={t.notice + ", " + unread + " " + t.unread}
              trigger={<Bell />}
              items={messages}
              title={t.notice}
              emptyLabel={t.empty}
              closeLabel={t.close}
              readLabel={t.read}
              alreadyReadLabel={t.seen}
              readAllLabel={t.readAll}
              onRead={(ids) => setSeen((old) => [...old, ...ids])}
            />
            <UserMenu
              label={t.user}
              name={user}
              actions={[
                {
                  label: t.profile,
                  icon: <UserRound />,
                  onSelect: () => setProfile(true),
                },
                {
                  label: t.language,
                  icon: <Languages />,
                  onSelect: onLanguage,
                },
                { label: t.expire, icon: <Clock3 />, onSelect: onExpire },
              ]}
            />
          </>
        }
        sidebar={
          <Sidebar
            toggleLabel={t.menu}
            label={t.nav}
            items={items}
            current={current.href}
          />
        }
      >
        <Breadcrumbs
          label={t.trail}
          items={[{ label: org.name, href: "#portal" }]}
          current={current.label}
        />
        <h1 className="portal-title" tabIndex={-1}>
          {current.label}
        </h1>
        {denied ? (
          <PermissionDenied
            title={t.denied}
            description={t.reason}
            action={
              <a className="py-button py-button--secondary" href="#portal">
                {t.back}
              </a>
            }
          />
        ) : (
          <>
            {home && (
              <div className="portal-stats">
                <a href="#portal/orders">
                  <PackageCheck />
                  <span>{t.open}</span>
                  <strong>
                    {orders.filter((order) => !order.shipped).length}
                  </strong>
                  <ArrowRight />
                </a>
                {org.billing && (
                  <a href="#portal/billing">
                    <CircleDollarSign />
                    <span>{t.due}</span>
                    <strong>
                      {money.format(
                        orders.reduce(
                          (sum, o) => sum + (o.paid ? 0 : o.total),
                          0,
                        ),
                      )}
                    </strong>
                    <ArrowRight />
                  </a>
                )}
              </div>
            )}
            <Records
              key={org.id + current.href}
              orders={orders}
              t={t}
              home={home}
              billing={billing}
              format={money.format}
              ship={(id) => setSent((old) => [...old, orderKey(id)])}
            />
          </>
        )}
      </AppShell>
      {profile && (
        <Dialog title={t.profile} onDismiss={() => setProfile(false)}>
          <KeyValueList
            items={[
              { label: t.account, value: user },
              { label: t.org, value: org.name },
            ]}
          />
          <Button variant="secondary" onClick={() => setProfile(false)}>
            {t.close}
          </Button>
        </Dialog>
      )}
      <div className="portal-foot">
        <p>
          <strong>{t.demo}.</strong> {t.hint}
        </p>
        <a href="/docs/#build-a-portal">{t.docs} ↗</a>
      </div>
      <div lang="en">
        <Reference
          module="portal"
          example
          guide="Import the interactive controls from @pyahu/react/portal and the layout from @pyahu/react/server."
        />
      </div>
    </>
  );
}

function Records({
  orders,
  t,
  home,
  billing,
  format,
  ship,
}: {
  orders: Order[];
  t: typeof copy.en;
  home: boolean;
  billing: boolean;
  format: (value: number) => string;
  ship: (id: string) => void;
}) {
  const [detail, setDetail] = useState<Order>();
  const [pending, setPending] = useState(false);
  const list = home
    ? orders.slice(0, 3)
    : orders.filter((o) => !pending || !(billing ? o.paid : o.shipped));
  return (
    <Card className="portal-records">
      <div className="portal-bar">
        <h2>{home ? t.recent : billing ? t.invoices : t.all}</h2>
        {home ? (
          <a href="#portal/orders">
            {t.view}
            <ArrowRight />
          </a>
        ) : (
          <label>
            <input
              type="checkbox"
              checked={pending}
              onChange={(e) => setPending(e.target.checked)}
            />
            {t.filter}
          </label>
        )}
      </div>
      <ul>
        {list.map((order) => {
          const done = billing ? order.paid : order.shipped;
          return (
            <li key={order.id}>
              <button type="button" onClick={() => setDetail(order)}>
                <span>
                  <strong>{order.customer}</strong>
                  <small>
                    {billing ? t.invoice + " " : ""}#{order.id}
                  </small>
                </span>
                <Badge tone={done ? "positive" : "warning"}>
                  {done ? (billing ? t.paid : t.shipped) : t.pending}
                </Badge>
                <strong>{format(order.total)}</strong>
              </button>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p role="status">{t.noRows}</p>}
      {detail && (
        <Dialog
          title={(billing ? t.invoice : t.details) + " #" + detail.id}
          onDismiss={() => setDetail(undefined)}
        >
          <KeyValueList
            items={[
              { label: t.customer, value: detail.customer },
              { label: t.amount, value: format(detail.total) },
            ]}
          />
          <div className="py-actions">
            {!billing && !detail.shipped && (
              <Button
                onClick={() => {
                  ship(detail.id);
                  setDetail(undefined);
                }}
              >
                {t.ship}
              </Button>
            )}
            <Button variant="secondary" onClick={() => setDetail(undefined)}>
              {t.close}
            </Button>
          </div>
        </Dialog>
      )}
    </Card>
  );
}
