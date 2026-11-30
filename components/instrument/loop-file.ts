import { beatLength, BEATS_PER_BAR, LOOP_BARS, type KeyEvent } from "@/lib/loop"
import type { Division, TrackState } from "@/lib/looper"
import { DIRECTIONS, type Direction } from "@/lib/theory"
import { parseSettings } from "./saved-settings"
import { DEFAULT_SETTINGS, PARTS, type Part, type Settings } from "./settings"

// A saved loop: the MP3 plus this file, which says how it was played, so the community page can name its key and chords.
type LoopNote = { beat: number; len?: number; key: number; dir?: Direction }
type LoopTake = { part: Part; settings?: Partial<Settings>; notes: LoopNote[] }
type LoopFile = {
  title: string
  by: string
  about: string
  date?: string
  audio: string
  adjust: Division | false
  settings: Settings
  takes?: LoopTake[]
}

const UPLOAD_URL = "https://github.com/paisanos-io/ui-chords/upload/main/public/loops"
const GITHUB_USER = /^[a-z\d][a-z\d-]{0,38}$/i
const TITLE_MAX = 40
const ABOUT_MAX = 200
const PART_VALUES = PARTS.map((part) => part.value)

const round = (value: number) => Math.round(value * 1000) / 1000

// "Sobremesa" by "alevizio" saves as alevizio-sobremesa.mp3 and .json, so two people's loops never share a name.
function loopName(title: string, by: string) {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z\d]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, TITLE_MAX)
  return `${by.toLowerCase()}-${slug || "loop"}`
}

function toNotes(events: readonly KeyEvent[], tempo: number, bars: number, part: Part) {
  const beat = beatLength(tempo)
  const total = bars * BEATS_PER_BAR
  const duration = total * beat
  const lead = Math.min(0.25, beat / 2)
  const notes: LoopNote[] = []
  for (const event of events) {
    // The rest of a note held across the loop's end; the note itself is saved where it started.
    if (event.continued) continue
    let start = event.start
    let end = event.end
    // A press just before the loop comes round is meant for the downbeat, and sounds from 0.
    const tail =
      duration - start <= lead + 1e-6
        ? events.find((other) => other.continued && other.start === 0 && other.degree === event.degree)
        : undefined
    if (tail) [start, end] = [0, tail.end]
    const at = round(start / beat)
    if (at >= total) continue
    const note: LoopNote = {
      beat: at,
      len: Math.min(round((end - start) / beat), round(total - at)),
      key: event.degree + 1,
    }
    if (event.dir && part !== "drums") note.dir = event.dir
    notes.push(note)
  }
  return notes.sort((a, b) => a.beat - b.beat || a.key - b.key)
}

function changed(from: Settings, to: Settings) {
  const patch: Partial<Record<keyof Settings, unknown>> = {}
  for (const key of Object.keys(to) as (keyof Settings)[]) {
    if (to[key] !== from[key]) patch[key] = to[key]
  }
  return patch as Partial<Settings>
}

type SavedLoop = {
  title: string
  by: string
  about: string
  date: string
  tracks: readonly (TrackState<Settings> | null)[]
  tempo: number
  adjust: Division | false
  settings: Settings
}

// Each take keeps the settings it was recorded with; the file stores the first in full and what changed after.
function toLoopFile({ title, by, about, date, tracks, tempo, adjust, settings }: SavedLoop): LoopFile {
  ;[title, by, about] = [title.trim(), by.trim(), about.trim()]
  const recorded = tracks.filter((track): track is TrackState<Settings> => track !== null)
  const played = recorded.map((track) => ({
    ...(track.info ?? settings),
    tempo,
    bars: LOOP_BARS.find((bars) => bars === track.bars) ?? settings.bars,
  }))
  const base = played[0] ?? { ...settings, tempo }
  let current = base
  const takes = recorded.map((track, index): LoopTake => {
    const next = played[index]
    const patch = changed(current, next)
    current = next
    return {
      part: next.part,
      ...(Object.keys(patch).length > 0 && { settings: patch }),
      notes: toNotes(track.events, tempo, track.bars, next.part),
    }
  })
  return {
    title,
    by,
    about,
    date,
    audio: `${loopName(title, by)}.mp3`,
    adjust,
    settings: base,
    takes,
  }
}

// Two-space JSON with one note per line, the way the loops in public/loops are written.
function formatLoopFile(file: LoopFile) {
  const text = JSON.stringify(file, null, 2)
  return `${text.replace(/\{\n\s+("beat"[^{}]*?)\n\s+\}/g, (_, body: string) => `{ ${body.replace(/,\n\s+/g, ", ")} }`)}\n`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function validSettings(value: unknown): value is Settings {
  if (!isRecord(value)) return false
  const parsed = parseSettings(JSON.stringify(value), DEFAULT_SETTINGS)
  return !!parsed && (Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]).every((key) => parsed[key] === value[key])
}

// Loops arrive as pull requests from anyone, so the page checks every file before it shows one.
function parseLoopFile(value: unknown, file: string): LoopFile {
  const fail = (problem: string): never => {
    throw new Error(`${file}: ${problem}`)
  }
  if (!isRecord(value)) return fail("not a loop file")
  const { title, by, about, date, audio, adjust, settings, takes } = value
  if (typeof title !== "string" || !title.trim() || title.length > TITLE_MAX)
    fail(`title needs 1 to ${TITLE_MAX} characters`)
  if (typeof by !== "string" || !GITHUB_USER.test(by)) fail("by needs a GitHub username")
  if (typeof about !== "string" || about.length > ABOUT_MAX) fail(`about needs up to ${ABOUT_MAX} characters`)
  if (date !== undefined && (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)))
    fail("date needs YYYY-MM-DD")
  if (audio !== file.replace(/\.json$/, ".mp3")) fail(`audio needs to be ${file.replace(/\.json$/, ".mp3")}`)
  if (![4, 8, 16, false].includes(adjust as Division | false)) fail("adjust needs 4, 8, 16 or false")
  if (!validSettings(settings)) return fail("settings aren't ones the app can play")
  if (takes !== undefined && !Array.isArray(takes)) fail("takes needs a list")

  let current: Settings = settings
  for (const [index, take] of ((takes ?? []) as unknown[]).entries()) {
    const where = `take ${index + 1}`
    if (!isRecord(take)) return fail(`${where} isn't a take`)
    if (!PART_VALUES.includes(take.part as Part)) fail(`${where} needs a part`)
    if (take.settings !== undefined && !isRecord(take.settings)) fail(`${where} settings need to be an object`)
    const next = { ...current, ...(take.settings as Partial<Settings> | undefined) }
    if (!validSettings(next)) fail(`${where} settings aren't ones the app can play`)
    current = next
    if (!Array.isArray(take.notes)) return fail(`${where} needs notes`)
    for (const note of take.notes as unknown[]) {
      if (!isRecord(note)) return fail(`${where} has a note that isn't one`)
      const { beat, len = 0, key, dir } = note
      if (!Number.isInteger(key) || (key as number) < 1 || (key as number) > 7) fail(`${where} keys go from 1 to 7`)
      if (typeof beat !== "number" || typeof len !== "number" || beat < 0 || len < 0) fail(`${where} has a bad beat`)
      if ((beat as number) + (len as number) > current.bars * BEATS_PER_BAR + 1e-6) fail(`${where} runs past the loop`)
      if (dir !== undefined && !DIRECTIONS.includes(dir as Direction)) fail(`${where} has a bad direction`)
    }
  }
  return value as LoopFile
}

export {
  ABOUT_MAX,
  formatLoopFile,
  GITHUB_USER,
  loopName,
  parseLoopFile,
  TITLE_MAX,
  toLoopFile,
  UPLOAD_URL,
  type LoopFile,
  type LoopNote,
  type LoopTake,
}
