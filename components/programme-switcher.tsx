"use client";

import { switchProgrammeAction } from "@/app/(app)/admin/programmes/actions";

export type ProgrammeSwitcherItem = {
  id: string;
  code: string;
  libelle: string;
};

export function ProgrammeSwitcher({
  programmes,
  activeId,
  compact = false,
}: {
  programmes: ProgrammeSwitcherItem[];
  activeId: string;
  compact?: boolean;
}) {
  const current = programmes.find((p) => p.id === activeId) ?? programmes[0];
  if (!current) return null;

  if (programmes.length < 2) {
    return (
      <span
        className={`truncate font-medium text-primary ${compact ? "max-w-[9rem] text-xs" : "max-w-[16rem] text-sm"}`}
        title={current.libelle}
      >
        {current.libelle}
      </span>
    );
  }

  return (
    <form action={switchProgrammeAction} className={compact ? "min-w-0" : "min-w-0"}>
      <label className="sr-only" htmlFor={compact ? "programme-switch-mobile" : "programme-switch"}>
        Programme
      </label>
      <select
        id={compact ? "programme-switch-mobile" : "programme-switch"}
        name="programmeId"
        defaultValue={activeId}
        aria-label="Changer de programme"
        className={`max-w-[14rem] truncate rounded-md border bg-transparent font-medium text-primary ${
          compact ? "h-8 px-2 text-xs" : "h-9 px-2 text-sm"
        }`}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {programmes.map((p) => (
          <option key={p.id} value={p.id}>
            {p.libelle}
          </option>
        ))}
      </select>
    </form>
  );
}
