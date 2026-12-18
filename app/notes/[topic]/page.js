import SubList from "../../../components/SubList";
import { topics } from "../../../data/content";
export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export default async function Page({ params }) {
  const { topic } = await params;
  return <SubList mode="notes" topic={topic} />;
}
