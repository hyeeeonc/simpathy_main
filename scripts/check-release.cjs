// Offline checks only. Never print credentials or contact S3.
const fs = require('node:fs')
const path = require('node:path')
const { loadEnvConfig } = require('@next/env')
loadEnvConfig(process.cwd(), false)
const env = process.env
const local = process.argv.includes('--local')
function check(ok, title) {
  console.log(ok ? 'PASS' : 'FAIL', title)
  if (!ok) process.exitCode = 1
}
check(process.versions.node === fs.readFileSync('.nvmrc', 'utf8').trim(), 'Node runtime')
check((env.NEXTAUTH_SECRET || '').length >= 32, 'NEXTAUTH_SECRET length')
check(!!env.DATABASE_URL && URL.canParse(env.DATABASE_URL), 'DATABASE_URL')
check(URL.canParse(env.NEXTAUTH_URL) && (local || new URL(env.NEXTAUTH_URL).protocol === 'https:'), 'NEXTAUTH_URL')
if (env.MAINTENANCE_MODE === 'true') {
  check((env.MAINTENANCE_CODE || '').length >= 16, 'Review login code')
  check(URL.canParse(env.NEXTAUTH_URL) && new URL(env.NEXTAUTH_URL).protocol === 'https:', 'HTTPS for review')
}
check(!Object.keys(env).some(key => key.startsWith('NEXT_PUBLIC_AWS_')), 'No public AWS environment variables')
check(local ? env.UPLOAD_DRIVER === 'local' :
  env.UPLOAD_DRIVER === 's3' && !!env.AWS_REGION && !!env.AWS_BUCKET_NAME, 'Storage configuration')
const root = '.next/static'
const secrets = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'MAINTENANCE_CODE', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN']
  .map(name => env[name]).filter(value => value && value.length >= 16)
const assets = fs.existsSync(root) ? fs.readdirSync(root, { recursive: true })
  .filter(file => /\.(js|map|css)$/.test(file)) : []
check(assets.length > 0 && fs.existsSync('.next/BUILD_ID'), 'Production build')
let exposed = false
for (const asset of assets) {
  const text = fs.readFileSync(path.join(root, asset), 'utf8')
  if (/(?:AKIA|ASIA)[A-Z0-9]{16}|NEXT_PUBLIC_AWS_(?:ACCESS_KEY_ID|SECRET_ACCESS_KEY)/.test(text) ||
      secrets.some(secret => text.includes(secret))) exposed = true
}
check(assets.length > 0 && !exposed, 'Client asset scan (' + assets.length + ' files)')
