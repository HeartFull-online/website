const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

function languageHelpers() {
  const source = fs.readFileSync('site-language-v1.js', 'utf8').replace(
    /\n\}\)\(\);\s*$/,
    '\n  globalThis.__siteLanguageTest = { normalizePath, localizedHref };\n})();\n',
  );
  const context = {
    URLSearchParams,
    window: { location: { pathname: '/', search: '' }, localStorage: { getItem() {} } },
    document: { addEventListener() {} },
  };
  context.globalThis = context;
  vm.runInNewContext(source, context);
  return context.__siteLanguageTest;
}

const { normalizePath, localizedHref } = languageHelpers();

test('language links preserve extensionless translated pages', () => {
  assert.equal(normalizePath('/promoters'), 'promoters.html');
  assert.equal(localizedHref('es', normalizePath('/promoters'), '', ''), '/es/promoters.html');
  assert.equal(normalizePath('/es/promoters'), 'promoters.html');
  assert.equal(localizedHref('en', normalizePath('/es/promoters'), '', ''), '/promoters.html');
});

test('language links preserve untranslated extensionless routes', () => {
  const pagePath = normalizePath('/compare/tinder');
  assert.equal(pagePath, 'compare/tinder');
  assert.equal(localizedHref('vi', pagePath, '#pricing', '?source=nav'), '/compare/tinder?source=nav&lang=vi#pricing');
});


test('event format language links reach static translations and preserve context', () => {
  for (const lang of ['es', 'zh', 'ar', 'vi']) {
    const page = normalizePath(`/${lang}/peacock-dating`);
    assert.equal(page, 'peacock-dating.html');
    assert.equal(localizedHref(lang, page, '#picks', '?source=app&lang=en'),
      `/${lang}/peacock-dating.html?source=app#picks`);
    assert.equal(localizedHref('en', page, '#privacy', ''), '/peacock-dating.html#privacy');
    assert.ok(fs.existsSync(`${lang}/peacock-dating.html`));
  }
});

test('Spotlight links preserve the language, query and section after renaming', () => {
  for (const lang of ['es', 'zh', 'ar', 'vi']) {
    const page = normalizePath(`/${lang}/spotlight-dating`);
    assert.equal(page, 'spotlight-dating.html');
    assert.equal(localizedHref(lang, page, '#picks', '?source=app'),
      `/${lang}/spotlight-dating.html?source=app#picks`);
    assert.ok(fs.existsSync(`${lang}/spotlight-dating.html`));
  }
});
