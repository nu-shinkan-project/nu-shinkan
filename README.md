# nu-shinkan

このリポジトリは，nu-shinkanプロジェクトのコードベースとして機能することを意図したモノレポであり，ビルド/モノレポ上のコマンド操作補助ツールとして，turborepoを利用しています．

## 開発を始める前に

本ワークスペースは，`devcontainer`で開いてください．

`docs/`には独立した[docsリポジトリ](https://github.com/nu-shinkan-project/docs)を配置します．
devcontainer作成時に，`docs/`がなければ自動でcloneします．既存のcheckoutは，ブランチや作業内容を保持します．
手動で初期化する場合は，`docs/`がない状態でリポジトリルートから次を実行してください．

```sh
git clone https://github.com/nu-shinkan-project/docs.git docs
```

文書の更新・commit・pushは`docs/`内で行います．メインリポジトリはdocsの参照コミットを管理しません．
`docs/`はメインの`.gitignore`で追跡対象から除外し，`.ignore`でripgrepの検索対象に戻しています．

## 開発環境

このリポジトリでは，以下のツールを採用しています．

- パッケージマネージャ: **pnpm**
- ビルドツール: **turborepo**

また，近年パッケージマネージャを介してクレデンシャルが剽窃されるインシデントが多発しているため，基本的には**devcontainer**を利用して隔離環境下で開発をすすめます．

## 各種規則について

文書運用規則，Git運用規則（ブランチ戦略など），レビュー規約などは，[docsリポジトリ](https://github.com/nu-shinkan-project/docs)の[`policy/`](https://github.com/nu-shinkan-project/docs/tree/main/policy)に保管されています．

## 人間向けドキュメント

リポジトリの運用方法について，正しさや厳密さより，わかりやすさを優先して説明したドキュメントは，[docsリポジトリ](https://github.com/nu-shinkan-project/docs)の[`explanation/repo`](https://github.com/nu-shinkan-project/docs/tree/main/explanation/repo)に保管されています．
