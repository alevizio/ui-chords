import { act, cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { UPLOAD_URL } from "./loop-file"
import { ShareDialog, type ShareDetails } from "./share-loop"

const field = (name: string) => screen.getByRole("textbox", { name }) as HTMLInputElement

function renderDialog(
  progress: number | null = null,
  save = vi.fn<(details: ShareDetails) => Promise<boolean>>(async () => true)
) {
  render(<ShareDialog open onOpenChange={() => {}} progress={progress} onSave={save} />)
  return save
}

describe("share to community", () => {
  afterEach(cleanup)

  test("asks for the loop's name, a GitHub username and a line about it", () => {
    renderDialog()
    expect(screen.getByRole("dialog", { name: "Share to community" })).toBeTruthy()
    expect(field("Name").required).toBe(true)
    expect(field("GitHub username").required).toBe(true)
    expect(new RegExp(`^(?:${field("GitHub username").pattern})$`, "v").test("alevizio")).toBe(true)
    expect(new RegExp(`^(?:${field("GitHub username").pattern})$`, "v").test("not a user")).toBe(false)
    expect(field("About it").required).toBe(false)
  })

  test("saves the files, then points at GitHub", async () => {
    const user = userEvent.setup()
    const save = renderDialog()
    await user.type(field("Name"), "Sobremesa")
    await user.type(field("GitHub username"), "alevizio")
    await user.type(field("About it"), "Lo-fi in F major")
    const github = screen.getByRole("link", { name: "Open GitHub" })
    expect(github.getAttribute("href")).toBe(UPLOAD_URL)
    expect(github.dataset.variant).toBeUndefined()

    await user.click(screen.getByRole("button", { name: "Save files" }))
    expect(save).toHaveBeenCalledWith({ title: "Sobremesa", by: "alevizio", about: "Lo-fi in F major" })
    expect(screen.getByRole("button", { name: "Saved" })).toBeTruthy()
    expect(github.dataset.variant).toBe("solid")

    await user.type(field("Name"), "!")
    expect(screen.getByRole("button", { name: "Save files" })).toBeTruthy()
  })

  test("shows how far the MP3 has got while it saves", async () => {
    renderDialog(0.4)
    const button = screen.getByRole("button", { name: "Saving 40%" }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  test("stays ready to save again when saving fails", async () => {
    const user = userEvent.setup()
    renderDialog(
      null,
      vi.fn(async () => false)
    )
    await user.type(field("Name"), "Sobremesa")
    await user.type(field("GitHub username"), "alevizio")
    await act(() => user.click(screen.getByRole("button", { name: "Save files" })))
    expect(screen.getByRole("button", { name: "Save files" })).toBeTruthy()
  })
})
