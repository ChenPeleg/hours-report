import { describe, it } from "node:test";
import assert from "node:assert";
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { saveToCsvOrXlsxFile } from "../../src/export/saveToCsvOrXlsxFile.js";
import { main as buildXlsx } from "../../src/xlsx/core/xlsx-main.js";

const newFolder = () => mkdtempSync(path.join(tmpdir(), "hours-report-test-"));

describe("saving the report", () => {
  it("writes a csv file for csv and all, creating nested folders", async () => {
    for (const outputFormat of ["csv", "all"]) {
      const outputFolder = path.join(newFolder(), "a", "b");
      const res = await saveToCsvOrXlsxFile(
        "a,b",
        // @ts-ignore
        { outputFormat, outputFolder },
        null
      );
      assert.ok(existsSync(res.filePath));
    }
  });
  it("xlsx keeps the files already in the output folder", async () => {
    const outDir = newFolder();
    writeFileSync(path.join(outDir, "mine.txt"), "keep");
    await buildXlsx(
      { name: "book", sheets: [] },
      { tempDir: newFolder(), outDir }
    );
    assert.deepEqual(readdirSync(outDir).sort(), ["book.xlsx", "mine.txt"]);
  });
});
