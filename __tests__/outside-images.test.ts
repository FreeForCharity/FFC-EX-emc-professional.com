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
const STORED_PICTURE =
  /(?:((?:\.\.\/)+)|https:(?:\\?\/){2}emc-professional\.com\\?\/)_ffc-assets\\?\/external\\?\/([\w.-]+)/g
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

  // Pages use relative paths ("../_ffc-assets/external/x.webp"). The author
  // page's structured data needs a full address on the site's own domain, which
  // is JSON-escaped there ("https:\/\/emc-professional.com\/_ffc-assets\/...").
  it('has a file for every stored picture the pages use', () => {
    const refs = files.flatMap((f) => {
      const text = fs.readFileSync(path.join(PUBLIC, f), 'utf8')
      return [...text.matchAll(STORED_PICTURE)].map(([ref, up, name]) => ({
        ref: `${f}: ${ref}`,
        absolute: up === undefined,
        file: up
          ? path.join(PUBLIC, path.dirname(f), up, '_ffc-assets', 'external', name)
          : path.join(PUBLIC, '_ffc-assets', 'external', name),
      }))
    })
    expect(refs.some((r) => r.absolute)).toBe(true)
    expect(refs.filter((r) => !fs.existsSync(r.file)).map((r) => r.ref)).toEqual([])
  })
})
