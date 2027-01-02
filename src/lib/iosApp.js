// iPhone アプリ（Capacitor で包んだ版。docs/ios/README.md）だけの部品。
// __IOS_APP__ は `vite build --mode ios` のときだけ true（vite.config.js）。Web 版のビルドでは false になり、
// この印で分けた枝と iPhone 用の部品（@capacitor/*）はビルドから消える（tests/ios-app-build.test.mjs が確かめる）。
export const IS_IOS_APP = typeof __IOS_APP__ === 'boolean' && __IOS_APP__

// アプリの中のページの住所は capacitor://localhost なので、外へ渡す URL（QR など）には Web 版の住所を使う。
export const PUBLIC_APP_URL = 'https://nanashi8.github.io/study-app/'

/** 外の端末で開ける、アプリの入口の URL。 */
export const shareableAppUrl = (env = globalThis, ios = IS_IOS_APP) =>
  (ios ? PUBLIC_APP_URL : `${env.location.origin}${env.location.pathname}`)

async function iosPlugins() {
  if (typeof __IOS_APP__ === 'boolean' && __IOS_APP__) {
    const [files, share] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
    return { Filesystem: files.Filesystem, directory: files.Directory.Cache, encoding: files.Encoding.UTF8, Share: share.Share }
  }
  throw new Error('iPhone アプリの外では使えない')
}

/**
 * 文字のファイルを iPhone の共有画面（「ファイル」に保存・AirDrop・メールなど）へ渡す。
 * アプリの中の画面（WKWebView）では <a download> が働かないので、一時ファイルを作って渡す。
 * 本人が閉じたときは 'cancelled' を返す。渡せなかったときは例外を投げる。
 */
export async function shareTextFile(text, name, plugins = iosPlugins) {
  const { Filesystem, Share, directory, encoding } = await plugins()
  const { uri } = await Filesystem.writeFile({ path: name, data: text, directory, encoding })
  try {
    await Share.share({ files: [uri] })
    return 'shared'
  } catch (error) {
    if (/cancel/i.test(String(error?.message ?? error))) return 'cancelled'
    throw error
  }
}
