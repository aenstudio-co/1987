import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopic } from "../data/content";
import Highlighter from "./Highlighter";

export default function NotesView({ topic, sub }) {
  const t = getTopic(topic);
  const s = t && t.subtopics.find((x) => x.slug === sub);
  if (!s) notFound();

  // Ordered notes (e.g. the Constitution) keep their order and group by article;
  // everything else is sorted A-Z.
  const ordered = s.notes.some((n) => n.group);
  const groups = [];
  let rail = [];
  if (ordered) {
    s.notes.forEach((n) => {
      let g = groups[groups.length - 1];
      if (!g || g.name !== n.group) { g = { name: n.group, id: "g" + groups.length, tag: n.tag, items: [] }; groups.push(g); }
      g.items.push(n);
    });
    rail = groups.map((g) => ({ label: g.tag, id: g.id }));
  } else {
    const by = {};
    [...s.notes].sort((a, b) => a.term.localeCompare(b.term)).forEach((n) => { (by[n.term[0].toUpperCase()] ||= []).push(n); });
    Object.entries(by).forEach(([L, items]) => groups.push({ name: L, id: L, items }));
    rail = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((c) => ({ label: c, id: by[c] ? c : null }));
  }

  return (
    <>
      <div className="top"><Link href={`/notes/${t.slug}`}>&lsaquo; {t.title}</Link></div>
      <h1>{s.title}</h1>
      {!s.notes.length && <p className="sub">Notes coming soon.</p>}
      {!!s.notes.length && <p className="muted" style={{ margin: "-12px 0 8px" }}>Select text to highlight it. Tap a highlight to remove it.</p>}
      {groups.map((g) => (
        <section key={g.id}>
          <div id={g.id} className="letter">{g.name}</div>
          {g.items.map((n, i) => n.sub
            ? <div key={i} className="subh">{n.sub}</div>
            : <div key={i} className="note"><div>{n.term}</div><div data-hl={`${s.slug}|${n.group || ""}|${n.term}`}>{n.def}</div></div>)}
        </section>
      ))}
      <Highlighter />
      {!!s.notes.length && (
        <nav className="rail" aria-label={ordered ? "Jump to article" : "Jump to letter"}>
          {rail.map((r) => r.id ? <a key={r.label} href={`#${r.id}`}>{r.label}</a> : <span key={r.label}>{r.label}</span>)}
        </nav>
      )}
    </>
  );
}
