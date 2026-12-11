# Twilio証券 - 着信認証デモ

Twilio Functions & Assetsを使用した証券会社風の着信認証システムのデモアプリケーションです。

## 概要

このプロジェクトは、ログイン前にTwilio電話番号への着信による認証を行う2段階認証システムのデモです。SBI証券のUIデザインを参考にした本格的な証券会社風のWebサイトを実装しています。

## 機能

### 🔐 セキュリティ機能
- **着信認証**: ログイン前にTwilio電話番号へ電話をかけ、通話がつながった時点で3分間の認証ロックを解除（音声ガイダンス再生後に自動切断）
- **SMS OTP認証**: 新規登録時のTwilio Verifyによる電話番号認証
- **2段階認証**: 着信認証 + ID/パスワード認証の組み合わせ

### 🖥️ ユーザーインターフェース
- **TOP画面**: 証券会社風メインページ（ログイン、市況情報、キャンペーン情報）
- **新規登録画面**: ユーザー情報入力とSMS OTP認証
- **OTP入力画面**: SMS認証コード入力
- **ダッシュボード**: ログイン後のユーザー向けメイン画面

## 技術スタック

- **フロントエンド**: HTML5, CSS3, JavaScript (ES6+)
- **バックエンド**: Twilio Functions (Node.js)
- **データストレージ**: Twilio Sync
- **認証**: Twilio Verify (SMS OTP)
- **着信処理**: Twilio Voice Webhooks（TwiML `<Say>` による音声ガイダンス）
- **デプロイ**: Twilio Serverless

## セットアップ

### 必要な環境
- Node.js 18.x
- Twilio CLI
- Twilio アカウント

### 1. プロジェクトのクローン
```bash
git clone <repository-url>
cd incomingcallAuth
```

### 2. 依存関係のインストール
```bash
npm install
```

### 3. Twilio CLI認証
```bash
twilio login
```

### 4. 環境変数の設定
`.env`ファイルを作成し、以下の変数を設定してください：
```env
VERIFY_SERVICE_SID=your_verify_service_sid
SYNC_SERVICE_SID=your_sync_service_sid
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

### 5. デプロイ
```bash
twilio serverless:deploy
```

### 6. 電話番号のWebhook設定
Twilio Console の「Phone Numbers > Active Numbers」から着信用の電話番号を開き、Voice Configuration を以下のように設定してください：

| 項目 | 設定値 |
|---|---|
| A call comes in | Webhook / `https://<your-domain>.twil.io/incoming-call` / HTTP POST |
| Call status changes | 空欄（設定不要） |

> 着信時にTwilioが通話に応答して音声ガイダンスを再生するため、1通話あたり十数秒程度の通話料金が発生します。

## 使用方法

### 新規ユーザー登録
1. `/register.html` から新規登録
2. 必要情報を入力（姓名、メールアドレス、電話番号、パスワード）
3. SMS OTPで電話番号を認証

### ログイン
1. 表示されたTwilio電話番号に電話をかける（通話がつながると認証完了の音声メッセージが流れ、自動で電話が切れます）
2. 3分以内にメールアドレスとパスワードでログイン
3. ダッシュボードに移動

## アーキテクチャ

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   フロントエンド    │    │  Twilio Functions │    │   Twilio Sync   │
│  (HTML/CSS/JS)  │───▶│   (サーバーレス)    │───▶│  (データ保存)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Twilio Voice  │    │  Twilio Verify  │    │  Voice Webhook  │
│ (着信・音声応答)  │    │   (SMS OTP)    │    │ (接続時に認証記録)│
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## API エンドポイント

### Functions
- `POST /register` - ユーザー登録
- `POST /login` - ログイン認証
- `POST /verify-otp` - OTP認証
- `POST /resend-otp` - OTP再送信
- `GET /get-phone-number` - 着信用電話番号取得
- `POST /incoming-call` - 着信Webhook（Voice「A call comes in」）。通話接続時に認証を記録し、音声メッセージ再生後に切断

### Assets
- `/index.html` - メインページ
- `/register.html` - 新規登録画面
- `/otp.html` - OTP入力画面
- `/dashboard.html` - ダッシュボード

## セキュリティ考慮事項

- **開発環境のみ**: このデモは開発・検証用途のみを想定
- **平文保存**: パスワードは平文でSyncに保存（本番環境では暗号化必須）
- **TTL設定**: 着信認証データは3分後に自動削除
- **電話番号制限**: テスト時は指定された電話番号のみ使用

## 開発・デバッグ

### ローカル開発
```bash
twilio serverless:start
```

### ログの確認
```bash
twilio serverless:logs
```

### テスト用ユーザー認証
```bash
curl -X POST https://your-domain.twil.io/test-verify \
  -d "email=test@example.com"
```

## ライセンス

このプロジェクトはデモ・学習目的で作成されています。


---

**注意**: このアプリケーションはデモンストレーション用途であり、本番環境での使用には追加のセキュリティ対策が必要です。