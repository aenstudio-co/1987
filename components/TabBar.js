"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const tabs = [["notes", "Notes"], ["quiz", "Quiz"]];
export default function TabBar() {
  const p = usePathname() || "";
  const active = p.split("/")[1];
  return (
    <nav className="tabs" aria-label="Main">
      {tabs.map(([k, l]) => (
        <Link key={k} href={`/${k}`} className={k === active ? "on" : ""} aria-current={k === active ? "page" : undefined}>{l}</Link>
      ))}
    </nav>
  );
}
