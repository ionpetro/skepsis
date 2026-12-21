import { useApp } from "@/lib/store";
import { Words } from "@/screens/words";

// Private builds only: with Japanese picked as the course, the Words tab is the Japanese notebook
// (vocabulary, expressions and grammar learned so far). The inline env check keeps it, and Komorebi,
// out of public builds, where this tab always shows the Greek words.
const Notebook: typeof import("@/screens/komorebi/notebook").KomorebiNotebook | null =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  process.env.EXPO_PUBLIC_PRIVATE_COURSES === "1" ? require("@/screens/komorebi/notebook").KomorebiNotebook : null;

export default function WordsScreen() {
  const s = useApp();
  if (Notebook && s.course === "komorebi") return <Notebook />;
  return <Words />;
}
