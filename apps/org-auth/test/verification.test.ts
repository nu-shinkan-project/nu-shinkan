import { describe, expect, it } from "vitest";
import {
  CODE_TTL_MS,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_MS,
  normalizeCode,
  sendVerificationCode,
  verifyVerificationCode,
  type CodeStore,
  type StoredCode,
} from "../src/verification";

/** D1CodeStore と同じ規則で動く、メモリ上の保存先 */
function memoryStore(): CodeStore {
  const rows = new Map<string, StoredCode & { attempts: number }>();
  return {
    get: (email) => Promise.resolve(rows.get(email) ?? null),
    save: (email, code) => {
      rows.set(email, { ...code, attempts: 0 });
      return Promise.resolve();
    },
    consumeAttempt: (email, now, maxAttempts) => {
      const row = rows.get(email);
      if (!row || now >= row.expiresAt || row.attempts >= maxAttempts)
        return Promise.resolve(null);
      row.attempts += 1;
      return Promise.resolve(row.codeHash);
    },
    delete: (email) => {
      rows.delete(email);
      return Promise.resolve();
    },
  };
}

/** 送った認証コードを覚えておくメール送信。fail を true にすると送信に失敗する */
function recordingMailer() {
  const sent: string[] = [];
  return {
    sent,
    fail: false,
    sendVerificationCode(_email: string, code: string) {
      if (this.fail) return Promise.reject(new Error("mail server is down"));
      sent.push(code);
      return Promise.resolve();
    },
  };
}

const EMAIL = "user@example.com";
const T0 = 1_000_000;

function setup() {
  const deps = { store: memoryStore(), mailer: recordingMailer() };
  const lastCode = () => deps.mailer.sent.at(-1)!;
  const otherCode = () => (lastCode() === "000000" ? "111111" : "000000");
  return { deps, lastCode, otherCode };
}

describe("normalizeCode", () => {
  it("accepts six half-width or full-width digits", () => {
    expect(normalizeCode("012345")).toBe("012345");
    expect(normalizeCode(" ０１２３４５ ")).toBe("012345");
  });

  it("rejects codes of another length or with other characters", () => {
    for (const code of ["", "12345", "1234567", "12345a", "12 345"])
      expect(normalizeCode(code)).toBeNull();
  });
});

describe("sendVerificationCode", () => {
  it("rejects a malformed email address without sending", async () => {
    const { deps } = setup();
    expect(await sendVerificationCode(deps, "user@example", T0)).toEqual({
      ok: false,
      reason: "invalid-email",
    });
    expect(deps.mailer.sent).toEqual([]);
  });

  it("sends a six-digit code", async () => {
    const { deps, lastCode } = setup();
    expect(await sendVerificationCode(deps, EMAIL, T0)).toEqual({ ok: true });
    expect(lastCode()).toMatch(/^\d{6}$/);
  });

  it("refuses to resend within 60 seconds, then allows it", async () => {
    const { deps } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    expect(
      await sendVerificationCode(deps, EMAIL, T0 + RESEND_COOLDOWN_MS - 1500),
    ).toEqual({ ok: false, reason: "cooldown", retryAfterSeconds: 2 });
    expect(
      await sendVerificationCode(deps, EMAIL, T0 + RESEND_COOLDOWN_MS),
    ).toEqual({ ok: true });
    expect(deps.mailer.sent).toHaveLength(2);
  });

  it("treats addresses differing only in case and spaces as the same", async () => {
    const { deps } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    expect(
      await sendVerificationCode(deps, " User@Example.COM ", T0 + 1000),
    ).toMatchObject({ reason: "cooldown" });
  });

  it("reports a failure and keeps the previous code when sending fails", async () => {
    const { deps, lastCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    const first = lastCode();
    deps.mailer.fail = true;
    const resendAt = T0 + RESEND_COOLDOWN_MS;
    expect(await sendVerificationCode(deps, EMAIL, resendAt)).toEqual({
      ok: false,
      reason: "send-failed",
    });
    expect(
      await verifyVerificationCode(deps, EMAIL, first, resendAt + 1),
    ).toEqual({ ok: true });
  });

  it("does not start a cooldown when sending fails", async () => {
    const { deps } = setup();
    deps.mailer.fail = true;
    await sendVerificationCode(deps, EMAIL, T0);
    deps.mailer.fail = false;
    expect(await sendVerificationCode(deps, EMAIL, T0 + 1000)).toEqual({
      ok: true,
    });
  });

  it("fails when no mailer is configured", async () => {
    const { deps } = setup();
    expect(
      await sendVerificationCode({ ...deps, mailer: undefined }, EMAIL, T0),
    ).toEqual({ ok: false, reason: "send-failed" });
  });
});

describe("verifyVerificationCode", () => {
  it("accepts the sent code once", async () => {
    const { deps, lastCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    const code = lastCode();
    expect(await verifyVerificationCode(deps, EMAIL, code, T0 + 1)).toEqual({
      ok: true,
    });
    expect(await verifyVerificationCode(deps, EMAIL, code, T0 + 2)).toEqual({
      ok: false,
      reason: "expired",
    });
  });

  it("accepts the code entered in full-width digits", async () => {
    const { deps, lastCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    const fullWidth = lastCode().replace(/\d/g, (d) =>
      String.fromCharCode(d.charCodeAt(0) + 0xfee0),
    );
    expect(
      await verifyVerificationCode(deps, EMAIL, fullWidth, T0 + 1),
    ).toEqual({ ok: true });
  });

  it("reports an expired code when none was sent", async () => {
    const { deps } = setup();
    expect(await verifyVerificationCode(deps, EMAIL, "123456", T0)).toEqual({
      ok: false,
      reason: "expired",
    });
  });

  it("reports a wrong code, and an expired one after the time limit", async () => {
    const { deps, lastCode, otherCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    expect(
      await verifyVerificationCode(deps, EMAIL, otherCode(), T0 + 1),
    ).toEqual({ ok: false, reason: "wrong-code" });
    expect(
      await verifyVerificationCode(deps, EMAIL, lastCode(), T0 + CODE_TTL_MS),
    ).toEqual({ ok: false, reason: "expired" });
  });

  it("expires the code after too many wrong attempts", async () => {
    const { deps, lastCode, otherCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    for (let i = 0; i < MAX_ATTEMPTS; i++)
      expect(
        await verifyVerificationCode(deps, EMAIL, otherCode(), T0 + 1),
      ).toEqual({ ok: false, reason: "wrong-code" });
    expect(
      await verifyVerificationCode(deps, EMAIL, lastCode(), T0 + 1),
    ).toEqual({ ok: false, reason: "expired" });
  });

  it("does not count malformed input as an attempt", async () => {
    const { deps, lastCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    for (let i = 0; i < MAX_ATTEMPTS; i++)
      expect(await verifyVerificationCode(deps, EMAIL, "12", T0 + 1)).toEqual({
        ok: false,
        reason: "wrong-code",
      });
    expect(
      await verifyVerificationCode(deps, EMAIL, lastCode(), T0 + 1),
    ).toEqual({ ok: true });
  });

  it("invalidates the previous code and resets attempts on resend", async () => {
    const { deps, lastCode, otherCode } = setup();
    await sendVerificationCode(deps, EMAIL, T0);
    const first = lastCode();
    for (let i = 0; i < MAX_ATTEMPTS - 1; i++)
      await verifyVerificationCode(deps, EMAIL, otherCode(), T0 + 1);

    const resendAt = T0 + RESEND_COOLDOWN_MS;
    await sendVerificationCode(deps, EMAIL, resendAt);
    const second = lastCode();
    if (first !== second)
      expect(
        await verifyVerificationCode(deps, EMAIL, first, resendAt + 1),
      ).toEqual({ ok: false, reason: "wrong-code" });
    expect(
      await verifyVerificationCode(deps, EMAIL, second, resendAt + 2),
    ).toEqual({ ok: true });
  });
});
