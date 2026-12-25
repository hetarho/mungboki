// Preview server for the Yammy run mb7k2q9x: the planning briefs and the seven candidate apps
// behind one address. Each candidate is built unchanged from its saved commit; a cookie says
// which build the app paths serve. Run from the repository root: node docs/yammy-mb7k2q9x/serve.mjs
import { spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, symlinkSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const CANDIDATES = {
  1: '9e7674c673fb390748b456c1334f7453518ab6dc',
  2: '0d5dd0e6072d77fd574e1271d11a98f0e369e775',
  3: '4bd4c72a41dc1449e31143bef9dd29e4dde4d727',
  4: '024f19ae1071082e58b1b92cf0b9e6a3ca25888a',
  5: '67e93ce557ea994cd1926a7f00dbfcb0deb67de7',
  6: '749eef878a212d23d358f63868ea6533b54782a0',
  7: '15e6a94ef174a67684de260c8ad1d3e15f4197ee',
}
const NAMES = {
  1: '멍보', 2: '강아지 일기', 3: '우리 강아지 영역', 4: '오늘의 소원',
  5: '걸음새', 6: '멍보 + 보호자 걸음 비교', 7: '지난주 편지',
}
const COOKIE = 'mbc'
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.map': 'application/json',
}

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const work = mkdtempSync(join(tmpdir(), 'mungboki-preview-'))
/** pending | building | ready | failed, per candidate. */
const state = Object.fromEntries(Object.keys(CANDIDATES).map((id) => [id, 'pending']))
const distOf = (id) => join(work, id, 'web', 'dist')

function run(command, args, cwd) {
  return new Promise((done) => {
    const child = spawn(command, args, { cwd, stdio: ['ignore', 'inherit', 'inherit'] })
    child.on('error', () => done(false))
    child.on('close', (code) => done(code === 0))
  })
}

async function buildAll() {
  const modules = join(root, 'web', 'node_modules')
  if (!existsSync(join(modules, '.bin', 'vite'))) {
    const installed = await run('npm', ['--prefix', 'web', 'ci', '--no-audit', '--no-fund'], root)
    if (!installed) {
      for (const id of Object.keys(CANDIDATES)) state[id] = 'failed'
      return
    }
  }
  for (const [id, sha] of Object.entries(CANDIDATES)) {
    state[id] = 'building'
    const target = join(work, id)
    mkdirSync(target, { recursive: true })
    const extracted = await run('sh', ['-c', 'git archive "$1" web | tar -x -C "$2"', 'sh', sha, target], root)
    if (extracted) symlinkSync(modules, join(target, 'web', 'node_modules'), 'dir')
    const built = extracted && (await run('npm', ['run', 'build'], join(target, 'web')))
    state[id] = built && existsSync(join(distOf(id), 'index.html')) ? 'ready' : 'failed'
    console.log(`candidate ${id}: ${state[id]}`)
  }
}

function cookieOf(request) {
  const found = (request.headers.cookie ?? '').split(';').map((part) => part.trim().split('='))
    .find(([name]) => name === COOKIE)
  return found && CANDIDATES[found[1]] ? found[1] : null
}

function send(response, status, type, body, headers = {}) {
  response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', ...headers })
  response.end(body)
}

function sendFile(response, file, cache) {
  response.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': cache,
  })
  createReadStream(file).pipe(response)
}

/** A file inside `base`, or null: never a path that climbs out of it. */
function fileIn(base, path) {
  const file = normalize(join(base, path))
  if (!file.startsWith(base + '/')) return null
  return existsSync(file) && statSync(file).isFile() ? file : null
}

function waitPage(id) {
  const failed = state[id] === 'failed'
  const text = failed
    ? `후보 ${id}번을 빌드하지 못했습니다.`
    : `후보 ${id}번 화면을 준비하고 있습니다. 잠시 뒤 자동으로 열립니다.`
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${
    failed ? '' : '<meta http-equiv="refresh" content="4">'
  }<title>멍보기 후보 ${id}번</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#efece7;color:#3b2a20;font:16px/1.6 system-ui,sans-serif"><p style="padding:24px;text-align:center">${text}<br><a href="/plan" style="color:inherit">기획서로 돌아가기</a></p></body></html>`
}

/** The candidate's own page plus a small marker that says which candidate is on screen. */
function appPage(id) {
  const html = readFileSync(join(distOf(id), 'index.html'), 'utf8')
  const marker = `<a href="/seed.html" title="${NAMES[id]}" style="position:fixed;top:6px;right:6px;z-index:2147483647;font:12px/1.4 system-ui,sans-serif;background:#3b2a20;color:#f8f6f2;padding:3px 10px;border-radius:999px;text-decoration:none;opacity:.88">후보 ${id}번 · 바꾸기</a>`
  return html.replace('</body>', `${marker}</body>`)
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://preview')
  const path = decodeURIComponent(url.pathname)

  if (path === '/plan' || path === '/plan/') return sendFile(response, join(here, 'index.html'), 'no-store')
  if (path === '/seed.html') return sendFile(response, join(here, 'seed.html'), 'no-store')
  if (path === '/status.json') return send(response, 200, TYPES['.json'], JSON.stringify(state))

  const picked = /^\/c\/(\d)$/.exec(path)
  if (picked) {
    if (!CANDIDATES[picked[1]]) return send(response, 404, TYPES['.html'], '없는 후보입니다.')
    return send(response, 302, TYPES['.html'], '', {
      'Set-Cookie': `${COOKIE}=${picked[1]}; Path=/; Max-Age=604800; SameSite=Lax; Secure`,
      Location: '/seed.html',
    })
  }

  const id = cookieOf(request)
  if (!id) return send(response, 302, TYPES['.html'], '', { Location: '/plan' })
  if (state[id] !== 'ready') return send(response, 200, TYPES['.html'], waitPage(id))

  if (path !== '/' && extname(path) !== '') {
    // Hashed assets are looked up in every build, so a tab opened for another candidate keeps working.
    const builds = [id, ...Object.keys(CANDIDATES).filter((other) => other !== id && state[other] === 'ready')]
    for (const build of builds) {
      const file = fileIn(distOf(build), path)
      if (file) return sendFile(response, file, path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-store')
    }
    return send(response, 404, 'text/plain; charset=utf-8', 'Not found')
  }
  return send(response, 200, TYPES['.html'], appPage(id))
})

server.listen(Number(process.env.PORT) || 4173, '127.0.0.1', () => {
  console.log(`preview on 127.0.0.1:${server.address().port}, builds in ${work}`)
  void buildAll()
})
