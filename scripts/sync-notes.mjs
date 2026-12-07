#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT_DIR = path.resolve(import.meta.dirname, '..')
const SOURCE_DIR = path.resolve(process.env.SOURCE_DIR || path.join(ROOT_DIR, '.sync-source'))
const DOCS_DIR = path.join(ROOT_DIR, 'docs')

const IGNORED_DIRS = new Set(['.git', '.obsidian', '.trash', 'node_modules', 'PDF'])
const ASSET_DIRS = new Set(['assets', '图片'])

function isPublishDisabled(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match)
    return false
  return /^publish:\s*(?:false|"false"|'false')\s*$/m.test(match[1])
}

function walkFiles(dir, baseDir = dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name))
      continue
    const fullPath = path.join(dir, entry.name)
    const relPath = path.relative(baseDir, fullPath)
    if (entry.isDirectory()) {
      walkFiles(fullPath, baseDir, results)
    }
    else if (entry.isFile()) {
      results.push({ fullPath, relPath })
    }
  }
  return results
}

function cleanDocsKeepingIndex() {
  if (!fs.existsSync(DOCS_DIR)) {
    fs.mkdirSync(DOCS_DIR, { recursive: true })
    return
  }
  for (const entry of fs.readdirSync(DOCS_DIR)) {
    if (entry === 'index.md')
      continue
    fs.rmSync(path.join(DOCS_DIR, entry), { recursive: true, force: true })
  }
}

if (!fs.existsSync(SOURCE_DIR)) {
  console.error(`Source directory not found: ${SOURCE_DIR}`)
  process.exit(1)
}

cleanDocsKeepingIndex()

const files = walkFiles(SOURCE_DIR)
let publishedCount = 0
let assetCount = 0

for (const { fullPath, relPath } of files) {
  const topDir = relPath.split(path.sep)[0]

  if (ASSET_DIRS.has(topDir)) {
    const targetRelPath = relPath.replace(/\.md\.md$/i, '.md')
  const dest = path.join(DOCS_DIR, targetRelPath)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(fullPath, dest)
    assetCount++
    continue
  }

  if (!relPath.endsWith('.md'))
    continue

  const content = fs.readFileSync(fullPath, 'utf8')
  if (isPublishDisabled(content))
    continue

  const targetRelPath = relPath.replace(/\.md\.md$/i, '.md')
  const dest = path.join(DOCS_DIR, targetRelPath)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, content, 'utf8')
  publishedCount++
}

console.log(`Synced ${publishedCount} published note(s) and ${assetCount} asset(s) from ${SOURCE_DIR} -> ${DOCS_DIR}`)
