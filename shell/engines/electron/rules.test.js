const test = require('node:test')
const assert = require('node:assert/strict')
const { mayLoad } = require('./rules')
const cases = require('../../contract/cases.json')

for (const want of ['open', 'block']) {
  test(`cases that must ${want}`, () => {
    for (const [kind, address] of cases[want]) assert.equal(mayLoad(kind, address, cases.sites), want === 'open', `${kind} ${address}`)
  })
}
test('an empty list opens nothing', () => {
  for (const [kind, address] of cases.open) if (kind === 'page') assert.equal(mayLoad(kind, address, []), false, address)
})
test('YouTube works when the parent puts it on the list', () => {
  for (const kind of ['page', 'frame', 'part']) assert.equal(mayLoad(kind, 'https://www.youtube.com/x', ['youtube.com']), true, kind)
})
test('test mode never opens this computer itself', () => {
  assert.equal(mayLoad('page', 'http://good.localhost:9/', ['good.localhost'], true), true)
  assert.equal(mayLoad('page', 'http://good.localhost:9/', ['good.localhost']), false)
  assert.equal(mayLoad('part', 'http://localhost:4780/api/kid', ['good.localhost'], true), false)
})
