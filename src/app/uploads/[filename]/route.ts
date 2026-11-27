import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

// Uploaded article images, PDF attachments and videos are written to
// `data/uploads` (see src/app/admin/actions.ts) because that directory sits
// on Railway's persistent volume, unlike `public/`, which is rebuilt from
// git on every deploy. This route serves those files back out at the same
// `/uploads/...` URL the rest of the site already expects.
//
// Videos need HTTP Range support: browsers (Safari/iOS in particular) refuse
// to play or seek a video whose server answers every request with the whole
// file, so partial requests get a 206 with just the requested bytes.
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

function readRange(filePath: string, start: number, end: number): Uint8Array<ArrayBuffer> {
  const length = end - start + 1;
  const buf = new Uint8Array(length);
  const fd = fs.openSync(filePath, "r");
  try {
    fs.readSync(fd, buf, 0, length, start);
  } finally {
    fs.closeSync(fd);
  }
  return buf;
}

export async function GET(
  req: NextRequest,
  ctx: RouteContext<"/uploads/[filename]">
) {
  const { filename } = await ctx.params;

  // A route param for a single `[filename]` segment can never contain a
  // "/", but guard against ".." and an empty value defensively anyway.
  if (!filename || filename.includes("..")) {
    return new NextResponse("غير موجود", { status: 404 });
  }

  const filePath = path.join(process.cwd(), "data", "uploads", filename);
  if (!fs.existsSync(filePath)) {
    return new NextResponse("غير موجود", { status: 404 });
  }

  const ext = path.extname(filename).toLowerCase();
  const size = fs.statSync(filePath).size;
  const baseHeaders = {
    "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
  };

  const range = req.headers.get("range");
  const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (match && (match[1] || match[2])) {
    let start: number;
    let end: number;
    if (match[1]) {
      start = Number(match[1]);
      end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    } else {
      // Suffix range: the last N bytes.
      start = Math.max(0, size - Number(match[2]));
      end = size - 1;
    }
    if (start >= size || start > end) {
      return new NextResponse(null, {
        status: 416,
        headers: { ...baseHeaders, "Content-Range": `bytes */${size}` },
      });
    }
    return new NextResponse(readRange(filePath, start, end), {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${start}-${end}/${size}`,
        "Content-Length": String(end - start + 1),
      },
    });
  }

  const body = fs.readFileSync(filePath);
  return new NextResponse(new Uint8Array(body), {
    headers: { ...baseHeaders, "Content-Length": String(size) },
  });
}
