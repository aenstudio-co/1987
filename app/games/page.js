import Link from "next/link";
const games = [
  { slug: "compass", title: "Compass", d: "42 direction questions" },
  { slug: "sudoku", title: "Sudoku", d: "3 new puzzles every day" },
];
export default function Games() {
  return (
    <>
      <h1>Games</h1>
      <div className="list">
        {games.map((g) => (
          <Link key={g.slug} href={`/play/${g.slug}`} className="row">
            <span><b>{g.title}</b><span className="muted">{g.d}</span></span>
            <span className="muted">&rsaquo;</span>
          </Link>
        ))}
      </div>
    </>
  );
}
