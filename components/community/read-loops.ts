import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { parseLoopFile } from "../instrument/loop-file"
import type { CommunityLoop } from "./loops"

const LOOPS_DIR = join(process.cwd(), "public", "loops")

// Every JSON in public/loops is a loop, so adding one takes its two files and no code. A bad file fails the build.
// The page is prerendered, so these reads only run while building and nothing needs tracing for the server.
function readLoops(dir = LOOPS_DIR): CommunityLoop[] {
  const loops = readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const loop = parseLoopFile(JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ dir, file), "utf8")), file)
      if (!existsSync(join(/*turbopackIgnore: true*/ dir, loop.audio)))
        throw new Error(`${file}: ${loop.audio} is missing`)
      return loop
    })
  return loops.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.title.localeCompare(b.title))
}

export { readLoops }
