import { NextRequest, NextResponse } from "next/server";
import { getVideoByIdOrPrefix } from "@/lib/database";
import fs from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { resolveStoredPath } from "@/lib/paths";
import { ensureThumbnail } from "@/lib/thumbnails";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  try {
    const video = getVideoByIdOrPrefix(id);

    if (!video) {
      return new NextResponse(null, { status: 404 });
    }

    const sourcePath = resolveStoredPath(
      video.activePath || video.processedPath || video.originalPath,
    );
    if (!sourcePath) return new NextResponse(null, { status: 404 });

    let thumbPath: string;
    try {
      thumbPath = await ensureThumbnail(video.id, sourcePath);
    } catch (err) {
      console.error("Failed to generate thumbnail via ffmpeg", err);
      return new NextResponse(null, { status: 404 });
    }

    try {
      const { size } = await stat(thumbPath);
      const fileStream = fs.createReadStream(thumbPath);
      const webStream = Readable.toWeb(fileStream);

      return new NextResponse(webStream as any, {
        headers: {
          "Content-Type": "image/webp",
          "Content-Length": size.toString(),
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch (err) {
      console.error("Failed to read thumbnail", err);
      return new NextResponse("Internal Server Error", { status: 500 });
    }
  } catch (error) {
    console.error("Thumbnail API Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
