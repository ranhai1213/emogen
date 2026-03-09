import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')

// 来自你指定的素材目录（相对 kacha 项目根目录）
const sourceDir = path.resolve(projectRoot, '..', 'video call 03', 'video-call', '1v1主播图片', '主播图片')
const destDir = path.resolve(projectRoot, 'public', 'covers')
const outTs = path.resolve(projectRoot, 'src', 'covers.generated.ts')

const allowedExt = new Set(['.png', '.jpg', '.jpeg', '.webp'])

function isAllowedImage(name) {
  const ext = path.extname(name).toLowerCase()
  if (!allowedExt.has(ext)) return false
  // 过滤掉类似 .DS_Store
  if (name.startsWith('.')) return false
  return true
}

async function main() {
  let entries = []
  try {
    entries = await fs.readdir(sourceDir, { withFileTypes: true })
  } catch (e) {
    // 素材目录不存在时：不要把封面列表清空。
    // 尝试使用当前 public/covers 里的历史图片来生成 COVER_URLS，保证前端仍有封面可用。
    try {
      const destEntries = await fs.readdir(destDir, { withFileTypes: true })
      const destFiles = destEntries
        .filter((d) => d.isFile())
        .map((d) => d.name)
        .filter(isAllowedImage)
        .sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true, sensitivity: 'base' }))

      const urls = destFiles.map((name) => `/covers/${name}`)
      const content =
        `// 自动生成：素材目录缺失，使用 public/covers 现有图片生成\n` +
        `export const COVER_URLS = ${JSON.stringify(urls, null, 2)} as const;\n`

      await fs.mkdir(path.dirname(outTs), { recursive: true })
      await fs.writeFile(outTs, content, 'utf8')
      console.warn(`[sync:covers] 未找到素材目录：${sourceDir}，已使用 public/covers 现有图片：${destFiles.length} 张`)
      return
    } catch (e2) {
      await fs.mkdir(path.dirname(outTs), { recursive: true })
      await fs.writeFile(
        outTs,
        `// 自动生成：未找到素材目录\nexport const COVER_URLS = [] as const;\n`,
        'utf8',
      )
      console.warn(`[sync:covers] 未找到素材目录：${sourceDir}`)
      return
    }
  }

  const files = entries
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .filter(isAllowedImage)
    .sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true, sensitivity: 'base' }))

  await fs.mkdir(destDir, { recursive: true })

  // 复制图片到 public/covers（同名覆盖，便于更新素材）
  await Promise.all(
    files.map(async (name) => {
      const from = path.join(sourceDir, name)
      const to = path.join(destDir, name)
      await fs.copyFile(from, to)
    }),
  )

  const urls = files.map((name) => `/covers/${name}`)
  const content =
    `// 自动生成：由 scripts/sync-covers.mjs 生成，请勿手动编辑\n` +
    `export const COVER_URLS = ${JSON.stringify(urls, null, 2)} as const;\n`

  await fs.writeFile(outTs, content, 'utf8')
  console.log(`[sync:covers] 同步完成：${files.length} 张封面`)
}

main().catch((e) => {
  console.error('[sync:covers] 失败：', e)
  process.exitCode = 1
})

