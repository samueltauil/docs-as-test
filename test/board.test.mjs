import assert from "node:assert/strict";
import { test } from "node:test";
import { listTasks, remainingTasks } from "../src/board.mjs";

test("the setup creates a usable welcome board", async () => {
  const tasks = await listTasks();
  assert.deepEqual(tasks, [
    { id: 1, title: "Meet your team", done: false },
    { id: 2, title: "Run the project tests", done: false },
  ]);
});

test("remainingTasks excludes completed tasks", () => {
  const tasks = [
    { id: 1, done: true },
    { id: 2, done: false },
  ];
  assert.deepEqual(remainingTasks(tasks), [{ id: 2, done: false }]);
});
