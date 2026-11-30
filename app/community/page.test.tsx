import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import Community from "./page"

describe("community page", () => {
  test("shows the loops, a way back to the instrument and a way to add yours", () => {
    render(<Community />)
    expect(screen.getByRole("link", { name: "ui-chords" }).getAttribute("href")).toBe("/")
    expect(screen.getByRole("button", { name: "How to add yours" })).toBeTruthy()
    expect(screen.getAllByRole("article")).toHaveLength(2)
    expect(screen.queryByRole("heading", { name: "Record the chords" })).toBeNull()
  })
})
