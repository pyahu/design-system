import { useState } from "react";
import { Combobox } from "@pyahu/react/combobox";
import { Button, Checkbox, TextField, Select, Progress } from "@pyahu/react";

const apps = ["Catalog", "Gateway", "Search", "Worker"];
const stages = ["Development", "Staging", "Production"];
const messages = {
  en: [
    "Applications",
    "No results",
    "Show applications",
    "Environment",
    "Show environments",
    "Remove",
  ],
  pt: [
    "Aplicações",
    "Nenhum resultado",
    "Mostrar aplicações",
    "Ambiente",
    "Mostrar ambientes",
    "Remover",
  ],
  ar: [
    "التطبيقات",
    "لا توجد نتائج",
    "عرض التطبيقات",
    "البيئة",
    "عرض البيئات",
    "إزالة",
  ],
};
export default function Filters() {
  const [locale, setLocale] = useState<keyof typeof messages>("en");
  const [names, setNames] = useState<string[]>([]);
  const [stage, setStage] = useState<string | null>(null);
  const [file, setFile] = useState<File>();
  const [onlyFailed, setOnlyFailed] = useState(false);
  const [review, setReview] = useState(false);
  const [label, emptyLabel, toggleLabel, environment, toggle, remove] =
    messages[locale];
  return (
    <>
      <h2>Filter an export</h2>
      <Progress
        label={review ? "Step 2 of 2 · Review" : "Step 1 of 2 · Choose filters"}
        max={2}
        value={review ? 2 : 1}
      />
      <div hidden={review}>
        <Select
          label="Field language"
          value={locale}
          onChange={(e) => setLocale(e.target.value as keyof typeof messages)}
        >
          <option value="en">English</option>
          <option value="pt">Português</option>
          <option value="ar">العربية</option>
        </Select>
        <div lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
          <Combobox
            multiple
            label={label}
            items={apps}
            emptyLabel={emptyLabel}
            toggleLabel={toggleLabel}
            value={names}
            onChange={setNames}
            removeLabel={(item) => remove + " " + item}
          />
          <Combobox
            label={environment}
            items={stages}
            emptyLabel={emptyLabel}
            toggleLabel={toggle}
            value={stage}
            onChange={setStage}
          />
        </div>
        <Checkbox
          label="Only failed builds"
          checked={onlyFailed}
          onChange={(e) => setOnlyFailed(e.target.checked)}
        />
        <TextField
          type="file"
          label="Attach a file (optional)"
          hint="Preview only. The file stays on this device."
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </div>
      {review && (
        <p role="status">
          {names.join(", ") || "All applications"} ·{" "}
          {stage || "All environments"} ·{" "}
          {onlyFailed ? "Failed builds" : "All builds"} ·{" "}
          {file?.name || "No attachment"}
        </p>
      )}
      <Button onClick={() => setReview(!review)}>
        {review ? "Edit filters" : "Review filters"}
      </Button>
    </>
  );
}
