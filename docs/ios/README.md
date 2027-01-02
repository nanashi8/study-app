# iPhone アプリ

Web 版と同じ画面・教材を [Capacitor](https://capacitorjs.com) で包んだ iPhone アプリ。教材・画像・書体・写真の読み取りのモデルは全部アプリの中にあり、通信なしで動く。
教材や画面を直すと、Web 版にも iPhone 版にも効く。App Store に出す中身は [app-store.md](app-store.md)。

## Mac に要るもの

- Xcode（App Store で配っている最新版。初回は開いて iOS の部品も入れる）
- Node.js 24 以上（Capacitor の道具が求める）
- Apple Developer Program の契約（App Store への提出に要る。自分の iPhone で試すだけなら無料の Apple Account でよい）

## 作って動かす

```bash
npm install
npx cap telemetry off   # Capacitor の道具の利用統計を送らない（1台に1回）
npm run ios:build       # dist-ios/ を作り、Xcode プロジェクトへ写す
npm run ios:open        # Xcode で開く
```

1. Xcode の左の一覧で「App」を選び、Signing & Capabilities の Team に自分のチームを選ぶ。
2. 上の欄で、つないだ iPhone か、シミュレーターを選んで ▶ を押す。

教材や画面を変えたら `npm run ios:build` をもう一度流してから ▶ を押す。初回は Xcode が GitHub から部品（ion-ios-filesystem）を取り込む。

## 実機で確かめること

Linux の作業環境では Xcode を動かせないので、次は実機で一度ずつ確かめる。

- [ ] 起動画面のあと入口が出て、上の「戻る」「メニュー」が時刻に隠れない。下の操作欄がホームバーに隠れない
- [ ] 機内モードにして開き直しても、英語・国語・数学・理科・社会・名作が開く
- [ ] 単語と例文の読み上げが、英語でも日本語でも鳴る。消音スイッチを入れても鳴る
- [ ] 「教科書から単語追加」でカメラの許可を求められ、撮った写真と選んだ写真を読み取り、元の画面へ戻る
- [ ] 「記録を保存」で共有画面が開き、「ファイル」に保存できる。「記録を開く」でそのファイルを開ける
- [ ] 自作カードの CSV・JSON の書き出しで共有画面が開く
- [ ] アプリを完全に閉じて開き直しても、学習の記録が残っている
- [ ] 文字を打つ欄（辞書・自作カード）で、キーボードに欄が隠れない
- [ ] メニューのいちばん下の「プライバシーポリシー」「サポート」が Safari で開く

## App Store へ出す

1. `npm run ios:check-release` を流し、❌ がなくなるまで直す（問い合わせ先・公開ページ）。
2. [App Store Connect](https://appstoreconnect.apple.com) でアプリを作る。バンドル ID は `io.github.nanashi8.studyapp`（一度公開すると変えられない。変えるなら公開の前に `capacitor.config.json` と Xcode の両方を直す）。
3. Xcode の General で Version（例 1.0）と Build（出すたびに1つ増やす）を決める。
4. 実行先を「Any iOS Device」にし、Product → Archive → Distribute App → App Store Connect。
5. TestFlight で自分の iPhone に入れて、上の表を確かめる。
6. [app-store.md](app-store.md) の説明文・申告の答えを入れ、スクリーンショットを載せて審査へ出す。

## Web 版と違うところ

`vite build --mode ios` のときだけ `__IOS_APP__` が true になり、次を差し替える（`src/lib/iosApp.js`）。

| 所 | Web 版 | iPhone 版 |
| --- | --- | --- |
| 記録・自作カードのファイル | ダウンロード・共有 | iPhone の共有画面 |
| QR コードの URL | 開いているページ | Web 版の URL（アプリの中の URL はほかの端末で開けない） |
| 新しい版 | 自分で確かめて読み込み直す | App Store の更新 |
| 書体 | Google Fonts | アプリの中（`src/iosFonts.css`） |
| ログイン | ログイン済みの端末だけ同期 | なし |
| メニューの下 | なし | プライバシーポリシー・サポート |

ネイティブ側で足したものは、カメラの説明・消音スイッチでも鳴る音の設定・プライバシーの申告（`ios/App/App/PrivacyInfo.xcprivacy`）・アイコンと起動画面（`node scripts/ios/make-icons.mjs` で作り直す）。

Web 版と iPhone 版の記録は自動ではつながらない。「記録を保存」「記録を開く」で移す。
