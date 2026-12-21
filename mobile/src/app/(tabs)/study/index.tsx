import { Redirect } from "expo-router";

// Private build only: Japanese study time. The inline env check keeps the screen (and Komorebi) out of
// public builds, where this tab is hidden and the route just sends you home.
const Study: typeof import("@/screens/komorebi/study").KomorebiStudy | null =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  process.env.EXPO_PUBLIC_PRIVATE_COURSES === "1" ? require("@/screens/komorebi/study").KomorebiStudy : null;

export default function StudyScreen() {
  if (!Study) return <Redirect href="/" />;
  return <Study />;
}
