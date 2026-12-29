// Input box state machine: editing accepts changes, submitting
// ends editing.

import { describe, expect, it } from "vitest";
import { createActor } from "xstate";
import { inputMachine } from "../app/input-machine";

describe("input machine", () => {
  it("starts editing with the given draft", () => {
    const actor = createActor(inputMachine, { input: { draft: "P-76 P-34" } }).start();
    expect(actor.getSnapshot().value).toBe("editing");
    expect(actor.getSnapshot().context.draft).toBe("P-76 P-34");
  });

  it("CHANGE replaces the draft while editing", () => {
    const actor = createActor(inputMachine, { input: { draft: "" } }).start();
    actor.send({ type: "CHANGE", value: "7g7f" });
    expect(actor.getSnapshot().context.draft).toBe("7g7f");
    actor.send({ type: "CHANGE", value: "7g7f 3c3d" });
    expect(actor.getSnapshot().context.draft).toBe("7g7f 3c3d");
  });

  it("SUBMIT ends editing and later changes are ignored", () => {
    const actor = createActor(inputMachine, { input: { draft: "P-76" } }).start();
    actor.send({ type: "SUBMIT" });
    expect(actor.getSnapshot().value).toBe("submitted");
    actor.send({ type: "CHANGE", value: "P-34" });
    expect(actor.getSnapshot().context.draft).toBe("P-76");
  });
});
