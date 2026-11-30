import { chordAt, keyLabel, SCALES } from "@/lib/theory"
import type { LoopFile } from "../instrument/loop-file"
import type { Settings } from "../instrument/settings"

type CommunityLoop = LoopFile

function keyName({ key, scale }: Pick<Settings, "key" | "scale">) {
  return `${keyLabel(key)} ${SCALES[scale].label.toLowerCase()}`
}

function loopFiles(loop: CommunityLoop) {
  const mp3 = `/loops/${loop.audio}`
  return { mp3, json: mp3.replace(/\.mp3$/, ".json") }
}

// The chords of the first chord take, in the order they play, each named once in a row.
function progression(loop: CommunityLoop) {
  let settings = loop.settings
  for (const take of loop.takes ?? []) {
    settings = { ...settings, ...take.settings }
    if (take.part !== "chords") continue
    const { key, scale, modifierSet } = settings
    const chords = [...take.notes]
      .sort((a, b) => a.beat - b.beat)
      .map((note) => ({
        key: note.key,
        dir: note.dir ?? "center",
        symbol: chordAt(key, scale, note.key - 1, note.dir, modifierSet).symbol,
      }))
    return chords.filter((chord, index) => chord.symbol !== chords[index - 1]?.symbol)
  }
  return []
}

export { keyName, loopFiles, progression, type CommunityLoop }
