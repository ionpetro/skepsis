// Daily listening for the private Japanese course: beginner audio and video matched to the topics of Ion's
// classes with Risa. Picked by hand after each class (see memory "Japanese with Risa"); levels not all checked.
// Private build only: imported from src/screens/komorebi, never from a public file.

export type Listen = { title: string; url: string; fits: string; minutes: number };

/** Every day: a short beginner podcast episode. */
export const DAILY: Listen = { title: "Nihongo con Teppei (beginner podcast)", url: "https://podcasts.apple.com/us/podcast/id1471500012", fits: "One everyday topic, slow and clear. Play the newest episode.", minutes: 5 };

/** One of these a day, in turn. Newest class topics first. */
export const PICKS: Listen[] = [
  { title: "Asking what something is (absolute beginner)", url: "https://www.japanesepod101.com/lesson/learn-japanese-grammar-video-absolute-beginner-3-asking-what-something-is-in-japanese", fits: "Kore, sore, are and nan desu ka (class 6)", minutes: 10 },
  { title: "Asking where something is (absolute beginner)", url: "https://www.japanesepod101.com/lesson/learn-japanese-grammar-video-absolute-beginner-5-asking-where-something-is-in-japanese", fits: "Koko, soko, asoko and doko (class 6)", minutes: 10 },
  { title: "お正月の日本語 · New Year Japanese", url: "https://www.youtube.com/watch?v=_jHMHFCy5Ig", fits: "Holiday plans (class 5), New Year (class 7)", minutes: 10 },
  { title: "Easy Japanese: お正月", url: "https://www.youtube.com/watch?v=H7ZlUDYypWE", fits: "New Year customs", minutes: 10 },
  { title: "どうやって行く？ How do you get there?", url: "https://nijapanese.com/video/119", fits: "By car, by plane (class 5)", minutes: 10 },
  { title: "Food: Watch and React (absolute beginner)", url: "https://www.youtube.com/watch?v=A984CfVwMd4", fits: "Menus and food (class 3), client dinner (class 10)", minutes: 10 },
  { title: "Let's make TKG (egg on rice)", url: "https://www.youtube.com/watch?v=riDaz7OMn74", fits: "Food and cooking", minutes: 10 },
  { title: "Yuki: my self-introduction", url: "https://nijapanese.com/my-self-introduction", fits: "Introductions (class 1), meeting at work (class 6)", minutes: 10 },
  { title: "Morning routines (complete beginner)", url: "https://www.youtube.com/watch?v=FHY0DKyrBT4", fits: "-masu and -mashita verbs (classes 2–4)", minutes: 10 },
  { title: "Absolute Beginner Japanese: start here", url: "https://www.youtube.com/playlist?list=PLcQ1MpfAlMiPl2GIuvMuztmXyV8V7x55N", fits: "Any video from the playlist", minutes: 10 },
];

/** Today's pick: the same all day, the next one tomorrow. */
export function pickFor(day: string): Listen {
  const n = Math.floor(Date.parse(`${day}T12:00:00Z`) / 864e5);
  return PICKS[((n % PICKS.length) + PICKS.length) % PICKS.length];
}
