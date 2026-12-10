#!/usr/bin/env bash
set -euo pipefail

sudo apt update
sudo apt install ripgrep -y

# ---------------------------
# git configuration
# ---------------------------

# このリポジトリでは remote のタグを正とする。
# すでに同じ refspec があれば追加しないことで、postCreate の再実行時も重複登録を防ぐ。
if ! git config --get-all remote.origin.fetch | grep -Fxq '+refs/tags/*:refs/tags/*'; then
	# "+" 付き refspec により、同名タグが食い違っていても fetch で local を remote 側へ合わせる。
	git config --add remote.origin.fetch '+refs/tags/*:refs/tags/*'
fi

# remote で削除されたタグを local からも削除する設定を有効化する。
git config fetch.pruneTags true
# remote で削除されたブランチを local からも削除する設定を有効化する。
git config fetch.prune true

# ---------------------------
# Docs Repository Setup
# ---------------------------

# Preserve existing docs checkouts, including their branch and local changes.
if [[ ! -e docs ]]; then
	git clone https://github.com/nu-shinkan-project/docs.git docs
elif [[ ! -e docs/.git ]]; then
	echo "docs/ exists but is not a Git checkout. Set up the docs repository at docs/." >&2
	exit 1
fi

# ---------------------------
# dependencies setup
# ---------------------------

pnpm install --frozen-lockfile
pnpm prepare
