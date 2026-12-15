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
    formState: { errors },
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
        onSubmit={handleSubmit(({ email, role }) =>
          setPreview(email + " · " + role),
        )}
      >
        <TextField
          label="Email address"
          type="email"
          placeholder="name@example.com"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        <Select
          label="Project role"
          {...register("role")}
          error={errors.role?.message}
        >
          <option>Viewer</option>
          <option>Editor</option>
        </Select>
        <div className="example-buttons">
          <Button type="submit">Preview invitation</Button>
          <Button
            variant="ghost"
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
