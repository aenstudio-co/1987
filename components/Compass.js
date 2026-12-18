"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { items } from "../data/compass";

const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

export default function Compass() {
  const [order, setOrder] = useState(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const restart = () => { setOrder(shuffle(items.map((_, k) => k))); setI(0); setPick(null); setRes(null); setErr(""); setScore(0); setDone(false); };
  useEffect(() => { restart(); }, []); // shuffle after mount to avoid hydration mismatch
  if (!order) return null;

  const back = <div className="top"><Link href="/games">&lsaquo; Compass</Link>{!done && <span>{i + 1} / {items.length}</span>}</div>;
  if (done) return (
    <>
      {back}
      <p className="score">{score} / {items.length}</p>
      <button className="btn strong block" onClick={restart}>Try again</button>
      <Link href="/games" className="btn block" style={{ textAlign: "center", lineHeight: "42px" }}>Back to games</Link>
    </>
  );

  const it = items[order[i]];
  const check = () => {
    if (pick === null) return setErr("Pick an answer first.");
    const ok = pick === it.a;
    setRes(ok ? "right" : "wrong");
    if (ok) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 === items.length) return setDone(true);
    setI(i + 1); setPick(null); setRes(null); setErr("");
  };
  return (
    <>
      {back}
      <div className="bar"><div style={{ width: `${((i + 1) / items.length) * 100}%` }} /></div>
      <p className="q">{it.q}</p>
      <div className="opts">
        {it.o.map((o, k) => (
          <button key={k} disabled={res !== null} className={"btn" + (pick === k ? " sel" : "")} onClick={() => { setPick(k); setErr(""); }}>{o}</button>
        ))}
      </div>
      {err && <p className="err">{err}</p>}
      {res && <p className="err">{res === "right" ? "Correct." : `Answer: ${it.o[it.a]}`}</p>}
      <button className="btn strong block" onClick={res ? next : check}>{res ? (i + 1 === items.length ? "See score" : "Next") : "Check answer"}</button>
    </>
  );
}
