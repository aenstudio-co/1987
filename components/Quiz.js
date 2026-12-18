"use client";
import { useEffect, useState } from "react";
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

  // remember which card you were on (per subtopic), so leaving and coming back resumes it
  const saveKey = `${backHref}|${title}`;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem("cse-quiz-v1")) || {};
      const p = all[saveKey];
      if (p) { setI(Math.min(p.i || 0, Math.max(items.length - 1, 0))); setScore(p.score || 0); setDone(!!p.done); }
    } catch (e) {}
    setReady(true);
  }, [saveKey]);
  useEffect(() => {
    if (!ready) return;
    try {
      const all = JSON.parse(localStorage.getItem("cse-quiz-v1")) || {};
      all[saveKey] = { i, score, done };
      localStorage.setItem("cse-quiz-v1", JSON.stringify(all));
    } catch (e) {}
  }, [i, score, done, ready, saveKey]);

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