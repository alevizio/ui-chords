import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { LoopCard } from "./loop-card"
import { readLoops } from "./read-loops"
import { Tutorial } from "./tutorial"

const agent = createAgent()
const loops = readLoops()
const sobremesa = loops.find((loop) => loop.title === "Sobremesa")!
const juntada = loops.find((loop) => loop.title === "Juntada")!
const playButton = (title: string) => screen.getByRole("button", { name: `Play ${title}` })
const isPlaying = (title: string) => playButton(title).getAttribute("aria-pressed") === "true"

describe("loop card", () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("play"))
      return Promise.resolve()
    })
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event("pause"))
    })
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  test("shows the loop on its screen and links its files and author", () => {
    render(<LoopCard loop={sobremesa} />)
    expect(screen.getByRole("heading", { name: "Sobremesa" })).toBeTruthy()
    expect(document.body.textContent).toContain("F MAJOR")
    expect(document.body.textContent).toContain("84 BPM")
    expect(document.body.textContent).toContain("B♭maj7 · Am7 · Gm9 · Csus4 · C7")
    expect(screen.getByRole("link", { name: "MP3" }).getAttribute("href")).toBe("/loops/sobremesa.mp3")
    expect(screen.getByRole("link", { name: "JSON" }).getAttribute("href")).toBe("/loops/sobremesa.json")
    expect(screen.getByRole("link", { name: "alevizio" }).getAttribute("href")).toBe("https://github.com/alevizio")
  })

  test("play starts the loop, counts its bars, and one loop plays at a time", async () => {
    const { container } = render(
      <>
        <LoopCard loop={sobremesa} />
        <LoopCard loop={juntada} />
      </>
    )
    const result = await agent.act({ steps: [{ ref: "Play Sobremesa", action: "toggle" }] })
    expect(result.ok, result.error?.message).toBe(true)
    expect(isPlaying("Sobremesa")).toBe(true)

    const audio = container.querySelector("audio")!
    const bar = (4 * 60) / sobremesa.settings.tempo
    act(() => {
      audio.currentTime = bar * 5.5
      fireEvent.timeUpdate(audio)
    })
    expect(document.body.textContent).toContain("BAR 2/4")

    await act(() => agent.act({ steps: [{ ref: "Play Juntada", action: "toggle" }] }))
    expect(isPlaying("Juntada")).toBe(true)
    expect(isPlaying("Sobremesa")).toBe(false)
    expect(document.body.textContent).toContain("4 BARS")

    fireEvent.click(playButton("Juntada"))
    expect(isPlaying("Juntada")).toBe(false)
  })
})

describe("tutorial", () => {
  test("walks through a loop with the example's chords on the keys", () => {
    render(<Tutorial example={sobremesa} />)
    expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "Pick a key and a tempo",
      "Record the chords",
      "Add drums",
      "Add a melody",
      "Snap it to the beat",
      "Share it",
    ])
    expect(document.body.textContent).toContain("Sobremesa is in F major at 84 BPM.")
    const chords = screen.getByRole("list", { name: "Sobremesa chords" })
    const items = [...chords.querySelectorAll(":scope > li")].map((item) => item.textContent)
    expect(items).toEqual(["4→B♭maj7", "3→Am7", "2↓→Gm9", "5↓Csus4", "5↑→C7"])
    expect(screen.getByRole("img", { name: "Tonality" })).toBeTruthy()
  })
})
