import Link from "next/link";
import { notFound } from "next/navigation";
import { getTopic } from "../data/content";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export default function SubList({ mode, topic }) {
  const t = getTopic(topic);
  if (!t) notFound();
  return (
    <>
      <div className="top"><Link href={`/${mode}`}>&lsaquo; {mode === "notes" ? "Notes" : "Quiz"}</Link></div>
      <h1>{t.title}</h1>
      <div className="list">
        {t.subtopics.map((s, i) => (
          <Link key={s.slug} href={`/${mode}/${t.slug}/${s.slug}`} className="row">
            <span className="num">{ROMAN[i]}.</span>
            <span style={{ flex: 1 }}>{s.title}</span>
            <span className="muted">{mode === "notes" ? s.notes.filter((n) => n.term).length : s.quiz.items.length}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
