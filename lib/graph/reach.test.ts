import assert from "node:assert/strict";
import { test } from "node:test";
import { reach } from "./reach.ts";

// Tiny graphs written by hand, so each expected answer can be checked by eye.

test("a cycle back to the start never lists the start, in either direction", () => {
  // a -> b -> a, the circular import real repos are full of.
  const edges = [
    { from: "a.ts", to: "b.ts" },
    { from: "b.ts", to: "a.ts" },
  ];
  assert.deepEqual(reach(edges, "a.ts", "dependents"), [{ path: "b.ts", depth: 1 }]);
  assert.deepEqual(reach(edges, "a.ts", "dependencies"), [{ path: "b.ts", depth: 1 }]);
});
