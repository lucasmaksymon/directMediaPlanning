import { afterEach, describe, expect, it, vi } from "vitest";
import { uploadErpFile } from "@/lib/erp-upload";

afterEach(() => vi.unstubAllGlobals());

describe("uploadErpFile", () => {
  it("sube por la ruta API, sin Next-Action", async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => Response.json({ ok: true, url: "/x" }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await uploadErpFile("attachment", new FormData())).toEqual({ ok: true, url: "/x" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/erp/upload/attachment");
    expect(init?.headers).toBeUndefined();
  });

  it("devuelve un error legible si responde HTML (firewall)", async () => {
    vi.stubGlobal("fetch", async () => new Response("<html>Blocked</html>", { status: 403 }));
    expect(await uploadErpFile("document", new FormData())).toEqual({
      ok: false,
      error: "El servidor rechazó el archivo (error 403).",
    });
  });
});
