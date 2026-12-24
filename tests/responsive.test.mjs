import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createPersonRenderer } from '@shelamkoff/rector-renderer-person'

test('switching between a list and a carousel preserves link focus and cancels pending layout on destroy', { timeout: 5000 }, async t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://reader.test/', pretendToBeVisual: true })
  const { document } = window
  // The carousel validates the browser's native HTMLElement brand.
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement')
  Object.defineProperty(globalThis, 'HTMLElement', { value: window.HTMLElement, configurable: true })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'HTMLElement', previous)
    else delete globalThis.HTMLElement
  })
  let width = 1200
  const observers = new Map()
  window.ResizeObserver = class {
    constructor(callback) { this.callback = callback }
    observe(element) { observers.set(element, this.callback) }
    unobserve(element) { observers.delete(element) }
    disconnect() {
      for (const [element, callback] of observers) if (callback === this.callback) observers.delete(element)
    }
  }
  const renderer = createPersonRenderer('reader', {})
  const persons = ['Ada', 'Jane'].map(name => ({
    id: name, name, role: 'Writer', bio: '', links: [{ url: 'https://profile.test/' + name }],
  }))
  const output = renderer.render({ type: renderer.type, id: 'authors', data: { persons } },
    text => document.createTextNode(text), { ownerDocument: document })
  t.after(() => { renderer.destroy(output); window.close() })
  document.querySelector('main').append(output)
  const [[container, notify]] = observers
  Object.defineProperty(container, 'offsetWidth', { get: () => width })
  const resize = async size => {
    width = size
    notify([{ target: container, contentRect: { width } }])
    await new Promise(resolve => window.requestAnimationFrame(resolve))
  }
  const link = output.querySelector('a')
  link.focus()
  await resize(300)
  assert.ok(output.querySelector('[aria-label="Next person"]'))
  assert.equal(document.activeElement, link)
  await resize(1200)
  assert.equal(output.querySelector('[aria-label="Next person"]'), null)
  assert.equal(output.querySelector('a'), link)
  assert.equal(document.activeElement, link)
  notify([])
  renderer.destroy(output)
  await resize(300)
  assert.equal(output.querySelector('button'), null)
  assert.equal(observers.has(container), false)
})
