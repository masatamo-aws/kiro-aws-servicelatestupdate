# GitHub リポジトリへのデプロイ手順

## 前提条件
- Git がインストールされていること
- GitHub アカウントがあること
- リポジトリ `https://github.com/masatamo-aws/kiro-aws-servicelatestupdate.git` が作成済みであること

## デプロイ手順

### 1. Gitリポジトリの初期化
```bash
cd C:\Kiro\kiro-aws-servicelatestupdate
git init
```

### 2. リモートリポジトリの追加
```bash
git remote add origin https://github.com/masatamo-aws/kiro-aws-servicelatestupdate.git
```

### 3. 全ファイルをステージング
```bash
git add .
```

### 4. 初回コミット
```bash
git commit -m "Initial commit: AWS Service Latest Update application

- Complete web application for AWS service updates
- Responsive design with light/dark theme support
- Real-time search and filtering capabilities
- Comprehensive AWS service coverage
- Direct links to actual AWS update articles
- Mock data with realistic AWS service information"
```

### 5. メインブランチにプッシュ
```bash
git branch -M main
git push -u origin main
```

## ファイル構成確認

以下のファイルがコミットされます：

### HTMLファイル
- index.html

### CSSファイル
- styles.css

### JavaScriptファイル
- app.js
- data-fetcher.js
- data-processor.js
- ui-renderer.js
- search.js
- filter.js
- sort.js
- storage.js
- theme.js
- mcp-client.js
- utils.js

### ドキュメントファイル
- README.md
- CHANGELOG.md
- requirements.md
- design.md
- logicalarchitecture.md
- tasks.md
- DEPLOY.md (このファイル)

### アセットファイル
- assets/image/Light Mode.png
- assets/image/Dark Mode.png

## 注意事項

1. スクリーンショット画像は `assets/image/` ディレクトリに配置してください
2. README.md のスクリーンショットURLは既に修正済みです
3. 全てのファイルがUTF-8エンコーディングで保存されていることを確認してください

## 確認方法

デプロイ後、以下のURLでアプリケーションにアクセスできます：
- リポジトリ: https://github.com/masatamo-aws/kiro-aws-servicelatestupdate
- GitHub Pages (設定後): https://masatamo-aws.github.io/kiro-aws-servicelatestupdate/