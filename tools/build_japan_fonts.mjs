// Writes video/src/japan/fonts.ts: loads M PLUS Rounded 1c (weights 500 and
// 800) for the Japan edit, but only the @fontsource chunks that hold a
// character the edit's code actually uses, so a render fetches a few small
// files instead of the whole Japanese font.
//
//   node tools/build_japan_fonts.mjs
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = 'video/src/japan'
const pkg = 'video/node_modules/@fontsource/m-plus-rounded-1c'
const weights = ['500', '800']

const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(tsx?|json)$/.test(name) && name !== 'fonts.ts') files.push(p)
  }
}
walk(root)
const used = new Set()
for (const f of files) {
  for (const ch of readFileSync(f, 'utf8')) used.add(ch.codePointAt(0))
}
for (let c = 0x20; c < 0x7f; c++) used.add(c)

const parse = (range) => range.split(',').map((r) => {
  const [a, b] = r.trim().replace(/^U\+/i, '').split('-')
  return [parseInt(a, 16), parseInt(b ?? a, 16)]
})
const lines = [
  '// Written by tools/build_japan_fonts.mjs. Do not edit.',
  'import { loadFont } from "@remotion/fonts";',
]
const loads = []
let n = 0
for (const w of weights) {
  const css = readFileSync(join(pkg, `${w}.css`), 'utf8')
  for (const block of css.split('@font-face').slice(1)) {
    const file = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1]
    const range = block.match(/unicode-range:\s*([^;]+);/)[1]
    const spans = parse(range)
    const hit = [...used].some((c) => spans.some(([a, b]) => c >= a && c <= b))
    if (!hit) continue
    const id = `f${n++}`
    lines.push(`import ${id} from "@fontsource/m-plus-rounded-1c/files/${file}";`)
    loads.push(`loadFont({ family: "M PLUS Rounded 1c", url: ${id}, weight: "${w}", unicodeRange: "${range.trim()}" });`)
  }
}
lines.push('import hand from "@fontsource/homemade-apple/files/homemade-apple-latin-400-normal.woff2";', '')
lines.push(...loads)
lines.push('loadFont({ family: "Homemade Apple", url: hand, weight: "400" });', '')
writeFileSync(join(root, 'fonts.ts'), lines.join('\n'))
console.log(`${n} font chunks for ${used.size} characters`)
