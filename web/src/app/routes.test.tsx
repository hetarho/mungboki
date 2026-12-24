// @vitest-environment jsdom
// The walking route loads Leaflet, which needs a DOM as soon as it is imported.
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppShell } from './AppShell.tsx'
import { ROUTE_PATHS } from './routePaths.ts'

function renderAt(path: string): string {
  return renderToStaticMarkup(
    <StaticRouter location={path}>
      <AppShell />
    </StaticRouter>,
  )
}

const TABBED = [
  ROUTE_PATHS.home,
  ROUTE_PATHS.history,
  ROUTE_PATHS.walkDetail,
  ROUTE_PATHS.dog,
]
const FULL_SCREEN = [ROUTE_PATHS.walking, ROUTE_PATHS.walkResult, ROUTE_PATHS.dogSetup]

describe('route table', () => {
  it.each(TABBED)('%s renders a screen with the tab bar', (path) => {
    const html = renderAt(path)
    expect(html).toContain('<main')
    expect(html).toContain('<nav')
  })

  it.each(FULL_SCREEN)('%s renders a screen without the tab bar', (path) => {
    const html = renderAt(path)
    expect(html).toContain('<main')
    expect(html).not.toContain('<nav')
  })

  it('gives every route its own screen', () => {
    const titles = Object.values(ROUTE_PATHS).map((path) => /<h1[^>]*>(.*?)<\/h1>/.exec(renderAt(path))?.[1])
    expect(titles).not.toContain(undefined)
    expect(new Set(titles).size).toBe(titles.length)
  })
})
