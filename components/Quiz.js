"use client";
import { useState } from "react";
import Link from "next/link";
const norm = (s) => s.trim().toLowerCase().replace(/[,\s]/g, "");

export default function Quiz({ backHref, title, type, items }) {
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [val, setVal] = useState("");
  const [res, setRes] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const back = <div className="top"><Link href={backHref}>&lsaquo; {title}</Link>{items.length > 0 && !done && <span>{i + 1} / {items.length}</span>}</div>;
  if (!items.length) return <>{back}<p className="sub">No questions yet.</p></>;

  const reset = () => { setI(0); setFlip(false); setVal(""); setRes(null); setScore(0); setDone(false); setErr(""); };
  const next = () => {
    if (i + 1 === items.length) return setDone(true);
    setI(i + 1); setFlip(false); setVal(""); setRes(null); setErr("");
  };
  const mark = (ok) => { if (ok) setScore((s) => s + 1); next(); };
  const check = () => {
    if (!val.trim()) return setErr("Enter an answer first.");
    const ok = norm(val) === norm(items[i].a);
    if (ok) setScore((s) => s + 1);
    setRes(ok ? "right" : "wrong");
  };

  if (done) return (
    <>
      {back}
      <p className="score">{score} / {items.length}</p>
      <button className="btn strong block" onClick={reset}>Try again</button>
      <Link href={backHref} className="btn block" style={{ textAlign: "center", lineHeight: "42px" }}>Back</Link>
    </>
  );

  const it = items[i];
  return (
    <>
      {back}
      <div className="bar"><div style={{ width: `${((i + 1) / items.length) * 100}%` }} /></div>
      {type === "flash" ? (
        <>
          <button className="card" onClick={() => setFlip(!flip)}>
            <span style={{ fontSize: (flip ? it.a : it.q).length > 110 ? 17 : (flip ? it.a : it.q).length > 45 ? 21 : 28 }}>{flip ? it.a : it.q}</span>
            <span className="muted">{flip ? "Tap to see the term" : "Tap to see the meaning"}</span>
          </button>
          <div className="btns">
            <button className="btn" onClick={() => mark(false)}>Still learning</button>
            <button className="btn strong" onClick={() => mark(true)}>Got it</button>
          </div>
        </>
      ) : (
        <>
          <p className="q">{it.q}</p>
          <label htmlFor="ans">Your answer</label>
          <input id="ans" value={val} disabled={!!res} onChange={(e) => { setVal(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && (res ? next() : check())} inputMode="decimal" autoComplete="off" />
          {err && <p className="err">{err}</p>}
          {res && <p className="err">{res === "right" ? "Correct." : `Answer: ${it.a}`}</p>}
          <button className="btn strong block" onClick={res ? next : check}>{res ? (i + 1 === items.length ? "See score" : "Next question") : "Check answer"}</button>
        </>
      )}
    </>
  );
}
