#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const USAGE = 'usage: npm run release [patch|minor|major] [--dry-run] [--no-push]'

const [rawType = 'patch', ...flags] = process.argv.slice(2)
const type = rawType.startsWith('--') ? 'patch' : rawType
const dryRun = flags.includes('--dry-run')
const noPush = flags.includes('--no-push')

if (!['patch', 'minor', 'major'].includes(type)) {
  console.error(USAGE)
  process.exit(1)
}

const bump = (version, type) => {
  const [major, minor, patch] = version.split('.').map(Number)
  if (type === 'major') return `${major + 1}.0.0`
  if (type === 'minor') return `${major}.${minor + 1}.0`
  return `${major}.${minor}.${patch + 1}`
}

const run = (command, args) => execFileSync(command, args, { stdio: 'inherit' })
const git = (...args) => run('git', args)
const gitOutput = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()

const appPath = 'app.json'
const app = JSON.parse(readFileSync(appPath, 'utf8'))
const current = app.expo.version
const next = bump(current, type)
const tag = `v${next}`

if (gitOutput('status', '--porcelain') !== '') {
  console.error('working tree is not clean; commit or stash your changes first')
  process.exit(1)
}
if (gitOutput('tag', '--list', tag) !== '') {
  console.error(`tag ${tag} already exists`)
  process.exit(1)
}

console.log(`version ${current} -> ${next}`)
if (dryRun) process.exit(0)

run('npm', ['test'])
run('npx', ['tsc', '--noEmit'])

// npm keeps package.json and package-lock.json in sync; app.json is the app's version.
run('npm', ['version', next, '--no-git-tag-version'])
app.expo.version = next
writeFileSync(appPath, `${JSON.stringify(app, null, 2)}\n`)

git('add', 'app.json', 'package.json', 'package-lock.json')
git('commit', '-m', `chore: bump version to ${next}`)
git('tag', '-a', tag, '-m', `chore: release ${tag}`)

if (noPush) {
  console.log(`committed and tagged ${tag}; push with: git push origin HEAD ${tag}`)
  process.exit(0)
}

git('push', 'origin', 'HEAD')
git('push', 'origin', tag)
console.log(`${tag} pushed: CI builds the APK, publishes the OTA update, creates the release and syncs the landing`)
