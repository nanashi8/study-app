// iPhone アプリ（docs/ios/README.md）の差し替え・Xcode プロジェクト・提出の資料を確かめる。依頼 requests/2027-01-02-iphone-app.json。
// ビルドの中身と、通信なしで動くことは tests/ios-app-build.test.mjs。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { IS_IOS_APP, PUBLIC_APP_URL, shareTextFile, shareableAppUrl } from '../src/lib/iosApp.js'

const ROOT = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8')

// ブラウザの機能・住所・外部とのつながりを使うファイルの全部と、iPhone アプリの中での扱い。
const swapped = (reason) => ({ swapped: true, reason })
const same = (reason) => ({ swapped: false, reason })
const BROWSER_PARTS = {
  'src/App.jsx': same('住所の #code= を読むだけ。アプリの中では付かない'),
  'src/components/CustomCardPhoto.jsx': same('カメラ・写真を選ぶ部品（PhotoOcrPicker）を使うだけ'),
  'src/components/PhotoOcrPicker.jsx': same('カメラと写真を選ぶ欄。Info.plist にカメラの説明がある。写真の見本はアプリの中の URL'),
  'src/components/ProgressBackup.jsx': swapped('QR の URL は Web 版の住所。ダウンロードのボタンは出さない'),
  'src/components/SpeechSettings.jsx': swapped('メニューの下にプライバシーポリシーとサポートを出す（外のページは Safari で開く）'),
  'src/lib/appRecovery.js': same('同じ画面を読み込み直すだけ。アプリの中の index.html が開く'),
  'src/lib/appUpdate.js': same('src/main.jsx が iPhone アプリでは呼ばない'),
  'src/lib/catalogWarmup.js': same('通信量の節約の設定を見るだけ。iPhone にはなく、いつも先読みする'),
  'src/lib/cloudSync.js': same('ログインした人だけが使う。iPhone アプリにはログインがない'),
  'src/lib/firebase.js': swapped('認証の部品を動かさない'),
  'src/lib/firebaseConfig.js': same('単語のリクエストの送り先'),
  'src/lib/iosApp.js': swapped('差し替えの部品'),
  'src/lib/ocrEngine.js': same('モデルの場所。アプリの中の ocr-models/ を読む'),
  'src/lib/ocrPage.js': same('アプリの中のページどうしの移動'),
  'src/lib/ocrPageBridge.js': same('アプリの中のページどうしの移動'),
  'src/lib/progressFile.js': swapped('記録の保存は iPhone の共有画面'),
  'src/lib/safeArea.js': same('ホーム画面アプリかを見るだけ。アプリの中では端末の余白の実測値（env）をそのまま使う'),
  'src/lib/wordRequests.js': same('利用者が選んで送る単語のリクエスト。プライバシーの申告に書いてある'),
  'src/main.jsx': swapped('新しい版の見張りを止め、起動に失敗したときの文を変える'),
  'src/screens/CustomWords.jsx': swapped('CSV・JSON の書き出しは iPhone の共有画面'),
  'src/screens/Progress.jsx': same('ファイルを選ぶ欄と、住所の #code= を読む所'),
  'src/store/useAuth.js': same('認証の部品がなければ、判定を待たずに始める'),
}
const BROWSER_USE = /\blocation\.(?:href|origin|pathname|hash|reload|replace|search)|\bnavigator\b|\.download\b|window\.(?:open|print)|serviceWorker|createObjectURL|type="file"|target="_blank"|https?:\/\/(?!www\.w3\.org)|['"]firebase\//

function sourceFiles(dir) {
  return readdirSync(new URL(dir, ROOT), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}${entry.name}`
    if (entry.isDirectory()) return path === 'src/data' ? [] : sourceFiles(`${path}/`)
    return /\.jsx?$/.test(entry.name) ? [path] : []
  })
}
const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*(?:\/\/|\*).*$/gm, '').replace(/\s\/\/ .*$/gm, '')

test('ブラウザの機能・住所・外部とのつながりを使う全ファイルに、iPhone アプリの中での扱いが決まっている', () => {
  const found = sourceFiles('src/').filter((file) => BROWSER_USE.test(withoutComments(read(file))))
  assert.deepEqual(found.filter((file) => !BROWSER_PARTS[file]), [], '扱いを決めていないファイル（BROWSER_PARTS に足し、要れば src/lib/iosApp.js で分ける）')
  for (const [file, { swapped: isSwapped }] of Object.entries(BROWSER_PARTS)) {
    assert.ok(existsSync(new URL(file, ROOT)), `${file} がない`)
    assert.equal(/IS_IOS_APP/.test(read(file)), isSwapped, `${file} の差し替え`)
  }
})

test('Node と Web 版では iPhone アプリの印が付かず、外へ渡す URL は今までどおり', () => {
  assert.equal(IS_IOS_APP, false)
  const env = { location: { origin: 'https://example.com', pathname: '/study-app/' } }
  assert.equal(shareableAppUrl(env), 'https://example.com/study-app/')
  assert.equal(shareableAppUrl({ location: { origin: 'capacitor://localhost', pathname: '/' } }, true), PUBLIC_APP_URL)
  assert.ok(read('index.html').includes(`<link rel="canonical" href="${PUBLIC_APP_URL}" />`))
})

test('ファイルは一時フォルダに書いてから共有画面へ渡し、閉じた・失敗したを見分ける', async () => {
  const calls = []
  const plugins = (share) => async () => ({
    directory: 'CACHE',
    encoding: 'utf8',
    Filesystem: { writeFile: async (options) => { calls.push(options); return { uri: 'file:///cache/a.txt' } } },
    Share: { share: async (options) => { calls.push(options); return share() } },
  })
  assert.equal(await shareTextFile('中身', '記録.txt', plugins(() => ({}))), 'shared')
  assert.deepEqual(calls, [{ path: '記録.txt', data: '中身', directory: 'CACHE', encoding: 'utf8' }, { files: ['file:///cache/a.txt'] }])
  assert.equal(await shareTextFile('中身', '記録.txt', plugins(() => { throw new Error('Share canceled') })), 'cancelled')
  await assert.rejects(shareTextFile('中身', '記録.txt', plugins(() => { throw new Error('Error sharing item') })), /Error sharing item/)
  await assert.rejects(shareTextFile('中身', '記録.txt'), /iPhone アプリの外/)
})

const plist = (path) => read(path).replace(/\s+/g, ' ')
const project = read('ios/App/App.xcodeproj/project.pbxproj')
const config = JSON.parse(read('capacitor.config.json'))

test('Xcode プロジェクトに、App Store への提出に要る設定がそろっている', () => {
  const info = plist('ios/App/App/Info.plist')
  assert.equal(config.appName, 'スタディアプリ')
  assert.equal(config.webDir, 'dist-ios')
  assert.ok(info.includes(`<key>CFBundleDisplayName</key> <string>${config.appName}</string>`))
  assert.match(info, /<key>CFBundleDevelopmentRegion<\/key> <string>ja<\/string>/)
  assert.match(info, /<key>NSCameraUsageDescription<\/key> <string>[^<]{20,}<\/string>/)
  assert.match(info, /<key>ITSAppUsesNonExemptEncryption<\/key> <false\/>/)
  // アプリは明るい画面だけなので、端末がダークモードでも時刻の文字を暗い色にする。
  assert.match(info, /<key>UIUserInterfaceStyle<\/key> <string>Light<\/string>/)
  assert.deepEqual([...project.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/g)].map(([, id]) => id), [config.appId, config.appId])
  assert.deepEqual([...project.matchAll(/TARGETED_DEVICE_FAMILY = ([^;]+);/g)].map(([, family]) => family), ['1', '1'], 'iPhone 専用')
  assert.match(read('ios/App/App/AppDelegate.swift'), /setCategory\(\.playback/)
})

test('プロジェクトの番号は重ならず、使うファイルが全部ある', () => {
  const ids = [...project.matchAll(/^\t\t([0-9A-F]{24}) (?:\/\*.*?\*\/ )?= \{/gm)].map(([, id]) => id)
  assert.equal(new Set(ids).size, ids.length)
  for (const [id] of project.matchAll(/\b[0-9A-F]{24}\b/g)) assert.ok(ids.includes(id), `${id} の定義がない`)
  // npm run ios:build が作るもの。
  const generated = new Set(['public', 'capacitor.config.json', 'config.xml'])
  for (const [, path] of project.matchAll(/isa = PBXFileReference;[^}]*?\bpath = ([^;]+);/g)) {
    if (path === 'App.app' || generated.has(path)) continue
    assert.ok(existsSync(new URL(`ios/App/App/${path}`, ROOT)), path)
  }
  assert.match(project, /PrivacyInfo\.xcprivacy in Resources \*\/,/)
})

test('プライバシーの申告・ポリシー・提出資料が同じことを言い、実際に送るものと合う', () => {
  const manifest = plist('ios/App/App/PrivacyInfo.xcprivacy')
  assert.match(manifest, /<key>NSPrivacyTracking<\/key> <false\/>/)
  assert.deepEqual([...manifest.matchAll(/<string>NSPrivacyCollectedDataType([A-Z]\w+)<\/string>/g)].map(([, type]) => type), ['OtherUserContent', 'PurposeAppFunctionality'])
  assert.match(manifest, /NSPrivacyAccessedAPICategoryFileTimestamp.*C617\.1/)
  assert.match(read('docs/ios/app-store.md'), /その他のユーザコンテンツ/)
  // 送る項目（src/lib/wordRequests.js）が増えたら、ポリシーと申告を見直す。
  assert.match(read('src/lib/wordRequests.js'), /set\(ref\(db, `\$\{COL\}\/\$\{word\}`\), \{ word, q, ts: serverTimestamp\(\), source \}\)/)
  const policy = read('public/privacy.html')
  for (const said of ['選んだ英単語', '送った時刻', '写真の読み取りから送ったことを示す印', 'iPhone の中だけで読み取ります', '広告を出しません']) assert.ok(policy.includes(said), said)
})

// PNG の幅・高さ・色の種類（2＝透明なし、6＝透明あり）。
function png(path) {
  const bytes = readFileSync(new URL(`ios/App/App/Assets.xcassets/${path}`, ROOT))
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[25]]
}
test('アイコンは透明のない 1024px、起動画面の絵は3つの大きさがそろう', () => {
  assert.deepEqual(png('AppIcon.appiconset/AppIcon.png'), [1024, 1024, 2])
  const images = JSON.parse(read('ios/App/App/Assets.xcassets/Splash.imageset/Contents.json')).images
  assert.deepEqual(images.map(({ filename }) => png(`Splash.imageset/${filename}`)), [[128, 128, 6], [256, 256, 6], [384, 384, 6]])
})

test('提出の資料が App Store Connect の必須の項目と字数に収まり、手順書のコマンドがある', () => {
  const store = read('docs/ios/app-store.md')
  const cell = (name) => store.match(new RegExp(`^\\| ${name}[^|]*\\| ([^|]+) \\|$`, 'm'))?.[1]
  assert.equal(cell('名前'), config.appName)
  assert.ok(cell('サブタイトル').length <= 30)
  assert.equal(cell('プライバシーポリシー URL'), `${PUBLIC_APP_URL}privacy.html`)
  assert.equal(cell('サポート URL'), `${PUBLIC_APP_URL}support.html`)
  for (const name of ['主カテゴリー', '価格', '著作権']) assert.ok(cell(name), name)
  assert.ok(store.match(/^\*\*キーワード（100字まで）\*\*：(.+)$/m)[1].length <= 100)
  for (const heading of ['説明文', 'App のプライバシー', 'そのほかの申告', '審査メモ', 'スクリーンショット']) assert.ok(store.includes(`## ${heading}`), heading)
  for (const page of ['privacy.html', 'support.html']) assert.ok(existsSync(new URL(`public/${page}`, ROOT)), page)
  const scripts = JSON.parse(read('package.json')).scripts
  const used = new Set([...read('docs/ios/README.md').matchAll(/npm run (ios:[\w-]+)/g)].map(([, name]) => name))
  assert.deepEqual([...used].sort(), ['ios:build', 'ios:check-release', 'ios:open'])
  for (const name of used) assert.ok(scripts[name], name)
})
