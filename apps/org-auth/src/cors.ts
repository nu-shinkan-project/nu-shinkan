import { cors } from "hono/cors";

/**
 * リクエストの Origin が、設定された画面(org-web-ui)のベースURLと同じオリジンなら、
 * その Origin を返す。違う場合や設定が不正な場合は null を返し、許可しない。
 */
export function allowedOrigin(origin: string, webUiBaseUrl: string) {
  try {
    return origin === new URL(webUiBaseUrl).origin ? origin : null;
  } catch {
    return null;
  }
}

/** 画面(org-web-ui)のオリジンからの呼び出しだけを許可する CORS ミドルウェアを作る */
export function webUiCors() {
  return cors({
    origin: (origin, c) =>
      allowedOrigin(origin, (c.env as CloudflareBindings).ORG_WEB_UI),
    allowMethods: ["POST"],
    allowHeaders: ["Content-Type"],
    // 再送までの待ち時間を、画面から Retry-After ヘッダでも読めるようにする
    exposeHeaders: ["Retry-After"],
    maxAge: 600,
  });
}
