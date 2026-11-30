import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "vitest"
import { formatLoopFile } from "../instrument/loop-file"
import { keyName, loopFiles, progression } from "./loops"
import { readLoops } from "./read-loops"

const loops = readLoops()
const byTitle = (title: string) => loops.find((loop) => loop.title === title)!

describe("community loops", () => {
  test("every loop in public/loops is read, newest first", () => {
    expect(loops.map((loop) => loop.title)).toEqual(["Juntada", "Sobremesa"])
  })

  test.each(loops.map((loop) => [loop.title, loop] as const))(
    "%s is written the way the app saves loops",
    (_, loop) => {
      const { json } = loopFiles(loop)
      expect(formatLoopFile(loop)).toBe(readFileSync(join("public", json), "utf8"))
    }
  )

  test("the cards name each key and the chords of the first chord take", () => {
    expect(keyName(byTitle("Sobremesa").settings)).toBe("F major")
    expect(keyName(byTitle("Juntada").settings)).toBe("A minor")
    expect(progression(byTitle("Sobremesa")).map((chord) => chord.symbol)).toEqual([
      "B♭maj7",
      "Am7",
      "Gm9",
      "Csus4",
      "C7",
    ])
    expect(progression(byTitle("Juntada")).map((chord) => chord.symbol)).toEqual(["Am9", "Fmaj7", "C", "G"])
    expect(progression({ ...byTitle("Sobremesa"), takes: undefined })).toEqual([])
  })

  test("a loop whose MP3 is missing stops the build", () => {
    const dir = mkdtempSync(join(tmpdir(), "loops-"))
    writeFileSync(join(dir, "sobremesa.json"), readFileSync("public/loops/sobremesa.json"))
    expect(() => readLoops(dir)).toThrow("sobremesa.json: sobremesa.mp3 is missing")
  })
})
