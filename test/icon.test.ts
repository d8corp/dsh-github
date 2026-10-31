/**
 * @jest-environment node
 */

/**
 * The plugin manager reads the package-root manifest icon; keep the declared
 * file present and within the size it admits as a data URL.
 */

import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const MAX_ICON_BYTES = 256 * 1024

describe('plugin icon', () => {
  it('is declared in the manifest and fits the plugin manager limit', () => {
    const root = process.cwd()
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { icon?: unknown }

    expect(manifest.icon).toBe('./icon.png')

    const stat = statSync(join(root, String(manifest.icon)))

    expect(stat.isFile()).toBe(true)
    expect(stat.size).toBeGreaterThan(0)
    expect(stat.size).toBeLessThanOrEqual(MAX_ICON_BYTES)
  })
})
