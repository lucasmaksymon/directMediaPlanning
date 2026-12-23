import { NextResponse } from "next/server";
import { storeErpAttachment } from "@/app/actions/erp-attachment";
import { ocrErpDocument } from "@/app/actions/erp-ocr";
import { ocrErpOrder } from "@/app/actions/erp-order-ocr";
import { ERP_UPLOAD_MAX_BYTES, ERP_UPLOAD_TOO_LARGE, type ErpUploadTarget } from "@/lib/erp-upload";

/**
 * Los archivos se suben por acá y no como Server Action: el firewall de Render (Cloudflare)
 * responde 403 a algunos PDF válidos cuando el pedido lleva el header Next-Action.
 * Cada handler valida la sesión de administración.
 */
const HANDLERS: Record<ErpUploadTarget, (data: FormData) => Promise<{ ok: boolean }>> = {
  attachment: storeErpAttachment,
  document: ocrErpDocument,
  order: ocrErpOrder,
};

export async function POST(req: Request, { params }: { params: Promise<{ target: string }> }) {
  const { target } = await params;
  if (!Object.hasOwn(HANDLERS, target)) {
    return NextResponse.json({ ok: false, error: "Destino inválido." }, { status: 404 });
  }
  if (Number(req.headers.get("content-length") ?? 0) > ERP_UPLOAD_MAX_BYTES) {
    return NextResponse.json({ ok: false, error: ERP_UPLOAD_TOO_LARGE }, { status: 413 });
  }
  let data: FormData;
  try {
    data = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "No se pudo leer el archivo enviado." }, { status: 400 });
  }
  return NextResponse.json(await HANDLERS[target as ErpUploadTarget](data));
}
