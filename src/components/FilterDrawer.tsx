"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon, FiltersIcon } from "./icons";

/** On small screens the filter column folds behind a button; from md up it is always shown. */
export function FilterDrawer({ activeCount, children }: { activeCount: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button variant="secondary"
        type="button"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center justify-between rounded-lg border border-line bg-surface px-4 text-sm font-medium md:hidden"
      >
        <span className="flex items-center gap-2">
          <FiltersIcon />
          {open ? "Hide filters" : "Filters"}
        </span>
        {activeCount > 0 && (
          <span className="font-mono text-xs text-muted tabular-nums">{activeCount} active</span>
        )}
        <ChevronDownIcon className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </Button>
      <div id="filters" className={`${open ? "block" : "hidden"} mt-3 md:mt-0 md:block`}>
        {children}
      </div>
    </div>
  );
}
