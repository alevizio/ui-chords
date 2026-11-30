import { describe, expect, test } from "vitest"
import type { KeyEvent } from "@/lib/loop"
import type { TrackState } from "@/lib/looper"
import { formatLoopFile, loopName, parseLoopFile, toLoopFile } from "./loop-file"
import { DEFAULT_SETTINGS, type Settings } from "./settings"

// At 120 BPM a beat is half a second, so a bar is 2 seconds and 4 bars are 8.
const track = (info: Settings, events: KeyEvent[], bars = 4): TrackState<Settings> => ({
  muted: false,
  bars,
  duration: bars * 2,
  events,
  info,
})

const chords: Settings = { ...DEFAULT_SETTINGS, part: "chords", key: 5, tempo: 96 }
const drums: Settings = { ...chords, part: "drums", kit: "tight" }

const saved = toLoopFile({
  title: "  Café con leche ",
  by: "alevizio",
  about: "Lo-fi in F major",
  date: "2026-11-30",
  tempo: 120,
  adjust: 16,
  settings: DEFAULT_SETTINGS,
  tracks: [
    track(chords, [
      { degree: 3, start: 0.5, end: 1.375, dir: "right" },
      // Pressed a hair before the loop came round, for the downbeat.
      { degree: 0, start: 7.9, end: 8 },
      { degree: 0, start: 0, end: 0.5, continued: true },
      // Held across the loop's end.
      { degree: 4, start: 7, end: 8, dir: "down" },
      { degree: 4, start: 0, end: 0.25, continued: true, dir: "down" },
    ]),
    null,
    track(drums, [{ degree: 0, start: 1, end: 1.06, dir: "up" }], 2),
  ],
})

describe("saving a loop", () => {
  test("files are named after the GitHub user and the loop", () => {
    expect(loopName("Sobremesa", "alevizio")).toBe("alevizio-sobremesa")
    expect(loopName("Café con leche!", "Ale-V")).toBe("ale-v-cafe-con-leche")
    expect(loopName("🎹", "nays")).toBe("nays-loop")
    expect(saved.audio).toBe("alevizio-cafe-con-leche.mp3")
  })

  test("the first take's settings are stored in full and later takes store what changed", () => {
    expect(saved).toMatchObject({ title: "Café con leche", by: "alevizio", date: "2026-11-30", adjust: 16 })
    expect(saved.settings).toEqual({ ...chords, tempo: 120, bars: 4 })
    expect(saved.takes?.map(({ part, settings }) => ({ part, settings }))).toEqual([
      { part: "chords", settings: undefined },
      { part: "drums", settings: { part: "drums", kit: "tight", bars: 2 } },
    ])
  })

  test("notes are in beats, an early press lands on the downbeat, and drums drop the joystick", () => {
    expect(saved.takes?.[0].notes).toEqual([
      { beat: 0, len: 1, key: 1 },
      { beat: 1, len: 1.75, key: 4, dir: "right" },
      { beat: 14, len: 2, key: 5, dir: "down" },
    ])
    expect(saved.takes?.[1].notes).toEqual([{ beat: 2, len: 0.12, key: 1 }])
  })

  test("a saved loop reads back as it was", () => {
    const text = formatLoopFile(saved)
    expect(text).toContain('{ "beat": 1, "len": 1.75, "key": 4, "dir": "right" }')
    expect(parseLoopFile(JSON.parse(text), "alevizio-cafe-con-leche.json")).toEqual(saved)
  })
})

describe("checking a submitted loop", () => {
  const file = "alevizio-cafe-con-leche.json"
  const broken = (patch: object) => () => parseLoopFile({ ...saved, ...patch }, file)

  test("names what's wrong with a file", () => {
    expect(broken({ by: "not a user" })).toThrow(`${file}: by needs a GitHub username`)
    expect(broken({ audio: "other.mp3" })).toThrow("audio needs to be alevizio-cafe-con-leche.mp3")
    expect(broken({ adjust: 3 })).toThrow("adjust needs 4, 8, 16 or false")
    expect(broken({ settings: { ...saved.settings, scale: "jazz" } })).toThrow("settings aren't ones the app can play")
    expect(broken({ takes: [{ part: "chords", notes: [{ beat: 0, key: 8 }] }] })).toThrow("take 1 keys go from 1 to 7")
    expect(broken({ takes: [{ part: "chords", notes: [{ beat: 15, len: 2, key: 1 }] }] })).toThrow(
      "take 1 runs past the loop"
    )
    expect(broken({ takes: [{ part: "bass", notes: [] }] })).toThrow("take 1 needs a part")
    expect(() => parseLoopFile([], file)).toThrow("not a loop file")
  })
})
