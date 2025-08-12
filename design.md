# AWS Service Latest Update - 設計書

## システム設計概要
AWSサービスの最新情報を取得・表示するシングルページアプリケーション（SPA）。MCP連携による実データ取得、完全なテーマシステム、200+サービス・歴史データ対応の包括的なシステム。リアルタイムデータ取得と包括的なフォールバック機能により、常に最新のAWS情報を提供。

## アーキテクチャ設計

### システム構成
```
[ブラウザ] ←→ [Webアプリ] ←→ [MCP Client] ←→ [AWS公式サイト/ドキュメント]
                    ↓
              [Local Storage]
```

### 主要コンポーネント（11モジュール完全実装済み）
1. **メインアプリケーション** (app.js) - アプリケーション制御・ライフサイクル管理・イベント調整
2. **データ取得モジュール** (data-fetcher.js) - MCP連携・複数検索戦略による実データ取得
3. **データ処理モジュール** (data-processor.js) - データ正規化・分類・拡張・バリデーション
4. **UI表示モジュール** (ui-renderer.js) - 動的UI生成・更新・アニメーション・アクセシビリティ
5. **検索モジュール** (search.js) - 高速検索・履歴管理・提案機能・デバウンス処理
6. **フィルタモジュール** (filter.js) - 複合フィルタリング・状態管理・統計情報
7. **ソートモジュール** (sort.js) - 多様なソート機能・複合ソート・関連度計算
8. **ストレージモジュール** (storage.js) - データ永続化・キャッシュ管理・設定保存
9. **テーマモジュール** (theme.js) - 完全なライト/ダークモード・システム連携・クロスタブ同期
10. **MCPクライアント** (mcp-client.js) - 外部データソース連携・レート制限・接続管理
11. **ユーティリティ** (utils.js) - 共通機能・エラーハンドリング・日付処理・テキスト処理

## データ設計

### 拡張データ構造
```javascript
{
  id: "unique_id",
  service: "AWS Service Name", // 200+サービス対応
  category: "ga|preview|feature|change|blog|other",
  title: "Update Title",
  summary: "One-line summary",
  date: "YYYY-MM-DDTHH:mm:ss.sssZ", // ISO 8601形式
  source: "Source URL",
  sourceType: "whats-new|blog|documentation|announcement",
  keywords: ["keyword1", "keyword2"], // 検索用キーワード
  year: 2025, // 年別フィルタ用
  isRecent: true, // 最近の更新フラグ（7日以内）
  priority: 10, // 重要度スコア（1-15）
  searchableText: "combined searchable text", // 検索最適化
  displayDate: "2025年01月08日", // 表示用日付
  relativeDate: "2日前", // 相対日付
  isHistorical: false, // 歴史データフラグ（2025年未満）
  isMajorMilestone: false, // 主要マイルストーンフラグ
  processed: true, // 処理済みフラグ
  processedAt: "2025-01-08T10:00:00.000Z", // 処理日時
  serviceCategory: "compute" // サービスカテゴリ（40カテゴリ対応）
}
```

### データソース（実装済み）
- **AWS What's New**: https://aws.amazon.com/jp/new/ (最新ソート済み)
- **AWS Blog**: https://aws.amazon.com/blogs/ (技術記事・ベストプラクティス)
- **AWS Documentation**: https://docs.aws.amazon.com/ (API・ユーザーガイド更新)
- **MCP連携**: リアルタイムデータ取得・検索・URL取得
- **包括的モックデータ**: 200+サービス・2020-2025年の歴史データ
- **実記事URL**: 実際のAWS記事への直接リンク生成

### サービス分類（200+サービス実装済み）
```javascript
{
  compute: ["Amazon EC2", "AWS Lambda", "Amazon ECS", "Amazon EKS", ...], // 23サービス
  storage: ["Amazon S3", "Amazon EBS", "Amazon EFS", "Amazon FSx", ...], // 21サービス
  database: ["Amazon RDS", "Amazon DynamoDB", "Amazon Redshift", ...], // 20サービス
  networking: ["Amazon VPC", "Amazon CloudFront", "AWS Direct Connect", ...], // 22サービス
  security: ["AWS IAM", "AWS KMS", "Amazon GuardDuty", "AWS Security Hub", ...], // 25サービス
  analytics: ["Amazon Athena", "Amazon EMR", "AWS Glue", "Amazon Kinesis", ...], // 24サービス
  ml_ai: ["Amazon SageMaker", "Amazon Bedrock", "Amazon Rekognition", ...], // 32サービス
  management: ["AWS CloudFormation", "AWS CloudWatch", "AWS Systems Manager", ...], // 27サービス
  developer_tools: ["AWS CodeCommit", "AWS CodeBuild", "Amazon CodeCatalyst", ...], // 22サービス
  integration: ["Amazon SQS", "Amazon SNS", "AWS Step Functions", ...], // 12サービス
  iot: ["AWS IoT Core", "AWS IoT Analytics", "AWS IoT Greengrass", ...], // 18サービス
  // 40カテゴリ総計200+サービス完全実装
}
```

## UI/UX設計

### 拡張レイアウト構成
```
┌─────────────────────────────────────────────────────────┐
│ Header                                                  │
│ ┌─────────────────┐ ┌─────────────────────────────────┐ │
│ │ Theme Selector  │ │ Title + Search Box              │ │
│ │ ☀️ Light 🌙 Dark │ │                                 │ │
│ └─────────────────┘ └─────────────────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────────────────────┐ │
│ │ Filter Panel    │ │ Main Content Area               │ │
│ │ • Categories    │ │ ┌─────────────────────────────┐ │ │
│ │ • Services      │ │ │ Results Info + Last Updated │ │ │
│ │ • Years         │ │ └─────────────────────────────┘ │ │
│ │ • Sort Options  │ │ ┌─────────────────────────────┐ │ │
│ │ [Clear Filters] │ │ │ Update Card 1               │ │ │
│ └─────────────────┘ │ │ [Service] [Category] [Date] │ │ │
│                     │ │ Summary text...             │ │ │
│                     │ │ [Link to Source]            │ │ │
│                     │ └─────────────────────────────┘ │ │
│                     │ ┌─────────────────────────────┐ │ │
│                     │ │ Update Card 2               │ │ │
│                     │ └─────────────────────────────┘ │ │
│                     │ [Load More Button]              │ │
│                     └─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### テーマシステム設計
```css
/* CSS変数によるテーマシステム */
:root {
  --bg-color: #f8f9fa;
  --surface-color: #ffffff;
  --text-color: #333333;
  --primary-color: #FF9900;
  /* ... */
}

[data-theme="dark"] {
  --bg-color: #1a1a1a;
  --surface-color: #2d2d2d;
  --text-color: #e0e0e0;
  /* ... */
}
```

### レスポンシブブレークポイント
- **デスクトップ**: 1200px以上 - グリッドレイアウト
- **タブレット**: 768px - 1199px - 調整されたグリッド
- **スマートフォン**: 767px以下 - 縦積みレイアウト

### カラーパレット（テーマ対応）
#### ライトモード
- **プライマリ**: #FF9900 (AWS Orange)
- **セカンダリ**: #232F3E (AWS Dark Blue)
- **背景**: #f8f9fa
- **サーフェス**: #ffffff
- **テキスト**: #333333

#### ダークモード
- **プライマリ**: #FF9900 (AWS Orange)
- **セカンダリ**: #3a4a5c
- **背景**: #1a1a1a
- **サーフェス**: #2d2d2d
- **テキスト**: #e0e0e0

## 機能設計

### 1. データ取得機能（拡張）
```javascript
class DataFetcher {
  // MCP連携による実データ取得
  async fetchWhatsNew()
  async fetchBlogUpdates()
  async fetchDocumentationUpdates()
  async fetchHistoricalUpdates() // 歴史データ取得
  async fetchAllUpdates()
  
  // 検索機能
  async searchAWSDocumentation(term)
  generateComprehensiveSearchTerms()
  
  // データ生成
  generateEnhancedMockData() // 200+サービス対応
  generateMajorAWSMilestones() // 主要マイルストーン
}
```

### 2. データ処理機能（拡張）
```javascript
class DataProcessor {
  // データ処理
  processUpdates(rawUpdates)
  processHistoricalSearchResults(results, year)
  
  // 正規化
  normalizeServiceName(name) // 200+サービス対応
  normalizeCategory(category)
  normalizeDate(date)
  
  // 分析
  extractKeywords(update)
  calculatePriority(update)
  createSearchableText(update)
  
  // グループ化
  groupByService(updates)
  groupByCategory(updates)
  groupByYear(updates)
}
```

### 3. 検索機能（拡張）
```javascript
class SearchManager {
  // 検索
  searchUpdates(updates, term)
  searchByService(updates, service)
  searchByCategory(updates, categories)
  searchByYear(updates, year)
  advancedSearch(updates, criteria)
  
  // 履歴管理
  addToHistory(term)
  getSearchHistory()
  
  // 提案機能
  getSearchSuggestions(updates, term)
  getPopularSearchTerms(updates)
}
```

### 4. フィルタ機能（拡張）
```javascript
class FilterManager {
  // フィルタ適用
  filterUpdates(updates)
  applyCategoryFilter(updates)
  applyServiceFilter(updates)
  applyYearFilter(updates) // 2020年以前対応
  
  // 状態管理
  getCurrentFilters()
  saveFilterState()
  loadFilterState()
  
  // 統計
  getFilterStats(original, filtered)
}
```

### 5. ソート機能（拡張）
```javascript
class SortManager {
  // ソート
  sortUpdates(updates, option)
  sortByRelevance(updates, searchTerm)
  multiSort(updates, criteria)
  
  // カスタムソート
  compareByCategoryPriority(a, b)
  compareByRecency(a, b)
  
  // 管理
  getAvailableSortOptions()
  addSortOption(key, config)
}
```

### 6. テーマ機能（新規）
```javascript
class ThemeManager {
  // テーマ管理
  setTheme(theme)
  toggleTheme()
  detectSystemTheme()
  
  // 永続化
  saveThemeToStorage(theme)
  loadThemeFromStorage()
  
  // イベント
  dispatchThemeChangeEvent(theme)
  onThemeChange(callback)
}
```

### 7. MCP連携（新規）
```javascript
class MCPClient {
  // データ取得
  searchDocumentation(phrase, limit)
  fetchUrl(url, maxLength)
  readDocumentation(url, maxLength)
  
  // 管理
  checkMCPAvailability()
  testConnection()
  rateLimit()
}
```

## セキュリティ設計

### データ取得時の考慮事項
- **CORS対応**: クロスオリジンリクエスト処理
- **レート制限**: API呼び出し頻度制御
- **エラーハンドリング**: 堅牢なエラー処理
- **入力検証**: XSS対策・データ検証

### ユーザーデータ保護
- **ローカルストレージ**: 適切なデータ管理
- **個人情報**: 非収集・非追跡
- **セッション管理**: 安全なセッション処理

## パフォーマンス設計

### 最適化手法
- **遅延読み込み**: 画像・コンテンツの遅延読み込み
- **仮想スクロール**: 大量データの効率表示
- **キャッシュ戦略**: 多層キャッシュシステム
- **バッチ処理**: データ取得の効率化
- **デバウンス**: 検索入力の最適化
- **レート制限**: API呼び出し制御

### 読み込み時間目標
- **初期表示**: 3秒以内
- **検索結果**: 1秒以内
- **フィルタ適用**: 0.5秒以内
- **テーマ切り替え**: 0.3秒以内

### メモリ管理
- **データ構造最適化**: 効率的なデータ構造
- **ガベージコレクション**: 適切なメモリ解放
- **イベントリスナー**: 適切なクリーンアップ

## エラーハンドリング設計

### エラー種別
1. **ネットワークエラー**: 接続失敗・タイムアウト
2. **MCP接続エラー**: MCP連携失敗
3. **データ取得エラー**: API応答エラー
4. **パースエラー**: データ解析失敗
5. **表示エラー**: UI描画エラー
6. **ストレージエラー**: ローカルストレージエラー

### エラー表示・回復
- **ユーザーフレンドリー**: 分かりやすいエラーメッセージ
- **再試行機能**: 自動・手動再試行
- **フォールバック**: モックデータによる代替表示
- **ログ記録**: 開発者向けエラーログ

## 国際化・アクセシビリティ設計

### 国際化対応
- **日本語UI**: 完全日本語対応
- **日付フォーマット**: 日本語日付表示
- **文字エンコーディング**: UTF-8対応

### アクセシビリティ対応
- **キーボードナビゲーション**: 完全キーボード操作対応
- **スクリーンリーダー**: ARIA属性・セマンティックHTML
- **高コントラスト**: 視認性の確保
- **フォーカス管理**: 適切なフォーカス制御