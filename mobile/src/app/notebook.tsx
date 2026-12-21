import { Redirect } from "expo-router";

// Private courses only: the Japanese notebook. The inline env check keeps the screen (and Komorebi)
// out of public builds, where this route just sends you home. The file name is generic on purpose,
// because route file names stay in the public bundle (see scripts/check-public-bundle.mjs).
const Screen: typeof import("@/screens/komorebi/notebook").KomorebiNotebook | null =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  process.env.EXPO_PUBLIC_PRIVATE_COURSES === "1" ? require("@/screens/komorebi/notebook").KomorebiNotebook : null;

export default function PrivateNotebookRoute() {
  if (!Screen) return <Redirect href="/" />;
  return <Screen />;
}
