# カスタムGPT 設定ライブラリ

6種類の設定（各ChatGPT版・Muse版）と裏取りスキル「裏取りちゃん」（SKILL.md）を選び、全文をコピー・個別ダウンロードできる静的サイトです。サイトはHTML/CSS/JavaScriptのみで動き、依存パッケージ・APIキー・ビルドは不要です。

## GitHub・Vercel

1. ZIPを展開し、展開した中身（README.md、vercel.json、publicフォルダなど）をGitHubリポジトリのルートに追加します。
2. VercelからそのリポジトリをImport。Framework Presetは **Other**、Root Directoryはリポジトリのルート、Build Commandは空欄。公開フォルダは同梱のvercel.jsonでpublicに設定済みです。
3. Deploy。サイトをログイン不要にするには、公開先のVercelでDeployment Protectionが適用されていないことを確認し、シークレットウィンドウで公開URLを開いてください。

[Vercel公式: ビルドを省略する](https://vercel.com/docs/builds#skipping-the-build-step)

## ローカルで確認

Python 3があれば、展開先で `python -m http.server 8000 --directory public` を実行して http://localhost:8000 を開きます。ファイルの直接ダブルクリックでは、ブラウザの制限でJSONを読み込めないことがあります。自動コピーは通常HTTPSまたはlocalhostで動きます。権限などで使えない場合は、手動コピー用の全文表示とダウンロードが利用できます。

## 設定の追加・更新

- 設定ファイルの置き場は `public/settings/`。設定JSONとSKILL.mdはUTF-8の原本をそのまま入れてください。
- カード表示は `public/catalog.json`。各項目の `files.chatgpt` / `files.muse` / `files.skill` を対応するファイル名と一致させます。カードの並びは配列の順番です。今後件数を変えたら `public/index.html` の紹介文とメタ説明も更新してください。
- コピーと個別ダウンロードは同じファイルを参照するため、設定の複製は不要です。
- `public/` に入れたファイルは公開対象です。このサイトにはChatGPT用・Muse用の読者配布版だけを入れています。作者専用ファイル、プラグイン、個人情報は追加しないでください。

## アイコンを差し替える

既存のアイコン画像は `public/icons/` に置き、`public/catalog.json` の該当キャラの `icon` を拡張子を含むファイル名に変更します。

