import { readFile } from "node:fs/promises";

export async function listTasks(path = "data/welcome.json") {
  const tasks = JSON.parse(await readFile(path, "utf8"));
  if (!Array.isArray(tasks)) {
    throw new TypeError("Welcome board data must be an array.");
  }
  return tasks;
}

export function remainingTasks(tasks) {
  return tasks.filter((task) => !task.done);
}
