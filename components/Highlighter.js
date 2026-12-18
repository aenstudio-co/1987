"use client";
import { useEffect, useRef, useState } from "react";

// Yellow highlights for the notes, saved in this browser (localStorage).
// Select text -> tap "Highlight". Tap a highlight -> tap "Remove highlight".
const KEY = "cse-highlights-v1";

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

// Rebuild a note's text with <mark> elements for its saved ranges.
function paint(el, ranges) {
  if (el._t === undefined) el._t = el.textContent;
  const t = el._t;
  el.textContent = "";
  let pos = 0;
  [...ranges].sort((a, b) => a[0] - b[0]).forEach(([s, e]) => {
    if (s > pos) el.appendChild(document.createTextNode(t.slice(pos, s)));
    const m = document.createElement("mark");
    m.className = "hl"; m.dataset.s = s; m.dataset.e = e; m.textContent = t.slice(s, e);
    el.appendChild(m); pos = e;
  });
  if (pos < t.length) el.appendChild(document.createTextNode(t.slice(pos)));
}

// Add [s, e] to ranges, merging anything it overlaps or touches.
function addRange(ranges, s, e) {
  let a = s, b = e; const out = [];
  ranges.forEach(([x, y]) => { if (y < a || x > b) out.push([x, y]); else { a = Math.min(a, x); b = Math.max(b, y); } });
  out.push([a, b]); return out;
}

export default function Highlighter() {
  const [mode, setMode] = useState(null); // null | "add" | "remove"
  const pending = useRef(null);           // { el, s, e } from the last text selection
  const active = useRef(null);            // { el, mark } for the tapped highlight
  const timer = useRef(null);

  useEffect(() => {
    // paint saved highlights
    const data = load();
    document.querySelectorAll("[data-hl]").forEach((el) => { const r = data[el.dataset.hl]; if (r && r.length) paint(el, r); });

    const readSelection = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
      const range = sel.getRangeAt(0);
      let node = range.commonAncestorContainer; if (node.nodeType === 3) node = node.parentElement;
      const el = node && node.closest && node.closest("[data-hl]");
      if (!el) return null;
      const offset = (container, off) => { const r = document.createRange(); r.selectNodeContents(el); r.setEnd(container, off); return r.toString().length; };
      let s = offset(range.startContainer, range.startOffset), e = offset(range.endContainer, range.endOffset);
      const text = (el._t !== undefined ? el._t : el.textContent).slice(s, e);
      s += text.length - text.trimStart().length; e -= text.length - text.trimEnd().length;
      return e > s ? { el, s, e } : null;
    };
    const clearActive = () => { if (active.current) { active.current.mark.classList.remove("active"); active.current = null; } };

    const onSelect = () => {
      clearTimeout(timer.current);
      const p = readSelection();
      if (p) { pending.current = p; clearActive(); setMode("add"); }
      else timer.current = setTimeout(() => { pending.current = null; if (!active.current) setMode(null); }, 600);
    };
    const onClick = (ev) => {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) return;
      const mark = ev.target.closest && ev.target.closest("mark.hl");
      if (mark && !ev.target.closest(".hlbar")) {
        clearActive(); mark.classList.add("active");
        active.current = { el: mark.parentElement, mark }; setMode("remove");
      } else if (!ev.target.closest(".hlbar")) { clearActive(); if (!pending.current) setMode(null); }
    };
    document.addEventListener("selectionchange", onSelect);
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("selectionchange", onSelect); document.removeEventListener("click", onClick); clearTimeout(timer.current); };
  }, []);

  function add() {
    const p = pending.current; if (!p) return;
    const data = load(); const id = p.el.dataset.hl;
    data[id] = addRange(data[id] || [], p.s, p.e); save(data); paint(p.el, data[id]);
    pending.current = null; setMode(null);
    const sel = window.getSelection(); if (sel) sel.removeAllRanges();
  }
  function remove() {
    const a = active.current; if (!a) return;
    const data = load(); const id = a.el.dataset.hl; const s = +a.mark.dataset.s, e = +a.mark.dataset.e;
    data[id] = (data[id] || []).filter(([x, y]) => !(x === s && y === e));
    if (!data[id].length) delete data[id];
    save(data); paint(a.el, data[id] || []);
    active.current = null; setMode(null);
  }

  if (!mode) return null;
  return (
    <div className="hlbar">
      {mode === "add"
        ? <button className="btn strong" onClick={add}><span className="swatch" />Highlight</button>
        : <button className="btn strong" onClick={remove}>Remove highlight</button>}
    </div>
  );
}
