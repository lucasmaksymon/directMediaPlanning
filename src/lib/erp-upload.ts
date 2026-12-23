import type { StoreErpAttachmentResult } from "@/app/actions/erp-attachment";
import type { OcrDocumentResult } from "@/app/actions/erp-ocr";
import type { OrderOcrResult } from "@/app/actions/erp-order-ocr";

export const ERP_UPLOAD_MAX_BYTES = 16 * 1024 * 1024;
export const ERP_UPLOAD_TOO_LARGE = "El archivo supera los 16 MB.";

type ErpUploadResults = {
  attachment: StoreErpAttachmentResult;
  document: OcrDocumentResult;
  order: OrderOcrResult;
};

export type ErpUploadTarget = keyof ErpUploadResults;

/** Sube un archivo del backoffice. No lanza: cualquier falla vuelve como { ok: false, error }. */
export async function uploadErpFile<T extends ErpUploadTarget>(
  target: T,
  data: FormData,
): Promise<ErpUploadResults[T] | { ok: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(`/api/erp/upload/${target}`, { method: "POST", body: data });
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor. Probá de nuevo." };
  }
  try {
    return (await res.json()) as ErpUploadResults[T];
  } catch {
    return { ok: false, error: `El servidor rechazó el archivo (error ${res.status}).` };
  }
}
