/**
 * The copied pages must not load pictures from other websites (they used to
 * take them from images.unsplash.com and secure.gravatar.com). An outside
 * picture can disappear without warning, and it sends each visitor's IP address
 * to that website. Copies live in public/_ffc-assets/external/.
 *
 * This reads the files rather than a browser, so it also covers pictures that
 * only load on some screen sizes or after scrolling. A fresh clone of the live
 * site brings the outside addresses back, and this test then fails.
 */
import fs from 'fs'
import path from 'path'

const PUBLIC = path.join(process.cwd(), 'public')
const IMAGE_HOSTS =
  /https?:(?:\\?\/){2}(?:[\w-]+\.)*(?:unsplash|gravatar)\.com\\?\/(?:photo-|avatar\\?\/)/g
const IMG_TAG = /<(?:img|source)\b[^>]*>/gi
const OUTSIDE_SRC = /\b(?:data-)?src(?:set)?=["'](?:https?:)?\/\/[^"']+/gi

function copiedFiles(): string[] {
  return (fs.readdirSync(PUBLIC, { recursive: true }) as string[]).filter((f) =>
    /\.(html|css)$/.test(f)
  )
}

describe('outside images', () => {
  const files = copiedFiles()

  it('finds the copied pages and stylesheets', () => {
    expect(files).toContain('index.html')
    expect(files.some((f) => f.endsWith('.css'))).toBe(true)
  })

  it('loads no picture from another website', () => {
    const found = files.flatMap((f) => {
      const text = fs.readFileSync(path.join(PUBLIC, f), 'utf8')
      const tags = (text.match(IMG_TAG) ?? []).flatMap((tag) => tag.match(OUTSIDE_SRC) ?? [])
      return [...(text.match(IMAGE_HOSTS) ?? []), ...tags].map((url) => `${f}: ${url}`)
    })
    expect(found).toEqual([])
  })

  it('has a file for every stored picture the pages use', () => {
    const missing = files.flatMap((f) => {
      const text = fs.readFileSync(path.join(PUBLIC, f), 'utf8')
      const refs = text.match(/(?:\.\.\/)+_ffc-assets\/external\/[\w.-]+/g) ?? []
      return refs.filter((ref) => !fs.existsSync(path.join(PUBLIC, path.dirname(f), ref)))
    })
    expect(missing).toEqual([])
  })
})
