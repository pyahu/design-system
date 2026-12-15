"use client";

import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { Button, Card } from "@pyahu/react";

async function readQueue({ signal }) {
  const response = await fetch("/api/queue", { signal });
  if (!response.ok) throw new Error("Queue unavailable");
  const { waiting } = await response.json();
  if (!Number.isSafeInteger(waiting) || waiting < 0)
    throw new Error("Invalid queue size");
  return waiting;
}

function queueLabel(count, loading) {
  if (count === undefined) return loading ? "Loading…" : "No count available";
  if (count === 0) return "Queue empty";
  return count === 1 ? "1 job waiting" : count + " jobs waiting";
}

function QueueStatus() {
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["queue", "waiting"],
    queryFn: readQueue,
    staleTime: 30_000,
    retry: false,
  });
  return (
    <Card aria-labelledby="queue">
      <h2 id="queue">Job queue</h2>
      <p role="status">{queueLabel(data, isFetching)}</p>
      {isError && <p role="alert">Could not refresh the queue. Try again.</p>}
      <Button
        pendingLabel={isFetching ? "Refreshing…" : undefined}
        onClick={() => refetch()}
      >
        Refresh queue
      </Button>
    </Card>
  );
}

export function Queue() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <QueueStatus />
    </QueryClientProvider>
  );
}
