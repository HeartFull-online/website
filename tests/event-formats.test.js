const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

test('legacy Peacock URLs preserve language, query and anchor when redirecting', () => {
  for (const prefix of ['', 'es/', 'zh/', 'ar/', 'vi/']) {
    const html = fs.readFileSync(`${prefix}peacock-dating.html`, 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    let destination;
    vm.runInNewContext(script, {location: {
      search: '?source=app', hash: '#privacy', replace(url) { destination = url; },
    }});
    assert.equal(destination, `/${prefix}spotlight-dating.html?source=app#privacy`);
    assert.ok(fs.existsSync(`${prefix}spotlight-dating.html`));
  }
});

test('every format guide is discoverable and all its local destinations exist', () => {
  const overview = fs.readFileSync('event-formats.html', 'utf8');
  for (const slug of ['spotlight-dating', 'speed-dating', 'social-meetup']) {
    assert.ok(overview.includes(`href="/${slug}.html"`));
    const html = fs.readFileSync(`${slug}.html`, 'utf8');
    assert.ok(html.includes('href="/event-formats.html"'));
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^\"]+)"/g)) {
      const target = href.split(/[?#]/)[0].slice(1);
      assert.ok(fs.existsSync(path.join('.', target || 'index.html')), `${slug}: ${href}`);
    }
  }
});
