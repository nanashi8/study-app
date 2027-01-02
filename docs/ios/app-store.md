# App Store Connect に入れるもの

## 基本

| 項目 | 中身 |
| --- | --- |
| 名前（30字まで） | スタディアプリ |
| サブタイトル（30字まで） | 英語・国語・数学・理科・社会の暗記と復習 |
| 主カテゴリー | 教育 |
| 価格 | 無料（アプリ内課金なし） |
| プライバシーポリシー URL | https://nanashi8.github.io/study-app/privacy.html |
| サポート URL | https://nanashi8.github.io/study-app/support.html |
| 著作権 | 2027 （権利を持つ人の名前を入れる） |

**名前について**：「スタディアプリ」は、リクルートの「スタディサプリ」と1文字違い。App Store では、ほかのアプリと同じ名前は登録できず、紛らわしい名前は審査や権利者からの申し立てで止まることがある。止まったときは、`capacitor.config.json` の appName・`ios/App/App/Info.plist` の CFBundleDisplayName・この表を変える。

## 説明文

> 英語・国語・数学・理科・社会を、ひとつのアプリで学べます。
>
> ■ 英語：英検5級〜1級レベルの英単語、熟語、文法、長文、リスニング、ディクテーション
> ■ 国語：現代文、古文、漢文、漢字やことわざ
> ■ 数学：数の数え方から数IIIまで、図と計算問題
> ■ 理科・社会：単元ごとの用語と問題
> ■ 名作に親しむ：原文と訳を交互に読み上げ
>
> 暗記カードとテストの結果から、覚えていないものを選んで復習に出します。
> 教科書を撮影すると、写真から英単語を読み取って単語帳に加えられます。写真は iPhone の中だけで読み取ります。
> 会員登録は不要です。広告もありません。通信がなくても学習できます。
>
> 英検®は、公益財団法人 日本英語検定協会の登録商標です。このアプリは、公益財団法人 日本英語検定協会の承認や推奨、その他の検討を受けたものではありません。

**キーワード（100字まで）**：英単語,英文法,長文,リスニング,熟語,古文,漢文,漢字,数学,理科,社会,受験,高校入試,大学入試,暗記,単語帳,復習,中学,高校

## App のプライバシー

- データを収集しますか：**はい**
- 種類：**ユーザコンテンツ → その他のユーザコンテンツ**（写真から読み取り、利用者が選んで送った英単語）
- 目的：**アプリの機能**
- 利用者に紐づくか：**いいえ**　追跡に使うか：**いいえ**

`ios/App/App/PrivacyInfo.xcprivacy` と同じ答えにする。

## そのほかの申告

- 暗号：標準の HTTPS だけ（`ITSAppUsesNonExemptEncryption` は false。提出のたびの質問は出ない）
- 年齢制限：質問に答える。利用者どうしのやり取り・広告・課金・外の Web の閲覧はない。名作・社会の教材の戦争や死の描写は、中身に合わせて答える
- 子ども向け（Kids）カテゴリー：選ばない（外へのリンクに保護者の確認が要るなど、別の決まりがかかる）
- サインイン：なし（審査用のアカウントは不要）

## 審査メモ（英語で入れる）

> No account is required. All learning content is bundled and works offline.
> Camera: open Menu > 教科書から単語追加, take a photo of an English textbook page, and the app recognizes the words on device. Photos never leave the device.
> The only network request is sent when the user selects words missing from the built-in dictionary and taps the request button.

## スクリーンショット

App Store Connect の iPhone の欄（6.9 インチ）に3〜5枚。Xcode のシミュレーターで 6.9 インチの iPhone を選び、⌘S で保存する。絵文字や時刻表示が実物と同じになるよう、ブラウザの画面では代用しない。

1. 入口（教科の一覧）
2. 英単語の暗記カード（意味と例文が出たところ）
3. 長文の一文を開いたところ
4. 数学の図か、理科・社会の問題の解説
5. 学習の記録
