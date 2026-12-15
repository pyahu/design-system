export const statuses = ["Active", "Draft", "Paused"] as const;
export type Project = {
  id: number;
  name: string;
  description: string;
  status: (typeof statuses)[number];
};
