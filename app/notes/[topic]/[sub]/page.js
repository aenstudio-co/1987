import NotesView from "../../../../components/NotesView";
import { topics } from "../../../../data/content";
export function generateStaticParams() {
  return topics.flatMap((t) => t.subtopics.map((s) => ({ topic: t.slug, sub: s.slug })));
}

export default async function Page({ params }) {
  const { topic, sub } = await params;
  return <NotesView topic={topic} sub={sub} />;
}
