import { Button, Dialog, TextField, Select } from "@pyahu/react";
import { useZodForm, z } from "@pyahu/react/form";
import { type Project, statuses } from "./project";

const status = z.enum(statuses);
export default function ProjectEditor({
  project,
  projects,
  onSave,
  onDismiss,
}: {
  project: Project;
  projects: Project[];
  onSave: (project: Project) => void;
  onDismiss: () => void;
}) {
  const isNew = !project.id;
  const schema = z.object({
    name: z
      .string()
      .trim()
      .min(1, "Enter a project name.")
      .max(54)
      .refine(
        (name) =>
          !projects.some(
            (p) =>
              p.id !== project.id &&
              p.name.toLowerCase() === name.toLowerCase(),
          ),
        "A project with this name already exists.",
      ),
    description: z.string().trim().max(120),
    status,
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useZodForm(schema, { defaultValues: project });
  return (
    <Dialog
      title={isNew ? "New project" : "Edit project"}
      onDismiss={onDismiss}
    >
      <form
        noValidate
        onSubmit={handleSubmit((values) =>
          onSave({
            ...values,
            id: project.id || Math.max(0, ...projects.map((p) => p.id)) + 1,
          }),
        )}
      >
        <TextField
          label="Project name"
          required
          maxLength={54}
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label="Description (optional)"
          maxLength={120}
          error={errors.description?.message}
          {...register("description")}
        />
        <Select
          label="Status"
          error={errors.status?.message}
          {...register("status")}
        >
          {status.options.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </Select>
        <div className="actions">
          <Button variant="ghost" onClick={onDismiss}>
            Cancel
          </Button>
          <Button type="submit">
            {isNew ? "Create project" : "Save changes"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
