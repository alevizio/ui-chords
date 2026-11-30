import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test } from "vitest"
import { HowToAdd } from "./how-to-add"
import { readLoops } from "./read-loops"
import { Tutorial } from "./tutorial"

const sobremesa = readLoops().find((loop) => loop.title === "Sobremesa")!

describe("how to add yours", () => {
  afterEach(cleanup)

  test("the steps stay off the page until the button opens them", async () => {
    const user = userEvent.setup()
    render(
      <HowToAdd>
        <Tutorial example={sobremesa} />
      </HowToAdd>
    )
    expect(screen.queryByRole("heading", { name: "Record the chords" })).toBeNull()

    await user.click(screen.getByRole("button", { name: "How to add yours" }))
    const dialog = screen.getByRole("dialog", { name: "How to add yours" })
    expect(dialog.querySelectorAll("li h3")).toHaveLength(6)
    expect(screen.getByRole("link", { name: "Open ui-chords" }).getAttribute("href")).toBe("/")

    await user.click(screen.getByRole("button", { name: "Close" }))
    expect(screen.queryByRole("dialog", { name: "How to add yours" })).toBeNull()
  })
})
