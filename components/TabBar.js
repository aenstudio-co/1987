"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Each tab remembers the page and scroll position you left it on,
// so switching Notes <-> Quiz puts you back where you were.
const KEY = "cse-last-v1";
const tabs = [["notes", "Notes"], ["quiz", "Quiz"]];
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

export default function TabBar() {
  const path = usePathname() || "/";
  const seg = path.split("/")[1] || "notes"; // "/" is the Notes list
  const active = tabs.some(([k]) => k === seg) ? seg : null;
  const [last, setLast] = useState({});
  const restore = useRef(false);

  useEffect(() => { setLast(read()); }, []);

  // remember the current page for this tab; restore scroll when arriving from a tab tap
  useEffect(() => {
    if (!active) return;
    const d = read();
    if (!d[active] || d[active].path !== path) d[active] = { path, y: 0 };
    write(d); setLast(d);
    if (restore.current) {
      restore.current = false;
      const y = d[active].y || 0;
      if (y > 0) {
        const go = () => window.scrollTo(0, y);
        requestAnimationFrame(go); setTimeout(go, 60); setTimeout(go, 250);
      }
    }
  }, [path, active]);

  // keep the scroll position saved (also survives closing the app)
  useEffect(() => {
    if (!active) return;
    let t;
    const onScroll = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const d = read();
        if (d[active] && d[active].path === path) { d[active].y = Math.round(window.scrollY); write(d); }
      }, 150);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); clearTimeout(t); };
  }, [active, path]);

  const onTab = (k) => {
    if (active) { const d = read(); if (d[active]) { d[active].y = Math.round(window.scrollY); write(d); } }
    restore.current = k !== active;
  };

  return (
    <nav className="tabs" aria-label="Main">
      {tabs.map(([k, l]) => (
        <Link
          key={k}
          href={k === active ? `/${k}` : (last[k] && last[k].path) || `/${k}`}
          className={k === active ? "on" : ""}
          aria-current={k === active ? "page" : undefined}
          onClick={() => onTab(k)}
        >{l}</Link>
      ))}
    </nav>
  );
}