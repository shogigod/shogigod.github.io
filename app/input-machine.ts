// Input box state machine: editing until submitted.
import { assign, setup } from "xstate";

export const inputMachine = setup({
  types: {
    context: {} as { draft: string },
    input: {} as { draft: string },
    events: {} as { type: "CHANGE"; value: string } | { type: "SUBMIT" },
  },
}).createMachine({
  id: "input",
  context: ({ input }) => ({ draft: input.draft }),
  initial: "editing",
  states: {
    editing: {
      on: {
        CHANGE: { actions: assign({ draft: ({ event }) => event.value }) },
        SUBMIT: "submitted",
      },
    },
    submitted: {},
  },
});
