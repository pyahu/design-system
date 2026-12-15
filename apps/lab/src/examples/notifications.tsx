import { useState } from "react";
import { Button, Badge } from "@pyahu/react";
import { toast, Toaster } from "@pyahu/react/notifications";
export default function NotificationsDemo() {
  const [archived, setArchived] = useState(false);
  return (
    <>
      <div>
        <h2>Project updates</h2>
        <p>Try a status message or undo an archive action.</p>
      </div>
      <div className="example-buttons">
        <Button
          variant="secondary"
          onClick={() =>
            toast.success("Changes saved", {
              description: "Your draft is up to date.",
            })
          }
        >
          Success
        </Button>
        <Button variant="secondary" onClick={() => toast.info("Build started")}>
          Info
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.warning("Storage almost full")}
        >
          Warning
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.error("Build failed", {
              description: "Check the build log and retry.",
            })
          }
        >
          Error
        </Button>
      </div>
      <div className="example-controls">
        <div className="example-buttons">
          Orbit{" "}
          <Badge tone={archived ? "neutral" : "positive"}>
            {archived ? "Archived" : "Active"}
          </Badge>
        </div>
        <Button
          onClick={() => {
            if (archived) {
              setArchived(false);
              toast.dismiss("archive");
              return;
            }
            setArchived(true);
            toast("Orbit archived", {
              id: "archive",
              duration: 8000,
              action: { label: "Undo", onClick: () => setArchived(false) },
            });
          }}
        >
          {archived ? "Restore project" : "Archive project"}
        </Button>
      </div>
      <Toaster
        toastOptions={{ closeButtonAriaLabel: "Dismiss notification" }}
      />
    </>
  );
}
