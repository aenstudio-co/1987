import Link from "next/link";
import { topics } from "../data/content";
export default function TopicList({ mode }) {
  return (
    <>
      <h1>CSE 2027 Review</h1>
      <div className="list">
        {topics.map((t) => (
          <Link key={t.slug} href={`/${mode}/${t.slug}`} className="row">
            <span><b>{t.title}</b><span className="muted">{t.subtopics.length} subtopics</span></span>
            <span className="muted">&rsaquo;</span>
          </Link>
        ))}
      </div>
    </>
  );
}
