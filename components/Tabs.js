import { Suspense } from "react";
import Link from "next/link";
import TabBar from "./TabBar";

// TabBar reads the URL on the client, so it streams in inside Suspense.
// The fallback shows the same links without the active highlight.
export default function Tabs() {
  return (
    <Suspense
      fallback={
        <nav className="tabs" aria-label="Main">
          <Link href="/notes">Notes</Link>
          <Link href="/quiz">Quiz</Link>
        </nav>
      }
    >
      <TabBar />
    </Suspense>
  );
}
