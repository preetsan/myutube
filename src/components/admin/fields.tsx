import { CATEGORIES } from "@/lib/catalog";

export function TextField({
  name,
  label,
  defaultValue,
  required,
  type = "text",
  hint,
  readOnly,
}: {
  name: string;
  label: string;
  defaultValue?: string | number | null;
  required?: boolean;
  type?: string;
  hint?: string;
  readOnly?: boolean;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        readOnly={readOnly}
        defaultValue={defaultValue ?? ""}
        className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-foreground outline-none focus:border-[#ff2d87] dark:border-zinc-700 dark:bg-zinc-950"
      />
      {hint ? <span className="text-xs text-zinc-500">{hint}</span> : null}
    </label>
  );
}

export function TextAreaField({
  name,
  label,
  defaultValue,
  required,
  rows = 4,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  required?: boolean;
  rows?: number;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      <textarea
        name={name}
        required={required}
        rows={rows}
        defaultValue={defaultValue ?? ""}
        className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-[#ff2d87] dark:border-zinc-700 dark:bg-zinc-950"
      />
    </label>
  );
}

export function SelectField({
  name,
  label,
  defaultValue,
  required,
  options,
}: {
  name: string;
  label: string;
  defaultValue?: string | number | null;
  required?: boolean;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      <select
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-foreground outline-none focus:border-[#ff2d87] dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="" disabled>
          Select…
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CheckboxField({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 rounded border-zinc-300 text-[#ff2d87]"
      />
      <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
    </label>
  );
}

export function CategoryChecks({ selected }: { selected?: string[] }) {
  const chosen = new Set(selected ?? []);
  const options = CATEGORIES.filter((item) => item !== "All");
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Categories</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((category) => (
          <label key={category} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="category"
              value={category}
              defaultChecked={chosen.has(category)}
              className="size-4 rounded border-zinc-300"
            />
            {category}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
