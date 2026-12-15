import { useRef } from "react";
import { Button, Badge } from "@pyahu/react";
import { VirtualList, type VirtualListHandle } from "@pyahu/react/virtual";
const builds = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  name: ["Gateway", "Catalog", "Notifications", "Search"][i % 4],
  failed: i % 17 === 8,
}));
export default function VirtualDemo() {
  const list = useRef<VirtualListHandle>(null);
  return (
    <>
      <div className="example-controls">
        <div>
          <h2>Build history</h2>
          <p>10,000 sample builds · Scroll or jump to a record.</p>
        </div>
        <div className="example-buttons">
          <Button
            variant="secondary"
            onClick={() => list.current?.scrollToIndex(0)}
          >
            First build
          </Button>
          <Button
            variant="secondary"
            onClick={() => list.current?.scrollToIndex(builds.length - 1)}
          >
            Last build
          </Button>
        </div>
      </div>
      <VirtualList
        ref={list}
        label="Build history"
        items={builds}
        getKey={(build) => build.id}
        renderItem={(build) => (
          <div className="build-row">
            <code>#{build.id}</code>
            <span>{build.name}</span>
            <Badge tone={build.failed ? "danger" : "positive"}>
              {build.failed ? "Failed" : "Passed"}
            </Badge>
          </div>
        )}
      />
    </>
  );
}
