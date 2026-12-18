import { constitutionNotes } from "./constitution";
import { constitutionQuiz } from "./constitution-quiz";

// Add your content here.
// notes: { term, def }   quiz.type: "flash" (q = front, a = back) or "type" (typed answer)
export const topics = [
  {
    slug: "verbal", title: "Verbal",
    subtopics: [
      { slug: "balarilang-filipino", title: "Balarilang Filipino", notes: [], quiz: { type: "flash", items: [] } },
      { slug: "talasalitaan", title: "Talasalitaan", notes: [], quiz: { type: "flash", items: [] } },
      { slug: "parts-of-speech", title: "Parts of Speech",
        notes: [
          { term: "Noun", def: "Names a person, place, thing, or idea." },
          { term: "Pronoun", def: "Takes the place of a noun." },
          { term: "Verb", def: "Shows action or a state of being." },
          { term: "Adjective", def: "Describes a noun or pronoun." },
          { term: "Adverb", def: "Describes a verb, an adjective, or another adverb." },
          { term: "Preposition", def: "Shows how a noun relates to another word." },
          { term: "Conjunction", def: "Joins words, phrases, or clauses." },
          { term: "Interjection", def: "Expresses sudden emotion." },
        ],
        quiz: { type: "flash", items: [
          { q: "Noun", a: "Names a person, place, thing, or idea." },
          { q: "Adverb", a: "Describes a verb, an adjective, or another adverb." },
          { q: "Conjunction", a: "Joins words, phrases, or clauses." },
        ] } },
      { slug: "rules-of-grammar", title: "Rules of Grammar", notes: [], quiz: { type: "flash", items: [] } },
      { slug: "reading-comprehension", title: "Reading Comprehension", notes: [], quiz: { type: "flash", items: [] } },
      { slug: "vocabulary", title: "Vocabulary", notes: [],
        quiz: { type: "flash", items: [
          { q: "Meticulous", a: "Very careful and precise." },
          { q: "Ubiquitous", a: "Present everywhere." },
          { q: "Candid", a: "Open and honest." },
        ] } },
      { slug: "organizing-ideas", title: "Organizing Ideas", notes: [], quiz: { type: "flash", items: [] } },
    ],
  },
  {
    slug: "analytical", title: "Analytical",
    subtopics: [
      { slug: "number-series", title: "Number series", notes: [],
        quiz: { type: "type", items: [{ q: "2, 4, 8, 16, ?", a: "32" }, { q: "3, 6, 11, 18, 27, ?", a: "38" }] } },
    ],
  },
  {
    slug: "numerical", title: "Numerical",
    subtopics: [
      { slug: "percentages", title: "Percentages", notes: [],
        quiz: { type: "type", items: [{ q: "What is 15% of 240?", a: "36" }, { q: "A 20% discount on 500 gives how much?", a: "400" }, { q: "Solve for x: 2x + 6 = 20", a: "7" }] } },
    ],
  },
  {
    slug: "general-information", title: "General information",
    subtopics: [
      { slug: "constitution", title: "The 1987 Philippine Constitution", notes: constitutionNotes,
        quiz: { type: "flash", items: constitutionQuiz } },
    ],
  },
];
export const getTopic = (slug) => topics.find((t) => t.slug === slug);
