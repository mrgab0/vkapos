import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: "Falta configurar BLOB_READ_WRITE_TOKEN en las variables de entorno de Vercel." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const folder = (formData.get("folder") as string) || "uploads";

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo válido." },
        { status: 400 }
      );
    }

    const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const pathname = `${cleanFolder}/${Date.now()}-${safeName}`;

    const blobResponse = await fetch(
      `https://blob.vercel-storage.com/${encodeURIComponent(pathname)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "x-api-version": "7",
          "content-type": file.type || "application/octet-stream",
        },
        body: await file.arrayBuffer(),
      }
    );

    if (!blobResponse.ok) {
      const errText = await blobResponse.text();
      console.error("Error de Vercel Blob:", blobResponse.status, errText);
      return NextResponse.json(
        { error: `Error al subir a Vercel Blob: ${blobResponse.status}` },
        { status: blobResponse.status }
      );
    }

    const data = await blobResponse.json();
    return NextResponse.json({ url: data.url, pathname: data.pathname });
  } catch (error) {
    console.error("Error en /api/upload:", error);
    return NextResponse.json(
      { error: "Error interno al procesar la subida de archivo." },
      { status: 500 }
    );
  }
}
