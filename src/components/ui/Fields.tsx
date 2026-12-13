"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDownIcon, CloseIcon, SearchIcon } from "@/components/icons";
import { Button } from "./Button";
import styles from "./fields.module.css";

const subscribe = () => () => {};
const useEnhanced = () => useSyncExternalStore(subscribe, () => true, () => false);

export function SearchField({ name, value, label, placeholder, children }: { name: string; value: string; label: string; placeholder?: string; children?: ReactNode }) {
  const enhanced = useEnhanced();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  return <div className={styles.searchField}>
    <SearchIcon className={styles.icon} />
    {children}
    <input ref={input} type="search" name={name} defaultValue={value} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder={placeholder} aria-label={label} className={styles.searchInput} />
    {enhanced && text && <Button variant="field" size="field" type="button" className={styles.clear} aria-label="Clear search" onClick={() => { if (input.current) { input.current.value = ""; input.current.focus(); } setText(""); }}><CloseIcon /></Button>}
  </div>;
}

export function SelectField({ icon, label, name, value, options }: { icon: ReactNode; label: string; name: string; value: string; options: [string, string][] }) {
  const enhanced = useEnhanced();
  const [selected, setSelected] = useState(value);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top?: number; bottom?: number; left: number; width: number; maxHeight: number }>({ top: 0, left: 0, width: 0, maxHeight: 240 });
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const listId = useId();
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => { if (!trigger.current?.contains(event.target as Node) && !popup.current?.contains(event.target as Node)) setOpen(false); };
    const blur = (event: FocusEvent) => { if (!trigger.current?.contains(event.target as Node) && !popup.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    popup.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    const closeOnResize = () => setOpen(false);
    const close = (event: Event) => { if (!popup.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", blur);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", closeOnResize);
    window.addEventListener("scroll", close, true);
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("focusin", blur); document.removeEventListener("keydown", escape); window.removeEventListener("resize", closeOnResize); window.removeEventListener("scroll", close, true); };
  }, [open]);
  function show() {
    if (open) { setOpen(false); return; }
    const rect = trigger.current!.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const height = Math.min(240, Math.max(spaceBelow, spaceAbove));
    const above = spaceBelow < 150 && spaceAbove > spaceBelow;
    setPosition({ ...(above ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }), left: Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(rect.width, 220) - 8)), width: Math.min(Math.max(rect.width, 220), window.innerWidth - 16), maxHeight: height });
    setOpen(true);
  }
  function move(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(popup.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = index;
    if (event.key === "ArrowDown") next = (index + 1) % items.length;
    else if (event.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault(); items[next]?.focus();
  }
  return <div className={styles.selectField}>
    <span className={styles.icon}>{icon}</span>
    {enhanced ? <>
      <input type="hidden" name={name} value={selected} />
      <Button variant="field" size="field" ref={trigger} type="button" className={styles.selectTrigger} aria-label={`${label}: ${options.find(([v]) => v === selected)?.[1] ?? selected}`} aria-expanded={open} aria-haspopup="listbox" aria-controls={open ? listId : undefined} onClick={show} onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); show(); } }}>
        {options.find(([v]) => v === selected)?.[1] ?? selected}<ChevronDownIcon className={styles.chevron} />
      </Button>
      {open && createPortal(<div ref={popup} id={listId} role="listbox" aria-label={label} className={styles.popup} style={{ ...position, position: "fixed" }} data-lenis-prevent onKeyDown={move}>
        {options.map(([v, text]) => <Button variant="field" size="field" key={v} type="button" role="option" aria-selected={selected === v} className={styles.option} onClick={() => { setSelected(v); setOpen(false); trigger.current?.focus(); }}>{text}<span aria-hidden="true">{selected === v ? "✓" : ""}</span></Button>)}
      </div>, document.body)}
    </> : <label className={styles.nativeLabel}><span className="sr-only">{label}</span><select name={name} defaultValue={value} className={styles.nativeSelect}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select><ChevronDownIcon className={styles.chevron} /></label>}
  </div>;
}
