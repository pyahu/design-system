import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Users,
  FileClock,
  SquarePen,
  Settings2,
  PanelsTopLeft,
  Layers3,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Select,
  TextField,
  Switch,
  Table,
  DataState,
  CopyButton,
} from "@pyahu/react";
import { Combobox } from "@pyahu/react/combobox";
import "@pyahu/css/integrations.css";
import "./patterns.css";

const copy = {
  en: {
    title: "Application patterns",
    desc: "Explore complete workflows with sample data. Changes last until you leave this page.",
    workspace: "Organization",
    language: "Language",
    members: "Members",
    account: "Account settings",
    activity: "Activity log",
    role: "Role",
    person: "Member",
    choose: "Select a role",
    roles: ["Reader", "Editor", "Owner"],
    hint: "Search roles or use the arrow keys.",
    loading: "Loading roles…",
    empty: "No roles found",
    update: "Save access",
    same: "Choose another role first.",
    saved: "Saved",
    required: "Select a role before saving.",
    retry: "Role service unavailable. Try again.",
    fail: "Simulate a server error",
    name: "Display name",
    mail: "Email notifications",
    save: "Save profile",
    clear: "No changes yet",
    time: "Time",
    change: "Change",
    last: "Keep at least one owner.",
    settings: "Profile updated",
    links: [
      "Browse, sort and inspect",
      "Create or edit a project",
      "Review a multi-step export",
      "Loading, empty, error and denied states",
      "Environment dashboard",
      "Responsive navigation",
    ],
    more: "Related examples",
    login: "Signed in",
    source: "View source",
  },
  pt: {
    title: "Padrões de aplicação",
    desc: "Explore fluxos com dados fictícios. As alterações duram até sair desta página.",
    workspace: "Organização",
    language: "Idioma",
    members: "Membros",
    account: "Configurações da conta",
    activity: "Histórico de atividades",
    role: "Função",
    person: "Membro",
    choose: "Selecionar função",
    roles: ["Leitor", "Editor", "Proprietário"],
    hint: "Busque uma função ou use as setas.",
    loading: "Carregando funções…",
    empty: "Nenhuma função encontrada",
    update: "Salvar acesso",
    same: "Escolha outra função primeiro.",
    saved: "Alterações salvas",
    required: "Escolha uma função antes de salvar.",
    retry: "Serviço indisponível. Tente novamente.",
    fail: "Simular erro do servidor",
    name: "Nome de exibição",
    mail: "Notificações por e-mail",
    save: "Salvar perfil",
    clear: "Nenhuma alteração",
    time: "Hora",
    change: "Alteração",
    last: "Mantenha ao menos um proprietário.",
    settings: "Perfil atualizado",
    links: [
      "Pesquisar, ordenar e inspecionar",
      "Criar ou editar um projeto",
      "Revisar uma exportação em etapas",
      "Carregamento, vazio, erro e acesso negado",
      "Painel por ambiente",
      "Navegação responsiva",
    ],
    more: "Exemplos relacionados",
    login: "Sessão iniciada",
    source: "Ver código",
  },
};
type Locale = keyof typeof copy;
const links = [
  "#console",
  "#projects",
  "#components/combobox",
  "#components",
  "#console/resources",
  "#console/releases",
];
const icons = [Users, SquarePen, Layers3, Settings2, PanelsTopLeft, FileClock];
const people = ["Ada Lima", "Sam Chen", "Alex Martin"];
const orgs = ["Orion", "Juniper"];
type Event = { time: number; person: string; role?: number };
const initial = (roles: number[]) => ({ roles, events: [] as Event[] });
const source = () => import("./patterns.tsx?raw").then((m) => m.default);
export default function Patterns() {
  const [lang, setLang] = useState<Locale>("en");
  const [org, select] = useState(0);
  const [teams, setTeams] = useState([initial([2, 0, 1]), initial([1, 2, 0])]);
  const [profile, setProfile] = useState({ name: "Ada Lima", notify: true });
  const [code, setCode] = useState("");
  const t = copy[lang],
    team = teams[org];
  function record(event: Event) {
    setTeams((previous) =>
      previous.map((item, index) =>
        index !== org
          ? item
          : {
              roles: item.roles.map((role, n) =>
                people[n] === event.person && event.role !== undefined
                  ? event.role
                  : role,
              ),
              events: [event, ...item.events],
            },
      ),
    );
  }
  return (
    <div className="patterns" lang={lang}>
      <div className="intro">
        <div>
          <h1>{t.title}</h1>
          <p>{t.desc}</p>
        </div>
      </div>
      <div className="pattern-tools">
        <Select
          label={t.workspace}
          value={org}
          onChange={(e) => select(Number(e.target.value))}
        >
          {orgs.map((o, i) => (
            <option key={o} value={i}>
              {o}
            </option>
          ))}
        </Select>
        <Select
          label={t.language}
          value={lang}
          onChange={(e) => setLang(e.target.value as Locale)}
        >
          <option value="en">English</option>
          <option value="pt">Português</option>
        </Select>
      </div>
      <div className="pattern-grid">
        <Access key={org} roles={team.roles} t={t} save={record} />
        <Profile
          t={t}
          profile={profile}
          save={(p) => {
            setProfile(p);
            record({ time: Date.now(), person: p.name });
          }}
        />
      </div>
      <Card>
        <h2>
          {t.activity} · {orgs[org]}
        </h2>
        {team.events.length ? (
          <Table caption={t.activity}>
            <thead>
              <tr>
                <th scope="col">{t.time}</th>
                <th scope="col">{t.person}</th>
                <th scope="col">{t.change}</th>
              </tr>
            </thead>
            <tbody>
              {team.events.map((event) => (
                <tr key={event.time}>
                  <td>
                    <time dateTime={new Date(event.time).toISOString()}>
                      {new Intl.DateTimeFormat(lang, {
                        timeStyle: "medium",
                      }).format(event.time)}
                    </time>
                  </td>
                  <th scope="row">{event.person}</th>
                  <td>
                    {event.role === undefined
                      ? t.settings
                      : t.roles[event.role]}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <DataState state="empty" title={t.clear} />
        )}
      </Card>
      <h2>{t.more}</h2>
      <nav aria-label={t.more} className="pattern-links">
        {links.map((href, i) => {
          const Icon = icons[i];
          return (
            <a key={href} href={href}>
              <Icon />
              {t.links[i]}
              <ArrowUpRight />
            </a>
          );
        })}
      </nav>
      <details
        className="reference"
        onToggle={(e) => {
          if (e.currentTarget.open && !code) void source().then(setCode);
        }}
      >
        <summary>{t.source}</summary>
        {code && (
          <>
            <CopyButton
              label={lang === "pt" ? "Copiar" : "Copy"}
              value={code}
              success="✓"
              error={t.source}
            />
            <pre>{code}</pre>
          </>
        )}
      </details>
    </div>
  );
}
type Labels = typeof copy.en;
function Access({
  roles,
  t,
  save,
}: {
  roles: number[];
  t: Labels;
  save: (event: Event) => void;
}) {
  const [person, setPerson] = useState(1);
  const [role, setRole] = useState<number | null>(null);
  const [error, setError] = useState<"same" | "last" | "retry" | "required">();
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [fail, setFail] = useState(false);
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => setLoading(false), 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  useEffect(() => {
    if (error) input.current?.focus();
  }, [error]);
  return (
    <Card>
      <h2>{t.members}</h2>
      <form
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (pending) return;
          setSaved(false);
          if (role === null) return setError("required");
          if (role === roles[person]) return setError("same");
          if (roles[person] === 2 && roles.filter((n) => n === 2).length === 1)
            return setError("last");
          setError(undefined);
          setPending(true);
          const signal = request.current?.signal;
          await new Promise((resolve) => setTimeout(resolve, 450));
          if (signal?.aborted) return;
          setPending(false);
          if (fail) return setError("retry");
          save({ time: Date.now(), person: people[person], role });
          setSaved(true);
        }}
      >
        <Select
          disabled={pending}
          label={t.person}
          value={person}
          onChange={(e) => {
            setPerson(Number(e.target.value));
            setRole(null);
            setError(undefined);
            setSaved(false);
          }}
        >
          {people.map((p, i) => (
            <option key={p} value={i}>
              {p} · {t.roles[roles[i]]}
            </option>
          ))}
        </Select>
        <Combobox
          ref={input}
          required
          label={t.role}
          name="role"
          toggleLabel={t.choose}
          disabled={pending || loading}
          busyLabel={loading ? t.loading : undefined}
          emptyLabel={t.empty}
          error={error ? t[error] : undefined}
          hint={t.hint}
          items={t.roles}
          value={role === null ? null : t.roles[role]}
          onChange={(value) => {
            setRole(value === null ? null : t.roles.indexOf(value));
            setError(undefined);
            setSaved(false);
          }}
        />
        <Switch
          label={t.fail}
          disabled={pending}
          checked={fail}
          onChange={(e) => {
            setFail(e.target.checked);
            setError(undefined);
          }}
        />
        <div className="row">
          <Button
            type="submit"
            disabled={loading}
            pendingLabel={pending ? t.loading : undefined}
          >
            {t.update}
          </Button>
          {saved && (
            <Badge role="status" tone="positive">
              {t.saved}
            </Badge>
          )}
        </div>
      </form>
    </Card>
  );
}
type ProfileData = { name: string; notify: boolean };
function Profile({
  profile,
  t,
  save,
}: {
  profile: ProfileData;
  t: Labels;
  save: (p: ProfileData) => void;
}) {
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  return (
    <Card>
      <h2>{t.account}</h2>
      <form
        onChange={() => setSaved(false)}
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.name.trim()) return;
          save({ ...draft, name: draft.name.trim() });
          setSaved(true);
        }}
      >
        <TextField
          autoComplete="off"
          maxLength={54}
          required
          pattern=".*\S.*"
          label={t.name}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
        <Switch
          label={t.mail}
          checked={draft.notify}
          onChange={(e) => setDraft({ ...draft, notify: e.target.checked })}
        />
        <div className="row">
          <Button type="submit" variant="secondary">
            {t.save}
          </Button>
          {saved && (
            <Badge role="status" tone="positive">
              {t.saved}
            </Badge>
          )}
        </div>
      </form>
    </Card>
  );
}
