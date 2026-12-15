import { useState } from "react";
import { Button, TextField, Select, InlineNotice } from "@pyahu/react";
import { useZodForm, z } from "@pyahu/react/form";
const schema = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
  role: z.enum(["Viewer", "Editor"]),
});
export default function FormDemo() {
  const [preview, setPreview] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useZodForm(schema, { defaultValues: { email: "", role: "Viewer" } });
  return (
    <>
      <div>
        <h2>Preview an invitation</h2>
        <p>
          Validate a teammate’s address and role locally. No email will be sent.
        </p>
      </div>
      <form
        onChange={() => setPreview("")}
        noValidate
        onSubmit={handleSubmit(async ({ email, role }) => {
          if (isSubmitting) return;
          await new Promise((resolve) => setTimeout(resolve, 450));
          if (email.toLowerCase() === "taken@example.com") {
            setError(
              "email",
              { message: "This address is already a member." },
              { shouldFocus: true },
            );
            return;
          }
          setPreview(email + " · " + role);
        })}
      >
        <TextField
          label="Email address"
          type="email"
          readOnly={isSubmitting}
          placeholder="name@example.com"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        <Select
          label="Project role"
          disabled={isSubmitting}
          {...register("role")}
          error={errors.role?.message}
        >
          <option>Viewer</option>
          <option>Editor</option>
        </Select>
        <div className="example-buttons">
          <Button
            type="submit"
            pendingLabel={isSubmitting ? "Checking…" : undefined}
          >
            Preview invitation
          </Button>
          <Button
            variant="ghost"
            disabled={isSubmitting}
            onClick={() => {
              reset();
              setPreview("");
            }}
          >
            Reset
          </Button>
        </div>
        {preview && <InlineNotice tone="positive">{preview}</InlineNotice>}
      </form>
    </>
  );
}
