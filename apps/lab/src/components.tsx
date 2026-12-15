import { Reference } from "./reference";
import { Examples } from "./examples";
import { useState, type ReactNode } from "react";
import {
  Popover,
  DropdownMenu,
  Tooltip,
  Disclosure,
  CommandDialog,
  Button,
  Badge,
  Dialog,
  Select,
  TextField,
  Card,
  Switch,
  RadioGroup,
  Checkbox,
  ConfirmDialog,
  DataState,
  TextArea,
  InlineNotice,
  Separator,
  CopyButton,
  KeyValueList,
  Progress,
  Avatar,
  Tabs,
} from "@pyahu/react";

const states = {
  loading: "Loading records…",
  empty: "No records yet",
  error: "Could not load records",
  denied: "Access required",
  stale: "Showing saved records",
  unknown: "Status unavailable",
  unsupported: "Unsupported in this environment",
};
export default function Components() {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const [command, setCommand] = useState(false);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("New project");
  const [variant, setVariant] = useState<"primary" | "secondary" | "ghost">(
    "primary",
  );
  const caption = value.trim();
  const [delivery, setDelivery] = useState("daily");
  const [confirm, setConfirm] = useState(false);
  const [draft, setDraft] = useState("Release notes");
  const [discarded, setDiscarded] = useState(false);
  const [state, setState] = useState<keyof typeof states>("loading");
  return (
    <>
      <div className="intro">
        <div>
          <h1>Components</h1>
          <p>
            Try these controls here or see them together in the{" "}
            <a href="#console">Console</a>.
          </p>
        </div>
      </div>
      <div className="catalog-search">
        <TextField
          label="Find a component"
          type="search"
          placeholder="Search by name, task or library"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Examples route="#components" query={query} />
      <p className="catalog-empty">No matches. Try another name or task.</p>
      <div className="catalog">
        <Sample
          query={query}
          names="textfield select"
          module="controls"
          guide="Use a native select for short lists. Connect hints and validation errors to a visible label."
        >
          <h2>TextField &amp; Select</h2>
          <TextField
            label="Button label"
            value={value}
            maxLength={30}
            onChange={(event) => setValue(event.target.value)}
            error={!caption ? "Enter a label for the button." : undefined}
          />
          <Select
            label="Button variant"
            value={variant}
            onChange={(event) =>
              setVariant(event.target.value as typeof variant)
            }
          >
            {["primary", "secondary", "ghost"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Select>
        </Sample>
        <Sample
          query={query}
          names="button dialog"
          module="controls"
          guide="Name actions with verbs. Provide a close button and return focus to the opener."
        >
          <h2>Button &amp; Dialog</h2>
          <p>Use the button to open a dialog.</p>
          <div>
            <Button
              variant={variant}
              disabled={!caption}
              onClick={() => setOpen(true)}
            >
              {caption || "No label"}
            </Button>
          </div>
          <code>
            {'<Button variant="' +
              variant +
              '" onClick={openDialog}>{' +
              JSON.stringify(caption) +
              "}</Button>"}
          </code>
        </Sample>
        <Sample
          query={query}
          names="badge"
          module="controls"
          guide="Include text so status is clear without color."
        >
          <h2>Badge</h2>
          <p>Use a short label to explain each status.</p>
          <div className="badges">
            <Badge tone="positive">Active</Badge>
            <Badge>Draft</Badge>
            <Badge tone="warning">Paused</Badge>
            <Badge tone="info">Updating</Badge>
            <Badge tone="danger">Failed</Badge>
          </div>
        </Sample>
        <Sample
          query={query}
          names="choices checkbox radiogroup switch"
          module="forms"
          guide="Use a switch for an immediate setting and radio buttons for one of several choices."
        >
          <h2>Choices</h2>
          <Switch label="Enable notifications" defaultChecked />
          <Checkbox label="Include activity summary" />
          <RadioGroup
            label="Digest frequency"
            value={delivery}
            onChange={setDelivery}
            options={[
              { value: "daily", label: "Daily" },
              { value: "weekly", label: "Weekly" },
            ]}
          />
        </Sample>
        <Sample
          query={query}
          names="confirm changes textarea confirmdialog"
          module="forms controls"
          guide="Label irreversible actions explicitly. Escape should keep the draft."
        >
          <h2>Confirm changes</h2>
          <TextArea
            label="Draft"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setDiscarded(false);
            }}
          />
          <div>
            <Button
              variant="danger"
              disabled={!draft}
              onClick={() => setConfirm(true)}
            >
              Discard draft
            </Button>
          </div>
          {discarded && (
            <InlineNotice tone="positive">Draft discarded.</InlineNotice>
          )}
        </Sample>
        <Sample
          query={query}
          names="data states datastate skeleton"
          module="data"
          guide="Distinguish no matches, missing access and network errors. Offer a recovery action."
        >
          <h2>Data states</h2>
          <Select
            label="State"
            value={state}
            onChange={(event) =>
              setState(event.target.value as keyof typeof states)
            }
          >
            {Object.keys(states).map((key) => (
              <option key={key}>{key}</option>
            ))}
          </Select>
          <DataState
            state={state}
            title={states[state]}
            action={
              state === "error" ? (
                <Button variant="secondary" onClick={() => setState("loading")}>
                  Retry
                </Button>
              ) : undefined
            }
          />
        </Sample>
        <Sample
          query={query}
          names="identity values avatar copybutton keyvaluelist"
          module="layout data"
          guide="Keep values selectable when clipboard access fails."
        >
          <h2>Identity &amp; values</h2>
          <Avatar name="Ada Silva" />
          <KeyValueList
            items={[
              { label: "Owner", value: "Ada Silva" },
              { label: "Project", value: "orbit-web" },
            ]}
          />
          <CopyButton
            label="Copy project"
            value="orbit-web"
            success="Copied"
            error="Copy failed. Select the value above."
          />
        </Sample>
        <Sample
          query={query}
          names="tabs progress"
          module="tabs data"
          guide="Use stable IDs for controlled tabs. Show a text equivalent for each progress value."
        >
          <h2>Tabs &amp; progress</h2>
          <Tabs
            label="Capacity"
            items={[
              {
                label: "Compute",
                content: <Progress value={65} label="65% used" />,
              },
              {
                label: "Storage",
                content: <Progress value={20} label="20% used" />,
              },
            ]}
          />
          <Separator />
          <a className="example-link" href="#console/resources">
            View resource cards
          </a>
        </Sample>
        <Sample
          query={query}
          names="notices inlinenotice"
          module="data"
          guide="Keep important messages visible near the affected control."
        >
          <h2>Notices</h2>
          <InlineNotice>New version available.</InlineNotice>
          <InlineNotice tone="warning">Approaching quota.</InlineNotice>
          <InlineNotice tone="danger">Connection lost.</InlineNotice>
        </Sample>
        <Sample
          query={query}
          names="contextual help tooltip popover disclosure"
          module="overlays"
          guide="Use a disclosure for persistent help. Keep interactive content out of tooltips."
        >
          <h2>Contextual help</h2>
          <div>
            <Tooltip
              label="Replica count"
              description="The number of running instances of a service."
            />
          </div>
          <div>
            <Popover label="About this preview">
              All examples use local data. Reload the page to reset this form.
            </Popover>
          </div>
          <Disclosure title="When to use a dialog">
            Use a dialog when an action needs a decision before the user
            continues.
          </Disclosure>
        </Sample>
        <Sample
          query={query}
          names="action menu dropdownmenu"
          module="overlays"
          guide="Use arrows to navigate and Escape to close."
        >
          <h2>Action menu</h2>
          <p>Change the label in the button example.</p>
          <div>
            <DropdownMenu
              label="Set label"
              actions={["Create project", "Invite member", "Save changes"].map(
                (label) => ({ label, onSelect: () => setValue(label) }),
              )}
            />
          </div>
          <output>{caption}</output>
        </Sample>
        <Sample
          query={query}
          names="commands commanddialog"
          module="overlays"
          guide="Give commands distinct labels. Use Enter to run a selection."
        >
          <h2>Commands</h2>
          <p>
            Search available destinations. Press Enter to open the first result.
          </p>
          <div>
            <Button variant="secondary" onClick={() => setCommand(true)}>
              Go to page
            </Button>
          </div>
        </Sample>
      </div>
      {command && (
        <CommandDialog
          title="Go to page"
          searchLabel="Find a page"
          emptyLabel="No matching pages"
          closeLabel="Close"
          onDismiss={() => setCommand(false)}
          actions={[
            { label: "Projects", onSelect: () => (location.hash = "projects") },
            {
              label: "Applications",
              onSelect: () => (location.hash = "console"),
            },
            {
              label: "Releases",
              onSelect: () => (location.hash = "console/releases"),
            },
            {
              label: "Resources",
              onSelect: () => (location.hash = "console/resources"),
            },
          ]}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title="Discard this draft?"
          cancelLabel="Cancel"
          confirmLabel="Discard"
          destructive
          onDismiss={() => setConfirm(false)}
          onConfirm={() => {
            setDraft("");
            setDiscarded(true);
            setConfirm(false);
          }}
        >
          The text in this example will be cleared.
        </ConfirmDialog>
      )}
      {open && (
        <Dialog title={caption} onDismiss={() => setOpen(false)}>
          <p>Press Escape or use the close button to return to the preview.</p>
          <div className="actions">
            <Button onClick={() => setOpen(false)}>Close</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}

function Sample({
  names,
  query,
  module,
  guide,
  children,
}: {
  names: string;
  query: string;
  module: string;
  guide: string;
  children: ReactNode;
}) {
  return (
    <Card
      className="sample"
      hidden={!(names + " " + guide).toLowerCase().includes(query)}
    >
      {children}
      <Reference module={module} guide={guide} />
    </Card>
  );
}
