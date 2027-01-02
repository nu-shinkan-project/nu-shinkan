import { Hono } from "hono";
import { webUiCors } from "./cors";
import { D1CodeStore } from "./d1CodeStore";
import { createMailer } from "./mailer";
import { sendVerificationCode, verifyVerificationCode } from "./verification";

const app = new Hono<{ Bindings: CloudflareBindings }>();

// 画面(org-web-ui)は別のオリジンから呼ぶため、そのオリジンだけを許可する
app.use("/signup/*", webUiCors());

app.get("/", (c) => {
  return c.text(`Hello Hono! this is ${c.env.SELF}`);
});

async function readBody(request: Request) {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

/** アカウント登録画面: 連絡用メールアドレスに認証コードを送る(再送も同じ) */
app.post("/signup/verification-code", async (c) => {
  const { email } = await readBody(c.req.raw);
  if (typeof email !== "string") return c.json({ error: "invalid-email" }, 400);

  const result = await sendVerificationCode(
    {
      store: new D1CodeStore(c.env.DB),
      mailer: createMailer(c.env.VERIFICATION_MAILER),
    },
    email,
    Date.now(),
  );
  if (result.ok) return c.body(null, 204);
  switch (result.reason) {
    case "invalid-email":
      return c.json({ error: result.reason }, 400);
    case "cooldown":
      c.header("Retry-After", String(result.retryAfterSeconds));
      return c.json(
        { error: result.reason, retryAfterSeconds: result.retryAfterSeconds },
        429,
      );
    case "send-failed":
      return c.json({ error: result.reason }, 502);
  }
});

/** アカウント登録画面: 入力された認証コードを確認する */
app.post("/signup/verification-code/verify", async (c) => {
  const { email, code } = await readBody(c.req.raw);
  if (typeof email !== "string" || typeof code !== "string")
    return c.json({ error: "invalid-request" }, 400);

  const result = await verifyVerificationCode(
    { store: new D1CodeStore(c.env.DB) },
    email,
    code,
    Date.now(),
  );
  // TODO: ログイン方法選択画面へ進むための、登録手続き用のトークンを返す
  if (result.ok) return c.body(null, 204);
  return result.reason === "wrong-code"
    ? c.json({ error: result.reason }, 400)
    : c.json({ error: result.reason }, 410);
});

export default app;
