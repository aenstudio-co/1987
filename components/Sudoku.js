"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { START, PER_DAY, PUZZLES } from "../data/sudoku";

const KEY = "cse-sudoku-v1";
const DAYS = Math.floor(PUZZLES.length / PER_DAY);
const [Y, M, D] = START.split("-").map(Number);
const dayIndex = () => {
  const n = new Date();
  return Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(Y, M - 1, D)) / 86400000);
};
const label = (d) => new Date(Y, M - 1, D + d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export default function Sudoku() {
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState(0);
  const [prog, setProg] = useState({}); // { [puzzleIndex]: { cells, solved } }
  const [sel, setSel] = useState(-1);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const n = dayIndex();
    setNow(n);
    setDay(Math.min(Math.max(n, 0), DAYS - 1));
    try { setProg(JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} }
  }, [prog, ready]);

  const head = <div className="top"><Link href="/games">&lsaquo; Sudoku</Link></div>;
  if (!ready) return head;
  if (now < 0) return (<>{head}<p className="q">Sudoku starts on {label(0)}.</p><p className="sub">{-now} day{now === -1 ? "" : "s"} to go. Three new puzzles every day.</p></>);

  const last = Math.min(now, DAYS - 1);
  const idx = day * PER_DAY + slot;
  const [pz, sol] = PUZZLES[idx];
  const cells = (prog[idx] && prog[idx].cells) || pz;
  const solved = !!(prog[idx] && prog[idx].solved);
  const solvedOf = (d) => [...Array(PER_DAY).keys()].filter((s) => prog[d * PER_DAY + s] && prog[d * PER_DAY + s].solved).length;
  const wrong = (i) => checked && pz[i] === "0" && cells[i] !== "0" && cells[i] !== sol[i];
  const wrongCount = [...Array(81).keys()].filter(wrong).length;

  const go = (d, s) => { setDay(d); setSlot(s); setSel(-1); setChecked(false); };
  function put(v) {
    if (sel < 0 || pz[sel] !== "0") return;
    const next = cells.slice(0, sel) + v + cells.slice(sel + 1);
    setProg((p) => ({ ...p, [idx]: { cells: next, solved: next === sol } }));
    setChecked(false);
  }
  function clear() {
    setProg((p) => { const q = { ...p }; delete q[idx]; return q; });
    setChecked(false);
  }
  function onKey(e) {
    if (e.key >= "1" && e.key <= "9") put(e.key);
    else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") put("0");
    else if (sel >= 0 && e.key.startsWith("Arrow")) {
      e.preventDefault();
      const dx = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key];
      const n = sel + dx;
      if (n < 0 || n > 80 || (dx === -1 && sel % 9 === 0) || (dx === 1 && sel % 9 === 8)) return;
      setSel(n);
      const el = document.getElementById("sd-" + n);
      if (el) el.focus();
    }
  }

  const selVal = sel >= 0 ? cells[sel] : "0";
  return (
    <>
      {head}
      <div className="dnav">
        <button className="btn" aria-label="Previous day" disabled={day === 0} onClick={() => go(day - 1, 0)}>&lsaquo;</button>
        <span>{day === now ? "Today · " : ""}{label(day)}</span>
        <button className="btn" aria-label="Next day" disabled={day >= last} onClick={() => go(day + 1, 0)}>&rsaquo;</button>
      </div>
      <div className="btns" style={{ marginTop: 0, marginBottom: 4 }}>
        {[...Array(PER_DAY).keys()].map((s) => (
          <button key={s} className={"btn" + (s === slot ? " sel" : "")} onClick={() => go(day, s)}>
            Puzzle {s + 1}{prog[day * PER_DAY + s] && prog[day * PER_DAY + s].solved ? " ✓" : ""}
          </button>
        ))}
      </div>
      <p className="muted" style={{ textAlign: "center", margin: "8px 0 0" }}>{solvedOf(day)} of {PER_DAY} solved</p>

      <div className="sd" onKeyDown={onKey} role="grid" aria-label="Sudoku grid">
        {[...Array(81).keys()].map((i) => {
          const r = Math.floor(i / 9), c = i % 9, v = cells[i];
          const cls = [
            c < 8 ? (c % 3 === 2 ? "r3" : "rr") : "",
            r < 8 ? (r % 3 === 2 ? "b3" : "bb") : "",
            pz[i] !== "0" ? "g" : "",
            selVal !== "0" && v === selVal ? "same" : "",
            i === sel ? "sel" : "",
            wrong(i) ? "bad" : "",
          ].join(" ");
          return (
            <button key={i} id={"sd-" + i} className={cls} onClick={() => setSel(i)} onFocus={() => setSel(i)}
              aria-label={`Row ${r + 1}, column ${c + 1}, ${v === "0" ? "empty" : v}`}>
              {v === "0" ? "" : v}
            </button>
          );
        })}
      </div>

      <div className="pad5">
        {"123456789".split("").map((n) => <button key={n} className="btn" onClick={() => put(n)}>{n}</button>)}
        <button className="btn" onClick={() => put("0")}>Erase</button>
      </div>

      <p className="msg">
        {solved ? "Solved." : checked ? (wrongCount ? `${wrongCount} cell${wrongCount > 1 ? "s are" : " is"} wrong (crossed out).` : "No mistakes so far.") : "Tap a square, then a number."}
      </p>
      <div className="btns">
        <button className="btn" onClick={clear}>Reset</button>
        <button className="btn strong" onClick={() => setChecked(true)}>Check</button>
      </div>
    </>
  );
}
