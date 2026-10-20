// Makes small WebP copies of every person/place picture for the grid cards:
//   public/img/people/caleb.jpg  ->  public/img/people/caleb-440.webp
// The full-size file is still used on the person/place page itself.
// Needs sharp, which is NOT a project dependency: run `npm i --no-save sharp` first, then
//   node scripts/make-thumbs.mjs
// Safe to re-run: it only writes files that are missing or older than the original.
// Run it again after scripts/fetch-images.mjs adds new people or places.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MAX_BYTES = 60 * 1024
const WIDTH = 440 // about 2x the widest card on screen (cards are at most ~205px wide)
let made = 0
let bytesBefore = 0
let bytesAfter = 0

for (const folder of ['people', 'places']) {
  const dir = path.join(ROOT, 'public', 'img', folder)
  for (const name of fs.readdirSync(dir)) {
    if (!/\.(jpe?g|png)$/i.test(name)) continue
    const src = path.join(dir, name)
    const out = path.join(dir, name.replace(/\.[^.]+$/, '') + `-${WIDTH}.webp`)
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue
    // Start at quality 72; fine-detail pictures that stay heavy are re-encoded a little lower.
    let buf
    for (const quality of [72, 62, 55]) {
      buf = await sharp(src).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality }).toBuffer()
      if (buf.length <= MAX_BYTES) break
    }
    fs.writeFileSync(out, buf)
    bytesBefore += fs.statSync(src).size
    bytesAfter += fs.statSync(out).size
    made++
  }
}
console.log(`made ${made} thumbnails: ${(bytesBefore / 1024).toFixed(0)} KB of originals -> ${(bytesAfter / 1024).toFixed(0)} KB`)
