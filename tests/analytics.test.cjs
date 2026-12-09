/* Node.js built-ins only. Provider requests are stubbed; no analytics traffic is generated. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'analytics.js'), 'utf8');
const project = path.basename(root);
const testToken = '0123456789abcdef0123456789abcdef';

function environment(options = {}) {
  const scripts = [];
  const navigator = {...options.navigator};
  const window = {
    location: {protocol:'https:', hostname:'kwondongha0219-dev.github.io', pathname:`/${project}/`, search:'', ...options.location},
    navigator,
    doNotTrack: options.windowDnt
  };
  const document = {
    getElementById: id => scripts.find(script => script.id === id),
    createElement: tag => {
      assert.equal(tag, 'script');
      return {
        attributes:{}, events:{},
        setAttribute(name, value) { this.attributes[name] = value; },
        addEventListener(name, callback) { this.events[name] = callback; },
        remove() { this.removed = true; }
      };
    },
    head: {appendChild(script) { if (options.appendFails) throw new Error('blocked'); scripts.push(script); }}
  };
  for (const [object, key] of [[window,'localStorage'],[window,'sessionStorage'],[document,'cookie']]) {
    Object.defineProperty(object, key, {get() { throw new Error('Analytics must not read visitor storage'); }});
  }
  document.querySelector = () => { throw new Error('Analytics must not inspect forms or profile content'); };
  const context = vm.createContext({window, document});
  const configured = source.replace(/const siteToken = '[^']*';/, `const siteToken = ${JSON.stringify(options.token ?? testToken)};`);
  return {scripts, execute: () => vm.runInContext(configured, context)};
}

test('Analytics: missing or invalid site configuration sends nothing', () => {
  for (const token of ['', 'pending', 'https://example.com/', '<script>', 'xyz'.repeat(20)]) {
    const browser = environment({token}); browser.execute(); assert.equal(browser.scripts.length, 0);
  }
});
test('Analytics: production loads one async approved provider with no route tracking', () => {
  for (const pathname of [`/${project}/`, `/${project}/index.html`]) {
    const browser = environment({location:{pathname}}); browser.execute();
    assert.equal(browser.scripts.length, 1);
    const script = browser.scripts[0];
    assert.equal(script.src, 'https://static.cloudflareinsights.com/beacon.min.js');
    assert.equal(script.async, true); assert.equal(script.type, 'module');
    assert.deepEqual(JSON.parse(script.attributes['data-cf-beacon']), {token:testToken, spa:false});
    assert.equal(script.referrerPolicy, 'strict-origin-when-cross-origin');
  }
});
test('Analytics: localhost, file previews, other hosts, sibling paths and query strings are excluded', () => {
  for (const location of [
    {protocol:'file:'}, {protocol:'http:'}, {hostname:'localhost'}, {hostname:'127.0.0.1'},
    {hostname:'kwondongha0219-dev.github.io.example.com'}, {pathname:'/another-site/'},
    {pathname:`/${project}-copy/`}, {pathname:`/${project}/privacy.html`},
    {search:'?name=Example&email=visitor%40example.com'}
  ]) {
    const browser = environment({location}); browser.execute(); assert.equal(browser.scripts.length, 0);
  }
});
test('Analytics: Global Privacy Control and Do Not Track preferences are respected', () => {
  for (const options of [{navigator:{globalPrivacyControl:true}}, {navigator:{doNotTrack:'1'}}, {navigator:{doNotTrack:'yes'}}, {windowDnt:'1'}]) {
    const browser = environment(options); browser.execute(); assert.equal(browser.scripts.length, 0);
  }
});
test('Analytics: duplicate initialization never injects a second beacon', () => {
  const browser = environment(); browser.execute(); browser.execute(); assert.equal(browser.scripts.length, 1);
});
test('Analytics: blocked scripts or DOM insertion do not break application initialization', () => {
  const blocked = environment({appendFails:true}); assert.doesNotThrow(blocked.execute);
  const browser = environment(); browser.execute();
  assert.doesNotThrow(() => browser.scripts[0].events.error());
  assert.equal(browser.scripts[0].removed, true);
});
test('Analytics: no form values, browser storage, payment state or custom user identifiers are read', () => {
  const browser = environment(); assert.doesNotThrow(browser.execute);
  assert.deepEqual(Object.keys(JSON.parse(browser.scripts[0].attributes['data-cf-beacon'])).sort(), ['spa','token']);
  assert.doesNotMatch(source, /\b(?:fetch|sendBeacon|XMLHttpRequest|localStorage|sessionStorage)\b/);
});
test('Analytics: integration and visitor privacy information are present once', () => {
  const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.equal((html.match(/src="analytics\.js"/g) || []).length, 1);
  assert.match(html, /<script src="analytics\.js" defer><\/script>/);
  assert.match(html, /href="privacy\.html"/);
  const privacy = fs.readFileSync(path.join(root,'privacy.html'),'utf8');
  assert.match(privacy, /Cloudflare Web Analytics/);
  assert.match(privacy, /not a verified count of individual people/);
  assert.doesNotMatch(privacy, /src="analytics\.js"/);
});
