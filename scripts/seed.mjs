import { mkdir, writeFile } from "node:fs/promises";

await mkdir("data", { recursive: true });
await writeFile(
  "data/welcome.json",
  JSON.stringify(
    [
      { id: 1, title: "Meet your team", done: false },
      { id: 2, title: "Run the project tests", done: false },
    ],
    null,
    2,
  ) + "\n",
);
console.log("Welcome board data is ready.");
