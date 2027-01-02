/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 組織ユーザ認証サービス(org-auth)のベースURL。末尾は "/" で終わる */
  readonly VITE_ORG_AUTH: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
