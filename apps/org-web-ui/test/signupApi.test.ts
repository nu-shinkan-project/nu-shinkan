import { describe, expect, it } from "vitest";
import { toSendResult, toVerifyResult } from "../src/signupApi";

/** 指定したステータス・本文・ヘッダの応答を作る */
const reply = (status: number, body?: unknown, headers?: HeadersInit) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers,
  });

describe("toSendResult", () => {
  it("maps the org-auth statuses to send results", async () => {
    expect(await toSendResult(reply(204))).toEqual({ ok: true });
    expect(await toSendResult(reply(400, { error: "invalid-email" }))).toEqual({
      ok: false,
      reason: "invalid-email",
    });
    expect(await toSendResult(reply(502, { error: "send-failed" }))).toEqual({
      ok: false,
      reason: "send-failed",
    });
  });

  it("reads the remaining seconds of a cooldown", async () => {
    expect(
      await toSendResult(
        reply(429, { retryAfterSeconds: 42 }, { "Retry-After": "10" }),
      ),
    ).toEqual({ ok: false, reason: "cooldown", retryAfterSeconds: 42 });
    expect(
      await toSendResult(reply(429, undefined, { "Retry-After": "10" })),
    ).toEqual({ ok: false, reason: "cooldown", retryAfterSeconds: 10 });
  });

  it("waits at least one second when the cooldown length is unknown", async () => {
    expect(await toSendResult(reply(429))).toEqual({
      ok: false,
      reason: "cooldown",
      retryAfterSeconds: 1,
    });
  });

  it("treats network errors and unexpected statuses as send failures", async () => {
    for (const response of [undefined, reply(500), reply(404), reply(200)])
      expect(await toSendResult(response)).toEqual({
        ok: false,
        reason: "send-failed",
      });
  });
});

describe("toVerifyResult", () => {
  it("maps the org-auth statuses to verify results", () => {
    expect(toVerifyResult(reply(204))).toEqual({ ok: true });
    expect(toVerifyResult(reply(400))).toEqual({
      ok: false,
      reason: "wrong-code",
    });
    expect(toVerifyResult(reply(410))).toEqual({
      ok: false,
      reason: "expired",
    });
  });

  it("treats network errors and unexpected statuses as verify failures", () => {
    for (const response of [undefined, reply(500), reply(404), reply(200)])
      expect(toVerifyResult(response)).toEqual({
        ok: false,
        reason: "verify-failed",
      });
  });
});
