"use client";

import { useActionState } from "react";

import type { ActionState } from "@/app/admin/actions";

export function AdminForm({
  action,
  children,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-3xl space-y-4">
      {state?.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          {state.error}
        </p>
      ) : null}
      {children}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center rounded-full bg-[#ff2d87] px-5 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}

export function DeleteButton({
  action,
  fields,
  label = "Delete",
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  fields: Record<string, string>;
  label?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm("Delete this record? This cannot be undone.")) {
          event.preventDefault();
        }
      }}
      className="inline"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {state?.error ? (
        <span className="mr-2 text-xs text-red-600 dark:text-red-400">{state.error}</span>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="text-sm font-medium text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
      >
        {pending ? "Deleting…" : label}
      </button>
    </form>
  );
}
