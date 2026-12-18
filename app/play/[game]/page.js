import { notFound } from "next/navigation";
import Compass from "../../../components/Compass";
import Sudoku from "../../../components/Sudoku";
const map = { compass: Compass, sudoku: Sudoku };
export function generateStaticParams() {
  return Object.keys(map).map((game) => ({ game }));
}
export default async function Play({ params }) {
  const { game } = await params;
  const Game = map[game];
  if (!Game) notFound();
  return <Game />;
}
