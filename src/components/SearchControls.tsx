import Link from "next/link";
import type { ReactNode } from "react";
import { WORK_MODES } from "@/db/schema";
import { ROLE_FAMILIES, SENIORITIES } from "@/lib/classifyJob";
import { searchHref, type SearchFilters } from "@/lib/filters";
import { ROLE_FAMILY_LABELS, SENIORITY_LABELS, WORK_MODE_LABELS } from "@/lib/labels";
import type { SearchResult } from "@/lib/queries";
import { ChevronDownIcon, ClockIcon, CloseIcon, PinIcon } from "./icons";
import { SearchField, SelectField } from "@/components/ui/Fields";
import { actionClass } from "@/components/ui/actions";
import { Button } from "@/components/ui/Button";
import styles from "@/components/ui/fields.module.css";
import { CompanyOptions } from "@/components/CompanyOptions";
import { FilterScrollArea } from "@/components/FilterScrollArea";

interface Chip {
  label: string;
  href: string;
}

/** Every active sidebar filter as a chip whose link removes just that filter. */
export function activeChips(f: SearchFilters): Chip[] {
  const without = <K extends "workMode" | "seniority" | "roleFamily" | "stack">(key: K, v: string) =>
    searchHref(f, { [key]: (f[key] as string[]).filter((x) => x !== v) } as Partial<SearchFilters>);
  return [
    ...f.workMode.map((v) => ({ label: WORK_MODE_LABELS[v], href: without("workMode", v) })),
    ...f.seniority.map((v) => ({ label: SENIORITY_LABELS[v], href: without("seniority", v) })),
    ...f.roleFamily.map((v) => ({ label: ROLE_FAMILY_LABELS[v], href: without("roleFamily", v) })),
    ...f.stack.map((v) => ({ label: v, href: without("stack", v) })),
    ...f.company.map((v) => ({ label: v, href: searchHref(f, { company: f.company.filter((x) => x !== v) }) })),
    ...(f.salaryMin !== null ? [{ label: `₹${f.salaryMin} LPA+`, href: searchHref(f, { salaryMin: null }) }] : []),
    ...(f.founding ? [{ label: "Founding roles", href: searchHref(f, { founding: false }) }] : []),
  ];
}

export function SearchBar({ filters: f }: { filters: SearchFilters }) {
  const chips = activeChips(f);
  return (
    <div className="grid gap-px rounded-2xl border border-line bg-line lg:grid-cols-[minmax(0,1fr)_200px_240px_auto]">
      <SearchField key={f.q} name="q" value={f.q} label="Search roles, companies or stack" placeholder="Role, company or stack">
        {chips.map((c) => (
          <Link key={c.href + c.label} href={c.href} className="flex items-center gap-1.5 rounded-md bg-chip py-1 pr-1.5 pl-2 text-xs font-medium text-ink-2 transition-colors hover:bg-line-strong">
            {c.label}<CloseIcon className="size-3.5" /><span className="sr-only"> (remove filter)</span>
          </Link>
        ))}
      </SearchField>
      <SelectField
        key={f.location}
        icon={<PinIcon />}
        label="Location"
        name="location"
        value={f.location}
        options={[["bengaluru", "Bengaluru roles"], ["anywhere", "Any location"]]}
      />
      <SelectField
        key={f.window}
        icon={<ClockIcon />}
        label="Hiring signal"
        name="window"
        value={f.window}
        options={[["24h", "Last 24 hours"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["any", "Any time"]]}
      />
      <Button
        type="submit"
        className="min-h-14 px-7"
      >
        Search
      </Button>
    </div>
  );
}

function Count({ n, on }: { n: number; on: boolean }) {
  return (
    <span className={`min-w-7 rounded-md px-1.5 text-center text-xs leading-5 tabular-nums ${on ? "bg-raised font-medium text-ink-2" : "bg-chip text-muted"}`}>
      {n}
    </span>
  );
}

function Group({ title, children, scroll = true, note }: { title: string; children: ReactNode; scroll?: boolean; note?: ReactNode }) {
  return (
    <details open className="group border-b border-line py-4 first:pt-0">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded text-sm font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDownIcon className="size-4 text-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>
      {scroll ? <div className="mt-3"><FilterScrollArea label={`${title} options`}><ul className="space-y-1">{children}</ul></FilterScrollArea></div> : children}
      {note}
    </details>
  );
}

function Option({ name, value, label, count, checked }: { name: string; value: string; label: string; count: number; checked: boolean }) {
  const empty = count === 0 && !checked;
  return (
    <li>
      <label className={`flex items-center gap-3 rounded-md py-1 text-sm ${empty ? "cursor-default text-muted/60" : "cursor-pointer text-ink-2 hover:text-ink"}`}>
        <input type="checkbox" name={name} value={value} defaultChecked={checked} disabled={empty} className={styles.checkbox} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <Count n={count} on={checked} />
      </label>
    </li>
  );
}

function SalaryOption({ value, label, count, checked }: { value: string; label: string; count: number; checked: boolean }) {
  return <li><label className="flex cursor-pointer items-center gap-3 rounded-md py-1 text-sm text-ink-2 hover:text-ink">
    <input type="radio" name="salaryMin" value={value} defaultChecked={checked} className={styles.radio} />
    <span className="min-w-0 flex-1">{label}</span>{value && <Count n={count} on={checked} />}
  </label></li>;
}

export function FilterPanel({ filters: f, facets }: { filters: SearchFilters; facets: SearchResult["facets"] }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 md:border-0 md:bg-transparent md:p-0">
      <Group title="Work mode">
        {WORK_MODES.map((v) => (
          <Option key={v} name="workMode" value={v} label={WORK_MODE_LABELS[v]} count={facets.workMode[v] ?? 0} checked={f.workMode.includes(v)} />
        ))}
      </Group>
      <Group title="Level">
        {SENIORITIES.map((v) => (
          <Option key={v} name="seniority" value={v} label={SENIORITY_LABELS[v]} count={facets.seniority[v] ?? 0} checked={f.seniority.includes(v)} />
        ))}
      </Group>
      <Group title="Role family">
        {ROLE_FAMILIES.map((v) => (
          <Option key={v} name="roleFamily" value={v} label={ROLE_FAMILY_LABELS[v]} count={facets.roleFamily[v] ?? 0} checked={f.roleFamily.includes(v)} />
        ))}
      </Group>
      <Group title="Tech stack">
        {facets.stack.map(({ value, count }) => (
          <Option key={value} name="stack" value={value} label={value} count={count} checked={f.stack.includes(value)} />
        ))}
      </Group>
      <Group title="Companies" scroll={false}>
        <CompanyOptions options={facets.company} selected={f.company} />
      </Group>
      <Group title="Founding roles">
        <Option name="founding" value="1" label="Founding roles only" count={facets.founding} checked={f.founding} />
      </Group>
      <Group title="Advertised salary" note={<p className="pt-2 text-xs leading-relaxed text-muted">The advertised upper range must reach the selected amount. Roles without a disclosed salary are excluded.</p>}>
        <SalaryOption value="" label="Any advertised salary" count={0} checked={f.salaryMin === null} />
        {([10, 20, 30, 50] as const).map((threshold) => (
          <SalaryOption key={threshold} value={String(threshold)} label={`₹${threshold} LPA+`} count={facets.salary[String(threshold)] ?? 0} checked={f.salaryMin === threshold} />
        ))}
      </Group>
      <div className="sticky bottom-0 z-10 -mx-2 mt-2 flex gap-2 bg-surface/70 px-2 py-3 backdrop-blur-md md:bg-ground/70">
        <Button
          type="submit"
        >
          Apply
        </Button>
        <Link href="/companies" className={`${actionClass("secondary")} rounded-lg px-4 py-2 text-sm`}>
          Reset
        </Link>
      </div>
    </div>
  );
}
