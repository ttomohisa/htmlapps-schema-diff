# Schema Diff

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-schema-diff/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-schema-diff/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-schema-diff/)

バージョン: v1.2.0 · [English](README.md)

データファイルの更新前と更新後で、どの列が増えたか、消えたか、型が変わったかを調べます。比べるのは行ごとの値ではなく、列や入れ子の構造です。ファイルは外部に送信しません。

## 🚀 GitHub Pages

### [GitHub PagesでSchema Diffを開く](https://ttomohisa.github.io/htmlapps-schema-diff/)

[![Parquetの比較例。customer_idはINT32からINT64に変更、amountは削除、countryは追加。](assets/screenshot.png)](https://ttomohisa.github.io/htmlapps-schema-diff/)

[オフライン版をダウンロード](https://github.com/ttomohisa/htmlapps-schema-diff/releases) · [操作動画](assets/schema-diff-ja.mp4) · [スマートフォンでの表示](assets/screenshot-mobile.png)

## 主な機能

- **Before / Afterのスキーマ比較** — 追加・削除・名前変更・型・NULL可否・Decimal・構造・Field IDの変更を確認できます。
- **Parquet / CSV / TSV / JSONL / NDJSON** — 同じ形式同士だけでなく、保守的な共通型を使った形式横断比較にも対応します。
- **DeclaredとInferredを区別** — Parquetはファイルに定義されたスキーマ、テキスト形式は観測データからの推定スキーマとして明確に分けて表示します。
- **Nested構造をfield pathで確認** — `customer.email`、`tags[]`、`items[].sku`、MAPのkey/valueなどを読みやすいpathで比較します。
- **Field IDによるrename認識** — 両側で一意なParquet Field IDだけをrename対応付けに使い、名前の類似だけでは推測しません。
- **互換性への影響の目安** — 「破壊的変更の可能性 / 要確認 / 互換性ありの可能性 / 情報」と理由を表示し、普遍的なsafe/broken判定は行いません。
- **先頭10行プレビュー** — 各ファイルの中身を必要なときだけ確認できます。Parquetの比較はメタデータのみを使い、テキスト形式では推定のために行を読みます。
- **推定設定** — 20,000 / 100,000 / 全件から選択でき、CSV / TSVではヘッダーの自動判定・手動指定も可能です。
- **比較基準の保存** — 行データや元ファイル名を含めず、片側のスキーマだけを保存して次回の比較に読み込めます。
- **列順の確認** — ヘッダー付きCSV / TSVの共通列の並び替えを名前・型による互換性の判定とは別に確認できます。
- **検索・フィルター・レポート** — 比較結果の件数を押すと該当フィールドへ絞り込めます。field path検索、Markdownコピー、Markdown / JSON保存もできます。
- **「要確認」の理由と名前変更候補** — 推定型による要確認の理由を表示します。名前が似た列は候補として示し、ユーザーが確認した組み合わせだけを対応付けます。取り消しもできます。
- **PC / スマートフォン対応** — プレビュー内スクロール、タップしやすい操作、日本語 / 英語UI、ページ全体の横スクロールを起こさないレイアウトを重視しています。
- **完全ローカル処理の単一HTML** — 登録・インストール不要。CSPで実行時通信を禁止し、ローカルHTMLとして直接開けます。

## すぐに使う

### Webで使う

[GitHub Pages版](https://ttomohisa.github.io/htmlapps-schema-diff/)を開きます。通信するのはアプリ本体の読み込みだけです。選んだファイルはアップロードされません。

### ダウンロードして使う

1. [GitHub Releases](https://github.com/ttomohisa/htmlapps-schema-diff/releases) から `schema-diff-vX.Y.Z.html` をダウンロードします。リポジトリ直下の `schema-diff.html` を保存しても使えます。
2. 保存したHTMLをブラウザーで開きます。
3. **Before** に元のファイル、**After** に更新後のファイルを選びます。
4. **スキーマを比較** を押します。

`schema-diff.html` はリポジトリに含まれる単一HTMLです。`dist/index.html` と `dist/index.self-extract.html` は**ビルド後に生成されるファイル**で、クローン直後にはありません。gzip自己展開版は `DecompressionStream` 対応ブラウザー向けです。ローカルWebサーバーは不要です。

GitHub Pages版とリポジトリ直下のHTMLには、「アプリ情報」の[未リリースの変更](CHANGELOG.md#unreleased)が含まれます。表示はどちらも v1.2.0 ですが、GitHub Releases の v1.2.0 はこの変更を含みません。

### 自分でビルドする（開発者向け）

1. Windows 10/11でリポジトリをダウンロードまたはクローンします。
2. 必要に応じてPowerShell 7を用意します。
3. `build-standalone.bat` を実行します。
4. `dist/` に生成されたファイルを利用します。

Schema Diffの `dependencies.json` には現在パッケージ依存を登録していません。Parquetのmetadata / preview処理には、固定したhyparquetの一部を必要範囲だけ適用しており、詳細は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) に記載しています。

## 使い方

1. 比較元を **Before**、比較先を **After** に追加します。ファイル選択とDrag & Dropに対応します。どちらかのファイルを選ぶと、冒頭の案内は非表示になります。
2. CSV / TSV / JSONL / NDJSONでは必要に応じて推定行数を変更します。CSV / TSVではヘッダー設定も調整できます。
3. 各ファイルの **先頭10行をプレビュー** で中身を確認できます。選び直すときは **ファイルを変更** を押します。何も選ばず閉じた場合は元のファイルのままです。
4. **スキーマを比較** を押します。スマートフォンでは、両方の読み込みが終わると画面下にボタンが表示されます。
5. サマリー、field path、元の型 / 正規化型、互換性への影響の目安を確認します。件数を押すと該当項目へ絞り込めます。名前変更の候補は、同じ列と確認できる場合だけ対応付け、必要なら取り消せます。
6. 件数の下にある **列名・パスで検索** や **表示フィルター** で、見たい列に絞り込みます。
7. 必要に応じて**結果をコピー**、Markdown保存、JSON保存を行います。保存するときは、提示されるファイル名を確認・編集して「保存」を押します。拡張子は自動で付きます。

ブラウザーに記憶するのは表示言語だけです（ローカル保存が使える場合）。再読み込みすると、選択したファイル、推定設定、比較結果、手動で確認した名前変更は消えます。残したい結果は先にレポートに保存してください。Markdown・JSONの比較レポートは閲覧や処理のための出力で、作業状態を復元するものではありません。再利用するには、片側の比較基準を別途保存します。

形式ごとの制限や注意点は「使い方と注意事項」にまとめています。末尾の「アプリ情報」を開くと、ソースコードの参照先やライセンスを確認し、バージョン情報をコピーできます。

### 次回の比較基準を保存する

ファイルの読み込み後、各ファイル欄の **比較基準を保存** を押し、提案された `.schema.json` ファイルを保存します。翌月の納品ファイルを比較するときは、Before（またはAfter）にその基準ファイルを通常のファイル選択やドラッグ＆ドロップで指定し、もう一方に新しいデータを指定します。基準同士の比較や入れ替えもできます。

基準には列名・パス・型・利用可能な制約やField ID・推定結果と推定条件が含まれます。行の値、プレビュー行、元ファイル名は含まれません。ただし、**列名やスキーマ情報自体が機密の場合があります。** CSV / TSVの自動判定が先頭のデータ行を列名と誤認する場合もあるので、ヘッダーを確認し、必要なら「ヘッダーなし」を選んでから保存・共有してください。Parquetは宣言済み、テキスト形式は推定のまま保存します。元の行データがないため、読み込んだ基準はプレビューできず、推定条件を変更しても再推定しません。基準ファイルは8 MiB、10,000フィールド、列名・パスはそれぞれ8,192 UTF-16コード単位までです。不正・未対応のファイルではエラーとなり、置き換え前の入力は保持されます。

### 列順を確認する

両方がヘッダー付きCSV / TSVの場合、比較後に **列の順番が変わりました** または **列の追加・削除で位置がずれました**（または **共通する列の位置が変わりました**）が表示された場合、開いて詳細を確認できます。たとえば `net_yen` と `tax_yen` が同じ型のまま逆順になると、列名で参照する処理は影響を受けない場合でも、列番号で取り込む処理では値を取り違える可能性があります。列の追加・削除による位置のずれと、既存の共通列の並び替えを区別します。

列順は既存の追加・削除・変更件数や互換性判定、名前変更の規則とは別の確認情報です。ヘッダーなしや重複・空欄のヘッダーや見出しのない追加列、JSONオブジェクトのキー順、Parquetとテキスト形式をまたぐ比較には適用しません。画面には最大100列を表示し、コピー・Markdown・JSONにはフィルターに関係なく列順の全情報を含めます。列番号で取り込むシステムでは通常のスキーマ差分と合わせて確認してください。[比較基準と列順の確認例](assets/screenshot-baseline-order.png)。

### 表示フィルター

比較結果は次の条件で絞り込めます。

- すべて
- 変更のみ
- 変更（追加・削除以外）
- 追加
- 削除
- 名前変更（自動判定・手動確認）
- 型変更
- 破壊的変更の可能性
- 要確認
- 互換性ありの可能性
- 情報

「名前変更」には、一意なParquet Field IDによる自動判定と、ユーザーが明示的に確認した列名変更を表示します。名前が似ているだけでは自動確定しません。確認した組み合わせは取り消せ、レポートでも手動確認として区別されます。変更前・変更後のパスで検索できます。

検索とフィルターは**画面表示だけ**に適用されます。結果コピー、Markdown保存、JSON保存には常に比較結果全体を含めます。

CSV / TSVの重複・空欄ヘッダーには一意の名前を割り当てます。明示された列名を先に確保するため、`value,value,value_2`は`value,value_3,value_2`となり、すべてのプレビュー値が保持されます。自動判定でヘッダーにならない場合は手動設定を利用してください。

### Before / After入れ替え

スキーマやプレビューの読み込み中は入れ替えできません。読み込み中のプレビューを閉じても完了を待ち、再び開いた場合は同じ読み込みを利用します。

比較済みの状態でBefore / Afterを入れ替えると、逆方向の比較を自動で再実行します。

## 形式ごとのSchema処理

### Parquet

Parquetではファイルmetadataに定義されたDeclared Schemaを使用します。Nested `STRUCT` / `LIST` / `MAP`、Physical / Logical Type、`REQUIRED` / `OPTIONAL` / `REPEATED`、Decimal precision / scale、Field IDを比較します。

Field matchingは保守的です。

1. 両側でField IDが一意な場合だけ、同じField IDを最優先で対応付けます。
2. Field IDで対応できない場合は正規化したfield pathを使います。
3. 名前が似ているだけではrenameと判断しません。
4. 重複Field IDはrename推定に使いません。

最初のスキーマ読込はmetadata-onlyを維持し、任意の先頭10行プレビューを開いた場合だけ必要なrow group / pageを読みます。

### CSV / TSV

CSV / TSVには明示スキーマがないため、観測データから推定します。推定型は `NULL`、`BOOLEAN`、`INT32`、`INT64`、`FLOAT64`、`DATE`、`TIMESTAMP`、`STRING` です。

数値は `INT32 → INT64 → FLOAT64` の順に広げます。NULLを観測しなかっただけでRequired制約とは判断しません。内蔵のincremental parserでquoted field、quoted newline、escaped quote、CRLF / LF、UTF-8 BOMなどの一般的なRFC 4180ケースを処理します。

### JSONL / NDJSON

JSONL / NDJSONは空行を除き、1行1JSON objectとしてincrementalに読み込みます。Nested object / arrayは読みやすいfield pathへ展開し、明示的な`null`とmissing fieldは別々に記録します。

JSONの型はそのまま尊重します。例えば文字列`"123"`を整数へ勝手に変換しません。

### Cross-format比較

Parquetの論理INTEGER型は、宣言されたビット幅（8 / 16 / 32 / 64）と符号の有無を保持します。符号付きINT32 / INT64は対応する推定型と一致し、符号なしや幅の狭い型は区別します。

各形式の元の型情報を残したまま、意味が近いものだけを保守的なNormalized Typeで比較します。例えばParquetのSTRING semanticsと推定`STRING`は、形式差だけで型変更にしません。

一方で、意味が同じと確認できない情報は潰しません。Decimalと推定`FLOAT64`、JSON objectとParquet `MAP`を自動的に同一視せず、日付に見えるJSON文字列も`STRING`のまま扱います。

推定スキーマが片側でも関係する変更は、観測サンプルが明示的なデータ契約ではないため原則**要確認**とします。

## 先頭10行プレビュー

読み込み済みのBefore / Afterには、それぞれ遅延プレビューがあります。

- CSV / TSVはincrementalな区切りテキストreaderを再利用します。
- JSONL / NDJSONはJSON Lines readerを再利用します。
- ParquetはSchema読込をmetadata-onlyのまま維持し、プレビューを開いたときだけrow group / pageを読みます。
- 同じファイルを選択している間はプレビュー結果をキャッシュし、ファイルを変更すると破棄します。
- 列が多い場合もプレビュー領域内だけを横スクロールし、ページ全体を横へ広げません。

Parquetのコンパクトなpreview pathはUncompressed / Snappy / Gzip / LZ4 / LZ4_RAWを直接扱います。Brotli / Zstandardはブラウザーに互換性のあるnative decompressorがある場合だけ試し、未対応でもSchema比較は継続できます。LZOの行プレビューには対応していません。

## Compatibilityの目安

Declared Parquetでは、普遍的な互換性を断定せず一般的な目安を表示します。

- **破壊的変更の可能性** — フィールド削除、Required追加、Optional→Required、構造変更、既知の数値型縮小、Decimal precision縮小など
- **要確認** — Field IDを維持したrename、Field ID変更、Decimal scale変更、Timestamp意味変更、既知ルールに当てはまらない型変更など
- **互換性ありの可能性** — Optional追加、Required→Optional、INT32→INT64などの既知の型拡張
- **情報** — 影響が小さい情報用

実際の互換性は、利用するreader / writer / table format / アプリ側の契約によって変わります。

## GitHub Pagesで公開する

`main` へのマージ後、GitHub ActionsがHTMLをビルド・検証し、`dist/` を[GitHub Pages](https://ttomohisa.github.io/htmlapps-schema-diff/)へ公開します。バージョンを上げたマージでは、検証が通ると対応するタグとGitHub Releaseが作成され、`schema-diff-vX.Y.Z.html` と `schema-diff-vX.Y.Z.self-extract.html` が添付されます。PR・手動の検証ではReleaseを公開しません。公開が中断した場合は、タグを動かさず、元のマージに対応するActionsの実行を再試行します。

## 開発とビルド

```text
.
├─ src/index.template.html       # アプリ本体
├─ app.config.json               # アプリ情報・ビルド設定
├─ dependencies.json             # 埋め込み依存設定（現在は空）
├─ dependencies.lock.json        # 依存lock
├─ scripts/                      # 検証・fixture・ビルド補助
├─ test-data/                    # 回帰テストデータ
├─ assets/                       # favicon / screenshot
├─ build-standalone.bat          # Windows用ビルド入口
├─ build-standalone.ps1          # 単一HTMLビルダー
└─ dist/
   ├─ index.html                 # 読みやすい単一HTML
   └─ index.self-extract.html    # gzip自己展開版
```

回帰fixtureは以下で再生成できます。

```powershell
python .\scripts\generate-test-parquet.py
python .\scripts\generate-test-delimited.py
python .\scripts\generate-test-jsonl.py
```

リリース用HTMLは以下で生成します。

```powershell
.\build-standalone.bat
```

回帰テストには Node.js 22 以降を使用します。配布用HTMLを更新するときは、ソースの変更を先にコミットします。未コミットの変更がない状態でビルドし、`Copy-Item dist/index.html schema-diff.html` でコピーします。`./scripts/check-repository.ps1` を実行してから、HTMLを別のコミットにします。検査ではソースリンクと配布用HTMLのコミットIDを確認し、生成日時とソースの版情報を除いて通常版と一致すること、自己展開版が通常版を完全に復元することを検証します。

配布ファイルをブラウザーで確認する手順は[オフライン検証](VERIFY_OFFLINE.md)にあります。

## プライバシーと通信防止

Schema Diffは**完全ローカル処理**を前提にしています。

- 選択したファイルはBrowser File APIで読み、アプリからアップロードしません。
- レポートにはプレビューの行データは入りませんが、元のファイル名と列名は入ります。画面上で絞り込んでも、共有用にその項目だけを隠せるわけではありません。
- 配布HTMLのContent Security Policyには `connect-src 'none'` を含めます。
- 実行時CDN import、analytics、telemetry、外部font、remote data APIを必要としません。
- ParquetのSchema比較は通常、ファイル全体ではなく末尾付近のmetadataを読みます。
- Parquetの行データを読むのは先頭10行プレビューを開いたときだけです。テキスト形式では、列の型を推定するために比較の準備段階で行を読みます。
- CSV / TSV / JSONL / NDJSONは設定したサンプル数とプレビュー要求に応じてincrementalに読みます。

GitHub Pages版ではアプリを開くための最初のHTML通信は発生します。完全にネットワークを切って使う場合は、ダウンロードしたReleaseのHTMLか `schema-diff.html` を開いてください。ビルド後なら `dist/index.html` も利用できます。

列名にドットや角括弧が含まれる場合、Field pathでは引用符付きの角括弧を使い、入れ子のフィールドと区別します（例：`["a.b"]` と `a.b`）。Parquetの先頭10行プレビューでは、最初のrow groupに10行未満しかない場合、後続のrow groupも読み込みます。

## 制限事項

- Compatibilityラベルは一般的な目安であり、特定の利用先での動作を保証しません。
- CSV / TSV / JSONL / NDJSONのSchemaは明示制約ではなく観測データからの推定です。
- 推定サンプル範囲外にだけ存在する値は推定Schemaへ反映されません。
- 名前が似た列は候補として示すだけで、自動では名前変更と判定しません。ユーザーが確認した場合のみ手動の対応付けとして扱います。
- 重複Field IDは自動でのrename対応付けに使いません。
- 列順は両側の明確なヘッダー付きCSV / TSVでのみ別途確認でき、スキーマの互換性分類は変更しません。
- CSV / TSV / JSONL / NDJSONはUTF-8を主対象とします。
- 一部のParquet圧縮形式は任意の行プレビューで未対応でも、Schema比較は行える場合があります。
- 壊れたファイル、暗号化ファイル、その他未対応のファイルは読み込めない場合があります。
- 大きな推定サンプルや列数の多いプレビューでは、ファイルやブラウザーによって端末メモリを多く使用します。
- Parquetのプレビューでは、表示が10行でも圧縮された列チャンク全体を読み込む場合があります。row groupが大きい場合や列が多い場合は、メモリ使用量が増えます。

## 第三者コード

| プロジェクト | バージョン / pin | ライセンス | 用途 |
| --- | --- | --- | --- |
| hyparquet | 1.30.0 / `f01340277ec2d4ad2e96a7629c30d04fb54a9e15` | MIT | Parquet metadata/schema解析と必要時だけ使うコンパクトなpreview pathを一部適用 |

実行時にhyparquet packageやCDNを読み込みません。詳細なnoticeとライセンス本文は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を確認してください。

## コントリビューション

バグ報告や機能提案は[GitHub Issues](https://github.com/ttomohisa/htmlapps-schema-diff/issues)からお願いします。開発への参加方法は [CONTRIBUTING.md](CONTRIBUTING.md) を確認してください。

## ライセンス

Copyright © 2026 ttomohisa

このプロジェクトは [MIT License](LICENSE) で公開されています。

## バージョンとライセンス

ヘルプの「アプリ情報」では、オフラインでもバージョン、生成日時（UTC）、ソースコードの参照先を確認できます。「ライセンス全文」には本体のMITライセンス、「使用ライブラリとライセンス」には解析方式の説明と hyparquet の帰属表示・ライセンス原文があります。

「バージョン情報をコピー」で、アプリ名、バージョン、生成日時、取得できた場合はソースのコミットIDをコピーできます。ブラウザーがコピーを許可しない場合は、選択済みのテキストを手動でコピーしてください。入力内容やファイル名は含みません。

リポジトリ直下のHTMLには、生成に使ったソースのコミットIDが入ります。Pages版と今後のRelease版には GitHub Actions がビルドしたコミットIDが入るため、生成日時やIDが異なることがあります。ビルド対象に未コミットの変更がある場合や Git の情報がない場合は、コミットIDを省いてリポジトリのURLを表示します。
