import { expect, test } from "bun:test";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { ensureThumbnail, thumbnailPath } from "./thumbnails";

async function withDataPath(run: () => Promise<void>) {
  const previous = process.env.DATA_PATH;
  const directory = await mkdtemp(path.join(tmpdir(), "clips-thumbs-"));
  process.env.DATA_PATH = directory;
  try {
    await run();
  } finally {
    if (previous === undefined) delete process.env.DATA_PATH;
    else process.env.DATA_PATH = previous;
    await rm(directory, { recursive: true, force: true });
  }
}

function fakeExtract() {
  let running = 0;
  const stats = { calls: 0, maxRunning: 0 };
  const extract = async (sourcePath: string, outputPath: string) => {
    stats.calls += 1;
    running += 1;
    stats.maxRunning = Math.max(stats.maxRunning, running);
    await Bun.sleep(20);
    await writeFile(outputPath, sourcePath);
    running -= 1;
  };
  return { extract, stats };
}

test("concurrent requests for one clip share a single extraction", async () => {
  await withDataPath(async () => {
    const { extract, stats } = fakeExtract();
    const id = crypto.randomUUID();
    const results = await Promise.all([
      ensureThumbnail(id, "source.mp4", extract),
      ensureThumbnail(id, "source.mp4", extract),
    ]);
    expect(stats.calls).toBe(1);
    expect(results).toEqual([thumbnailPath(id), thumbnailPath(id)]);
    expect(await readFile(thumbnailPath(id), "utf8")).toBe("source.mp4");

    await ensureThumbnail(id, "source.mp4", extract);
    expect(stats.calls).toBe(1);
  });
});

test("extractions for different clips run one at a time", async () => {
  await withDataPath(async () => {
    const { extract, stats } = fakeExtract();
    await Promise.all(
      Array.from({ length: 3 }, () => ensureThumbnail(crypto.randomUUID(), "source.mp4", extract)),
    );
    expect(stats.calls).toBe(3);
    expect(stats.maxRunning).toBe(1);
  });
});

test("a failed extraction leaves no partial file and can be retried", async () => {
  await withDataPath(async () => {
    const id = crypto.randomUUID();
    const failing = async (_source: string, output: string) => {
      await writeFile(output, "partial");
      throw new Error("ffmpeg failed");
    };
    await expect(ensureThumbnail(id, "source.mp4", failing)).rejects.toThrow("ffmpeg failed");
    expect(await readdir(path.dirname(thumbnailPath(id)))).toEqual([]);

    const { extract } = fakeExtract();
    expect(await ensureThumbnail(id, "source.mp4", extract)).toBe(thumbnailPath(id));
  });
});
