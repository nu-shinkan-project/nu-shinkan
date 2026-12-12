---
name: documentation-review
description: "文書の変更差分をレビューし、内容の妥当性と文書としての正確性・整合性・管理を該当段階で評価する。"
---

# 文書レビュー

確認済みの[文脈](../context-discovery/SKILL.md)を使い、[レビュー規約](../../../docs/policy/review.md)を読む。比較元・対象の版と依頼された範囲を確認し、Git差分に加えて変更を理解するための周辺の記述・参照元を読む。

評価段階・基準・進行はレビュー規約に従う。

[文書運用規則](../../../docs/policy/documentation.md)と[執筆要件](../../../docs/instructions/documentation/writing-documents.md)を根拠に確認する。文書自身が設計・判断・規則を表す場合はその内容をDesign段階で評価し、Documentation段階では文書の正確性・整合性・管理を評価する。metadata検査が必要なら[docs-audit](../docs-audit/SKILL.md)のコマンドを利用する。

結果の整理とラベルはレビュー規約に従い、指摘にはパス・位置・根拠・影響を示す。
