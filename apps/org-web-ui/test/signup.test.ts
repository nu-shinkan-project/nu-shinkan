import { describe, expect, it } from "vitest";
import {
  COOLDOWN_MS,
  canSend,
  canVerify,
  cooldownSeconds,
  initialSignupState,
  isValidEmail,
  signupReducer,
  type SignupAction,
} from "../src/signup";

const run = (...actions: SignupAction[]) =>
  actions.reduce(signupReducer, initialSignupState);

describe("isValidEmail", () => {
  it("accepts addresses with a local part and a dotted domain", () => {
    expect(isValidEmail("user@example.com")).toBe(true);
    expect(isValidEmail(" user.name+tag@mail.example.ac.jp ")).toBe(true);
  });
  it("rejects malformed addresses", () => {
    for (const value of [
      "",
      "user",
      "user@",
      "@example.com",
      "user@example",
      "user@example.",
      "user@@example.com",
      "us er@example.com",
      "user@.example.com",
    ])
      expect(isValidEmail(value), value).toBe(false);
  });
});

describe("send cooldown", () => {
  const at = 1_000_000;

  it("allows sending before any code was sent", () => {
    expect(canSend(initialSignupState, at)).toBe(true);
    expect(cooldownSeconds(initialSignupState, at)).toBe(0);
  });

  it("disables sending while a request is pending", () => {
    expect(canSend(run({ type: "send-start" }), at)).toBe(false);
  });

  it("disables sending for 60 seconds after a successful send", () => {
    const state = run({ type: "send-start" }, { type: "send-success", at });
    expect(cooldownSeconds(state, at)).toBe(60);
    expect(canSend(state, at + COOLDOWN_MS - 1)).toBe(false);
    expect(cooldownSeconds(state, at + COOLDOWN_MS - 1)).toBe(1);
    expect(canSend(state, at + COOLDOWN_MS)).toBe(true);
  });

  it("disables sending for another 60 seconds after a resend", () => {
    const resentAt = at + COOLDOWN_MS + 5_000;
    const state = run(
      { type: "send-success", at },
      { type: "send-start" },
      { type: "send-success", at: resentAt },
    );
    expect(canSend(state, at + COOLDOWN_MS)).toBe(false);
    expect(canSend(state, resentAt + COOLDOWN_MS - 1)).toBe(false);
    expect(canSend(state, resentAt + COOLDOWN_MS)).toBe(true);
  });

  it("does not start a cooldown when sending fails", () => {
    const state = run(
      { type: "send-start" },
      { type: "send-failure", reason: "send-failed" },
    );
    expect(canSend(state, at)).toBe(true);
  });

  it("keeps the previous cooldown when a resend fails", () => {
    const state = run(
      { type: "send-success", at },
      { type: "send-start" },
      { type: "send-failure", reason: "send-failed" },
    );
    expect(canSend(state, at + COOLDOWN_MS)).toBe(true);
  });
});

describe("error placement", () => {
  it("shows a first-send failure under the email field", () => {
    const state = run(
      { type: "send-start" },
      { type: "send-failure", reason: "invalid-email" },
    );
    expect(state.emailError).toBe("invalid-email");
    expect(state.resendError).toBeUndefined();
  });

  it("shows a resend failure under the resend button", () => {
    const state = run(
      { type: "send-success", at: 0 },
      { type: "send-start" },
      { type: "send-failure", reason: "send-failed" },
    );
    expect(state.resendError).toBe("send-failed");
    expect(state.emailError).toBeUndefined();
  });

  it("clears send errors when sending again", () => {
    const state = run({ type: "format-error" }, { type: "send-start" });
    expect(state.emailError).toBeUndefined();
    const resend = run(
      { type: "send-success", at: 0 },
      { type: "send-failure", reason: "send-failed" },
      { type: "send-start" },
    );
    expect(resend.resendError).toBeUndefined();
  });

  it("shows wrong and expired codes under the verify button", () => {
    for (const reason of ["wrong-code", "expired"] as const) {
      const state = run(
        { type: "send-success", at: 0 },
        { type: "verify-start" },
        { type: "verify-failure", reason },
      );
      expect(state.verifyError).toBe(reason);
      expect(state.verified).toBe(false);
    }
  });

  it("clears the verify error on a later success", () => {
    const state = run(
      { type: "send-success", at: 0 },
      { type: "verify-failure", reason: "wrong-code" },
      { type: "verify-start" },
      { type: "verify-success" },
    );
    expect(state.verifyError).toBeUndefined();
    expect(state.verified).toBe(true);
  });
});

describe("canVerify", () => {
  it("requires a sent code and a non-empty input", () => {
    expect(canVerify(initialSignupState, "123456")).toBe(false);
    const sent = run({ type: "send-success", at: 0 });
    expect(canVerify(sent, "  ")).toBe(false);
    expect(canVerify(sent, "123456")).toBe(true);
    const verifying = signupReducer(sent, { type: "verify-start" });
    expect(canVerify(verifying, "123456")).toBe(false);
  });

  it("does not verify again after a success", () => {
    const state = run(
      { type: "send-success", at: 0 },
      { type: "verify-start" },
      { type: "verify-success" },
    );
    expect(canVerify(state, "123456")).toBe(false);
  });
});

describe("verify result display", () => {
  it("never shows success and failure at the same time", () => {
    const state = run(
      { type: "send-success", at: 0 },
      { type: "verify-success" },
      { type: "verify-failure", reason: "expired" },
    );
    expect(state.verifyError).toBe("expired");
    expect(state.verified).toBe(false);
  });
});

describe("cooldown reported by the server", () => {
  const at = 1_000_000;

  it("disables sending for the seconds the server asked", () => {
    const state = run(
      { type: "send-start" },
      { type: "send-cooldown", at, retryAfterSeconds: 42 },
    );
    expect(state.pending).toBeUndefined();
    expect(cooldownSeconds(state, at)).toBe(42);
    expect(canSend(state, at + 42_000 - 1)).toBe(false);
    expect(canSend(state, at + 42_000)).toBe(true);
  });

  it("lets the user verify the code that was already sent", () => {
    const state = run({ type: "send-cooldown", at, retryAfterSeconds: 30 });
    expect(canVerify(state, "123456")).toBe(true);
  });

  it("shows a first-send cooldown under the email field", () => {
    const state = run({ type: "send-cooldown", at, retryAfterSeconds: 30 });
    expect(state.emailError).toBe("cooldown");
    expect(state.resendError).toBeUndefined();
  });

  it("shows a resend cooldown under the resend button", () => {
    const state = run(
      { type: "send-success", at: 0 },
      { type: "send-cooldown", at, retryAfterSeconds: 30 },
    );
    expect(state.resendError).toBe("cooldown");
    expect(state.emailError).toBeUndefined();
  });
});
