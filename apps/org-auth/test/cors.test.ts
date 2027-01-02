import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { allowedOrigin, webUiCors } from "../src/cors";

describe("allowedOrigin", () => {
  const base = "https://org-web-ui-staging.nushinkan2.workers.dev/";

  it("allows only the origin of the configured web UI", () => {
    expect(
      allowedOrigin("https://org-web-ui-staging.nushinkan2.workers.dev", base),
    ).toBe("https://org-web-ui-staging.nushinkan2.workers.dev");
  });

  it("rejects other origins", () => {
    for (const origin of [
      "https://org-web-ui-release.nushinkan2.workers.dev",
      "http://org-web-ui-staging.nushinkan2.workers.dev",
      "https://org-web-ui-staging.nushinkan2.workers.dev:8443",
      "https://evil.example.com",
      "null",
      "",
    ])
      expect(allowedOrigin(origin, base), origin).toBeNull();
  });

  it("distinguishes local ports", () => {
    const local = "http://localhost:5175/";
    expect(allowedOrigin("http://localhost:5175", local)).toBe(
      "http://localhost:5175",
    );
    expect(allowedOrigin("http://localhost:5173", local)).toBeNull();
  });

  it("allows nothing when the setting is not a URL", () => {
    expect(allowedOrigin("http://localhost:5175", "")).toBeNull();
    expect(allowedOrigin("http://localhost:5175", "localhost:5175")).toBeNull();
  });
});

describe("webUiCors", () => {
  /** CORS ミドルウェアだけを付けた、確認用のアプリ */
  const app = new Hono<{ Bindings: CloudflareBindings }>();
  app.use("/signup/*", webUiCors());
  app.post("/signup/verification-code", (c) => c.body(null, 204));
  const env = { ORG_WEB_UI: "http://localhost:5175/" } as CloudflareBindings;

  /** 指定したオリジンから、POST の事前確認(preflight)を送る */
  const preflight = (origin: string) =>
    app.request(
      "/signup/verification-code",
      {
        method: "OPTIONS",
        headers: {
          Origin: origin,
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "content-type",
        },
      },
      env,
    );

  it("answers the preflight from the web UI", async () => {
    const response = await preflight("http://localhost:5175");
    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:5175",
    );
    expect(response.headers.get("Access-Control-Allow-Methods")).toContain(
      "POST",
    );
    expect(
      response.headers.get("Access-Control-Allow-Headers")?.toLowerCase(),
    ).toContain("content-type");
  });

  it("does not allow other origins", async () => {
    const response = await preflight("https://evil.example.com");
    expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("exposes Retry-After on the actual response", async () => {
    const response = await app.request(
      "/signup/verification-code",
      { method: "POST", headers: { Origin: "http://localhost:5175" } },
      env,
    );
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:5175",
    );
    expect(response.headers.get("Access-Control-Expose-Headers")).toContain(
      "Retry-After",
    );
  });
});
