import { randomUUID } from "node:crypto";
import { mkdir, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { extractThumbnail } from "./ffmpeg";
import { getDataPath } from "./paths";

type Extract = (sourcePath: string, outputPath: string) => Promise<void>;

const inFlight = new Map<string, Promise<string>>();
// One ffmpeg at a time so a batch upload doesn't pile thumbnail jobs onto a running transcode.
let queue: Promise<unknown> = Promise.resolve();

export function thumbnailPath(id: string) {
  return path.join(getDataPath(), ".thumbnails", `${id}.webp`);
}

async function exists(file: string) {
  return stat(file).then(() => true, () => false);
}

export function ensureThumbnail(id: string, sourcePath: string, extract: Extract = extractThumbnail): Promise<string> {
  const pending = inFlight.get(id);
  if (pending) return pending;

  const target = thumbnailPath(id);
  const job = (async () => {
    if (await exists(target)) return target;
    const run = queue.then(async () => {
      if (await exists(target)) return target;
      await mkdir(path.dirname(target), { recursive: true });
      // Write beside the target and rename so readers never see a half-written file.
      const temp = path.join(path.dirname(target), `${id}.${randomUUID()}.tmp.webp`);
      try {
        await extract(sourcePath, temp);
        await rename(temp, target);
      } catch (error) {
        await unlink(temp).catch(() => {});
        throw error;
      }
      return target;
    });
    queue = run.catch(() => {});
    return run;
  })().finally(() => inFlight.delete(id));

  inFlight.set(id, job);
  return job;
}
