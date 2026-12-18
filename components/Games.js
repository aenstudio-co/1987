"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const Head = ({ title, right }) => (
  <div className="top"><Link href="/games">&lsaquo; {title}</Link><span>{right}</span></div>
);
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

// Keeps timeouts in one place so they are always cleaned up.
function useTimers() {
  const t = useRef([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  return {
    later: (fn, ms) => { t.current.push(setTimeout(fn, ms)); },
    clear: () => { t.current.forEach(clearTimeout); t.current = []; },
  };
}

/* ---------- Simon ---------- */
export function Simon() {
  const { later, clear } = useTimers();
  const seq = useRef([]);
  const step = useRef(0);
  const ph = useRef("idle"); // idle | show | input | over
  const [phase, setPhaseState] = useState("idle");
  const [lit, setLit] = useState(-1);
  const [msg, setMsg] = useState("Press start.");
  const [round, setRound] = useState(0);
  const setPhase = (v) => { ph.current = v; setPhaseState(v); };

  function play() {
    setPhase("show"); setMsg("Watch the sequence."); step.current = 0;
    seq.current.forEach((p, i) => {
      later(() => setLit(p), i * 700 + 300);
      later(() => setLit(-1), i * 700 + 750);
    });
    later(() => { setPhase("input"); setMsg("Your turn."); }, seq.current.length * 700 + 300);
  }
  function start() { clear(); setLit(-1); seq.current = [rnd(4)]; setRound(1); play(); }
  function tap(p) {
    if (ph.current !== "input") return;
    setLit(p); later(() => setLit(-1), 180); // preview of the pad you touched
    if (p !== seq.current[step.current]) {
      setPhase("over"); setMsg(`Missed. You reached round ${seq.current.length}.`); return;
    }
    step.current += 1;
    if (step.current === seq.current.length) {
      seq.current = [...seq.current, rnd(4)];
      setRound(seq.current.length); setPhase("show"); setMsg("Good.");
      later(play, 900);
    }
  }
  return (
    <>
      <Head title="Simon" right={round ? `Round ${round}` : ""} />
      <div className="grid2">
        {[0, 1, 2, 3].map((p) => (
          <button key={p} aria-label={`Pad ${p + 1}`} className={"pad" + (phase === "input" ? " ready" : "") + (lit === p ? " lit" : "")} onClick={() => tap(p)} />
        ))}
      </div>
      <p className="msg">{msg}</p>
      {(phase === "idle" || phase === "over") && (
        <button className="btn strong block" onClick={start}>{phase === "over" ? "Play again" : "Start"}</button>
      )}
    </>
  );
}

/* ---------- Memory grid ---------- */
export function Memory() {
  const { later, clear } = useTimers();
  const [cards, setCards] = useState([]);
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const [moves, setMoves] = useState(0);
  const reset = () => { clear(); setCards(shuffle("ABCDEFGH".repeat(2).split(""))); setOpen([]); setDone([]); setMoves(0); };
  useEffect(() => { reset(); }, []); // eslint-disable-line

  function flip(i) {
    if (open.length >= 2 || open.includes(i) || done.includes(i)) return;
    const o = [...open, i];
    setOpen(o);
    if (o.length === 2) {
      setMoves((m) => m + 1);
      if (cards[o[0]] === cards[o[1]]) { setDone((d) => [...d, ...o]); setOpen([]); }
      else later(() => setOpen([]), 800);
    }
  }
  return (
    <>
      <Head title="Memory grid" right={`${moves} moves`} />
      <div className="grid4">
        {cards.map((v, i) => {
          const on = open.includes(i) || done.includes(i);
          return <button key={i} className={"tile" + (on ? " on" : "")} aria-label={on ? v : "Hidden tile"} onClick={() => flip(i)}>{on ? v : ""}</button>;
        })}
      </div>
      <p className="msg">{done.length === 16 ? `Done in ${moves} moves.` : "Find the matching pairs."}</p>
      <button className="btn block" onClick={reset}>New game</button>
    </>
  );
}

/* ---------- N-back ---------- */
const TRIALS = 20;
export function NBack() {
  const { later, clear } = useTimers();
  const [n, setN] = useState(2);
  const [phase, setPhase] = useState("idle"); // idle | run | done
  const [cell, setCell] = useState(-1);
  const [trial, setTrial] = useState(0);
  const [marked, setMarked] = useState(false);
  const [stats, setStats] = useState({ hit: 0, miss: 0, fa: 0 });
  const seq = useRef([]);
  const pressed = useRef(false);
  const tally = useRef({ hit: 0, miss: 0, fa: 0 });
  const running = useRef(false);

  function run(i, nn) {
    if (i === TRIALS) { running.current = false; setCell(-1); setStats({ ...tally.current }); setPhase("done"); return; }
    pressed.current = false; setMarked(false); setTrial(i + 1); setCell(seq.current[i]);
    later(() => setCell(-1), 1000);
    later(() => {
      const isMatch = i >= nn && seq.current[i] === seq.current[i - nn];
      if (isMatch && pressed.current) tally.current.hit++;
      else if (isMatch) tally.current.miss++;
      else if (pressed.current) tally.current.fa++;
      run(i + 1, nn);
    }, 1600);
  }
  function start() {
    clear();
    const s = [];
    for (let i = 0; i < TRIALS; i++) s.push(i >= n && Math.random() < 0.3 ? s[i - n] : rnd(9));
    seq.current = s; tally.current = { hit: 0, miss: 0, fa: 0 };
    running.current = true; setPhase("run"); run(0, n);
  }
  function press() { if (!running.current) return; pressed.current = true; setMarked(true); }

  return (
    <>
      <Head title="N-back" right={phase === "run" ? `${trial} / ${TRIALS}` : ""} />
      <div className="grid3">
        {Array.from({ length: 9 }, (_, i) => <div key={i} className={"tile" + (cell === i ? " lit" : "")} />)}
      </div>
      {phase === "idle" && (
        <>
          <p className="msg">Press Match when the square is the same as {n} step{n > 1 ? "s" : ""} ago.</p>
          <div className="btns">
            {[1, 2, 3].map((v) => <button key={v} className={"btn" + (n === v ? " sel" : "")} onClick={() => setN(v)}>{v}-back</button>)}
          </div>
          <button className="btn strong block" onClick={start}>Start</button>
        </>
      )}
      {phase === "run" && <button className="btn strong block" onClick={press}>{marked ? "Marked" : "Match"}</button>}
      {phase === "done" && (
        <>
          <p className="msg">Hits {stats.hit} · Missed {stats.miss} · False alarms {stats.fa}</p>
          <button className="btn strong block" onClick={() => setPhase("idle")}>Play again</button>
        </>
      )}
    </>
  );
}

/* ---------- Compass ---------- */
const gen = () => ({ s: Math.random() < 0.5 ? "N" : "S", d: [30, 45, 60][rnd(3)], w: Math.random() < 0.5 ? "E" : "W" });
export function Compass() {
  const [q, setQ] = useState(null);
  const [pick, setPick] = useState(null);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [score, setScore] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => { setQ(gen()); }, []);
  if (!q) return null;
  const answer = `${q.s} ${q.d}° ${q.w}`;
  const opts = ["N", "S"].flatMap((a) => ["E", "W"].map((b) => `${a} ${q.d}° ${b}`));
  const check = () => {
    if (!pick) return setErr("Pick an answer first.");
    const ok = pick === answer;
    setRes(ok ? "right" : "wrong"); setN((x) => x + 1); if (ok) setScore((x) => x + 1);
  };
  const next = () => { setQ(gen()); setPick(null); setRes(null); setErr(""); };
  return (
    <>
      <Head title="Compass" right={`${score} / ${n}`} />
      <p className="q">You face {q.s === "N" ? "north" : "south"}, then turn {q.d}° toward the {q.w === "E" ? "east" : "west"}. Which way are you facing?</p>
      <div className="opts">
        {opts.map((o) => (
          <button key={o} disabled={!!res} className={"btn" + (pick === o ? " sel" : "")} onClick={() => { setPick(o); setErr(""); }}>{o}</button>
        ))}
      </div>
      {err && <p className="err">{err}</p>}
      {res && <p className="err">{res === "right" ? "Correct." : `Answer: ${answer}`}</p>}
      <button className="btn strong block" onClick={res ? next : check}>{res ? "Next" : "Check answer"}</button>
    </>
  );
}
