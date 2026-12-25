// ブラウザのページを動かすプロセスの使用メモリを、自分が開いたブラウザのものだけ測る部品（requests/2026-12-24-webkit-memory-measure.json）。
//
// 前は WebKit のページを「測り始めたあとに機械で起きた WebContent の全部」で数えていた。写真を読む別のテストが同時に動くと、
// そのページ（約900MB）を拾い、自分のページは約415MB なのに 881MB と出て落ちた（2026-12-24）。
// ブラウザの本体のプロセスから、そのブラウザのページだけをたどる。
//   Chromium … ページ（renderer）は本体の子孫
//   WebKit   … ページ（WebContent）は launchd が起こすので親子ではたどれない。launchd が本体ごとに持つ一覧（launchctl print pid/本体）で引く
// 使用量はどちらも macOS の footprint の phys_footprint。RSS は実メモリに載っている分だけなので、機械のメモリが混んで
// 圧縮・退避されると小さく出る（2026-12-25、でたらめな値で400MB 埋めたページが 284MB と出て全教材監査が落ちた）。
// footprint がない機械（macOS 以外）の Chromium だけ RSS で測る。
import { execFileSync } from 'node:child_process'

const run = (command, args) => {
  try {
    return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20_000 })
  } catch {
    return '' // 調べるあいだに終わったプロセス
  }
}

export const hasFootprint = Boolean(run('which', ['footprint']).trim())

const processes = () => run('ps', ['-axo', 'pid=,ppid=,rss=,command='])
  .split('\n').map((line) => line.trim().match(/^(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean)
  .map(([, pid, ppid, rss, command]) => ({ pid: Number(pid), ppid: Number(ppid), rssMB: Number(rss) / 1024, command }))

function family(root) {
  const items = processes()
  const inside = new Set([root])
  for (let size = 0; size !== inside.size;) {
    size = inside.size
    for (const item of items) if (inside.has(item.ppid)) inside.add(item.pid)
  }
  return items.filter((item) => inside.has(item.pid))
}

function footprintMB(pid) {
  const match = run('footprint', [String(pid)]).match(/phys_footprint:\s+([\d.]+)\s*(KB|MB|GB)/)
  return match ? Number(match[1]) * { KB: 1 / 1024, MB: 1, GB: 1024 }[match[2]] : 0
}

const webkitPages = (root) => family(root)
  .filter((item) => /Playwright\.app\/Contents\/MacOS\/Playwright/.test(item.command))
  .flatMap((item) => [...run('launchctl', ['print', `pid/${item.pid}`]).matchAll(/^\s*(\d+)\s+\S+\s+com\.apple\.WebKit\.WebContent\./gm)])
  .map((match) => Number(match[1])).filter((pid) => pid > 0)

/** ブラウザを開く。pageMB() は、このブラウザのページのうち、いちばん大きいものの使用量（MB）。 */
export async function launchMeasured(engine) {
  const server = await engine.launchServer()
  const root = server.process().pid
  const browser = await engine.connect(server.wsEndpoint())
  const pageMB = engine.name() === 'webkit'
    ? () => Math.max(0, ...webkitPages(root).map(footprintMB))
    : () => Math.max(0, ...family(root).filter((item) => /--type=renderer/.test(item.command)).map((item) => (hasFootprint ? footprintMB(item.pid) : item.rssMB)))
  const close = async () => { await browser.close(); await server.close() }
  return { browser, pageMB, close }
}

/** 端末のメモリ不足の知らせを WebKit へ送る（パソコンはメモリに余裕があり、回収を急がないため）。 */
export const warnLowMemory = () => run('notifyutil', ['-p', 'org.WebKit.lowMemory'])
