import { notFound } from "next/navigation";
import Quiz from "../../../../components/Quiz";
import { getTopic, topics } from "../../../../data/content";
export function generateStaticParams() {
  return topics.flatMap((t) => t.subtopics.map((s) => ({ topic: t.slug, sub: s.slug })));
}

export default async function Page({ params }) {
  const { topic, sub } = await params;
  const t = getTopic(topic);
  const s = t && t.subtopics.find((x) => x.slug === sub);
  if (!s) notFound();
  return <Quiz backHref={`/quiz/${t.slug}`} title={s.title} type={s.quiz.type} items={s.quiz.items} />;
}
