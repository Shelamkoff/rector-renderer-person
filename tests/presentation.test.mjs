import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createPersonRenderer } from '@shelamkoff/rector-renderer-person'

test('a single profile exposes a readable image label and a navigable external link', t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://example.test/', pretendToBeVisual: true })
  const { document } = window
  t.after(() => window.close())
  const renderer = createPersonRenderer('reader', {})
  const render = data => renderer.render({ type: renderer.type, id: 'one', data },
    text => document.createTextNode(text), { ownerDocument: document })
  const card = render({ persons: [{
    id: 'member', avatar: '/ada.png', name: 'Ada', role: 'Editor', bio: 'Biography',
    links: [{ url: 'https://example.org/ada', type: 'Site' }],
  }] })
  assert.equal(card.querySelector('img').alt, 'Ada')
  assert.equal(card.querySelector('a').href, 'https://example.org/ada')
  assert.match(card.textContent, /Editor/)
  assert.match(card.textContent, /Biography/)
  assert.equal(card.querySelector('button'), null)
  renderer.destroy(card)
})

test('a multiline name remains formatted and provides a plain avatar label in another document', t => {
  const { window } = new JSDOM()
  t.after(() => window.close())
  const doc = window.document.implementation.createHTMLDocument('Profiles')
  const renderer = createPersonRenderer('reader', { 'renderer.person.link': 'Контакт' })
  const persons = [
    { id: 'ada', name: 'Ada<br>Lovelace', avatar: '/ada.png', links: [{ url: 'mailto:ada@example.org' }] },
    { id: 'grace', name: 'Grace', links: [] },
  ]
  const output = renderer.render({ type: 'person', id: 'team', data: { persons } }, html => {
    const template = doc.createElement('template')
    template.innerHTML = html
    return template.content
  }, { ownerDocument: doc })
  assert.equal(output.querySelector('img').alt, 'Ada Lovelace')
  assert.equal(output.querySelectorAll('br').length, 1)
  assert.equal(output.querySelector('a').title, 'Контакт')
  assert.equal(output.querySelector('a').target, '')
  assert.ok(output.textContent.endsWith('Grace'))
  renderer.destroy(output)
})
