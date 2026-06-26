import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAuthed } from "@/lib/admin-auth";

/**
 * Token endpoint for CLIENT-SIDE Blob uploads. The browser streams the file
 * straight to Vercel Blob (not through this function), so videos and large
 * images aren't limited by the ~4.5 MB serverless request-body cap. We only
 * mint a short-lived upload token here — and only for an authenticated admin.
 *
 * Without BLOB_READ_WRITE_TOKEN the admin can still add media by pasting a URL.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        error:
          "La subida necesita Vercel Blob (BLOB_READ_WRITE_TOKEN). Pega una URL en su lugar.",
      },
      { status: 501 },
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await req.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  try {
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        // Runs for the visitor-initiated token request (carries the cookie).
        if (!(await isAuthed())) throw new Error("No autorizado.");
        return {
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/avif",
            "video/mp4",
          ],
          addRandomSuffix: true,
          maximumSizeInBytes: 200 * 1024 * 1024, // 200 MB
        };
      },
      // Vercel calls this server-to-server after the upload; nothing to do —
      // the client already has the URL and saves it via the editor's POST.
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(json);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error de subida." },
      { status: 400 },
    );
  }
}
