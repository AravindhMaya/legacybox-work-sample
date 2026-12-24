// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardDemo } from "./CardDemo";
import { STATES } from "./examples";

afterEach(cleanup);
/* axe looks for a canvas, which the test browser does not have. */
HTMLCanvasElement.prototype.getContext = vi.fn();

function Page() {
  const [message, setMessage] = useState("");
  return (
    <main>
      <h1>Suggestion card</h1>
      <CardDemo announce={setMessage} />
      <p role="status">{message}</p>
    </main>
  );
}
const card = (index = 0) => screen.getAllByRole("article")[index];
const said = () => screen.getByRole("status").textContent;
const show = (label: string) => userEvent.click(screen.getByRole("radio", { name: label }));
const press = async (name: RegExp) => {
  screen.getAllByRole("button", { name })[0].focus();
  await userEvent.keyboard("{Enter}");
};

describe("the five states", () => {
  it.each(STATES.map((s) => s.label))("%s has no accessibility errors", async (label) => {
    const { container } = render(<Page />);
    await show(label);
    /* Contrast needs a real browser, so it is checked there instead. */
    const { violations } = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => v.id)).toEqual([]);
  });

  it("says in words who picked it and how sure AI is", async () => {
    render(<Page />);
    expect(card().textContent).toContain("Picked by the AI");
    await show("Low confidence");
    expect(card(0).textContent).toContain("Picked by the AI · Might be wrong");
    expect(card(0).textContent).toContain("A dog crosses the room");
  });

  it("shows a time, not AI's name, on Dad's tape", async () => {
    render(<Page />);
    await show("Low confidence");
    expect(card(1).textContent).toContain("A moment at 2:40");
    expect(card(1).textContent).not.toMatch(/guests|hug/i);
  });

  it("never shows a guess about what Dad's tape is, or a score", async () => {
    render(<Page />);
    for (const { label } of STATES) {
      await show(label);
      for (const el of screen.getAllByRole("article")) {
        const names = [el, ...el.querySelectorAll("[aria-label]")].map((n) => n.getAttribute("aria-label"));
        expect([el.textContent, ...names].join(" ")).not.toMatch(/birthday|0\.\d/i);
      }
    }
  });
});

describe("with the keyboard only", () => {
  it("keeps, hides, shows again and undoes, saying each one aloud", async () => {
    render(<Page />);
    await press(/^Keep/);
    expect(card().textContent).toContain("Picked by the AI, kept by Kate");
    expect(said()).toBe("Kept by Kate.");
    expect(document.activeElement).toBe(card());
    await press(/^Hide/);
    expect(card().textContent).toContain("Hidden for everyone by Kate");
    await press(/^Show again/);
    expect(card().textContent).toContain("Picked by the AI, kept by Kate");
    await press(/^Undo/);
    expect(card().textContent).not.toContain("Kate");
    expect(said()).toBe("Undone. Back to AI's suggestion.");
  });

  it("renames, keeps AI's title on record, and Undo brings it back", async () => {
    render(<Page />);
    await press(/^Rename/);
    await userEvent.clear(screen.getByLabelText("New name"));
    expect(screen.getByRole("button", { name: "Save" })).toHaveProperty("disabled", true);
    await userEvent.keyboard("Our castle{Enter}");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Our castle");
    expect(card().textContent).toContain("AI called it “Building the sandcastle”");
    await press(/^Undo/);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Building the sandcastle");
  });

  it("shows the person by name or by picture, and always says the name", async () => {
    render(<Page />);
    await show("Changed by family");
    expect(card().textContent).toContain("Named by Kate");
    await userEvent.click(screen.getByRole("button", { name: "Picture" }));
    expect(screen.getByRole("img", { name: "Kate" })).toBeTruthy();
    expect(card().getAttribute("aria-label")).toBe("The big sandcastle. Named by Kate");
  });

  it("credits no one when the name is saved unchanged", async () => {
    render(<Page />);
    await press(/^Rename/);
    await userEvent.keyboard("{Enter}");
    expect(card().textContent).toContain("Picked by the AI");
    expect(card().textContent).not.toContain("Kate");
    expect(document.activeElement).toBe(card());
  });

  it("leaves everything as it was on Escape", async () => {
    render(<Page />);
    await press(/^Rename/);
    await userEvent.keyboard("something else{Escape}");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Building the sandcastle");
    expect(document.activeElement).toBe(card());
  });

  it("moves between states with the arrow keys", async () => {
    render(<Page />);
    screen.getByRole("radio", { name: "Suggested by AI" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Low confidence" }));
    expect(said()).toBe("Showing: Low confidence.");
  });
});
