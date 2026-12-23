const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../src/checker.js');
const sample = (n) => fs.readFileSync(path.join(__dirname, '../samples', n), 'utf8');
const only = (html) => C.check('<p>x</p>' + html).items;

test('newsletter: finds both pixels, keeps the divider and logo out', () => {
  const r = C.check(sample('newsletter.html'));
  assert.deepEqual(r.counts, { pixel: 2, possible: 1, personalised: 0 });
  assert.deepEqual(r.items.filter((i) => i.status === 'pixel').map((i) => i.host).sort(),
    ['stats.partenaire.example', 'u123.ct.sendgrid.example']);
  assert.match(r.items.find((i) => i.status === 'possible').url, /spacer/);
  assert.equal(r.unsubscribeLink, true);
  assert.equal(r.pixelChoiceLink, false);
  assert.deepEqual(r.links, { total: 2, personalised: 2 });
});

test('an email without a pixel reports none', () => {
  const r = C.check(sample('no-pixel.html'));
  assert.equal(r.items.length, 0);
  assert.equal(r.links.personalised, 0);
});

test('ways of hiding an image', () => {
  const src = 'src="https://t.example/o/abcdef0123456789abcdef0123456789"';
  for (const how of ['width=1 height=1', "width='0' height='0'", 'style="width:1px;height:1px"', 'style="display:none"',
    'style="visibility:hidden"', 'style="opacity:0"', 'hidden', 'style="max-height:0px;overflow:hidden"', 'height="1"']) {
    const items = only(`<img ${src} ${how}>`);
    assert.equal(items.length, 1, how);
    assert.equal(items[0].status, 'pixel', how);
  }
});

test('a hidden parent hides the image, a closed one does not', () => {
  assert.equal(only('<div style="display:none"><b>a<br></b><img src="https://t.example/open/1"></div>')[0].status, 'pixel');
  assert.equal(only('<div style="display:none">preheader</div><img src="https://t.example/a.png" width="600">').length, 0);
});

test('visible image with a personal URL is reported separately', () => {
  assert.equal(only('<img width="600" height="200" src="https://img.example/live.png?email=someone%40mail.example">')[0].status, 'personalised');
});

test('background images and Outlook-only blocks are read', () => {
  assert.equal(only('<td background="https://t.example/wf/open?upn=abc">')[0].status, 'pixel');
  assert.equal(only('<style>.x{background:url("https://t.example/wf/open?upn=abc")}</style>')[0].source, 'css');
  const mso = only('<!--[if mso]><img width="1" height="1" src="https://t.example/open/1"><![endif]-->');
  assert.equal(mso[0].outlookOnly, true);
  assert.equal(only('<!--[if !mso]><!--><img width="1" height="1" src="https://t.example/open/1"><!--<![endif]-->').length, 1);
});

test('ordinary comments and embedded images are ignored', () => {
  assert.equal(only('<!-- <img width="1" height="1" src="https://t.example/open/1"> -->').length, 0);
  assert.equal(only('<img width="1" height="1" src="data:image/gif;base64,R0lGOD">').length, 0);
  assert.equal(only('<img width="1" height="1" src="cid:abc@x">').length, 0);
});

test('file names are not mistaken for identifiers', () => {
  assert.equal(C.identifierIn('https://i.example/summer-campaign-hero-banner-desktop-2026.jpg'), null);
  assert.equal(C.identifierIn('https://i.example/a.gif?id=abcdef0123456789abcdef0123456789'), 'identifier');
  assert.equal(C.identifierIn('https://i.example/a.gif?x=a.b%40mail.example'), 'email');
});

test('raw messages: quoted-printable, base64 and nested multipart', () => {
  const html = '<p>é</p><img width="1" height="1" src="https://t.example/wf/open?upn=abc">';
  const qp = 'Subject: t\r\nList-Unsubscribe: <https://x.example>\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="A"\r\n\r\n' +
    '--A\r\nContent-Type: multipart/alternative;\r\n boundary=B\r\n\r\n--B\r\nContent-Type: text/plain\r\n\r\nhi\r\n' +
    '--B\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n' +
    '<p>=C3=A9</p><img width=3D"1" height=3D"1" src=3D"https://t.exam=\r\nple/wf/open?upn=3Dabc">\r\n--B--\r\n--A--\r\n';
  assert.equal(C.readInput(qp).html.trim(), html);
  const r = C.check(qp);
  assert.equal(r.counts.pixel, 1);
  assert.equal(r.unsubscribeHeader, true);
  const b64 = 'MIME-Version: 1.0\nContent-Type: text/html; charset=utf-8\nContent-Transfer-Encoding: base64\n\n' +
    Buffer.from(html).toString('base64');
  assert.equal(C.readInput(b64).html, html);
  assert.equal(C.check('MIME-Version: 1.0\nContent-Type: text/plain\n\nhello').error, 'no_html');
  assert.equal(C.check('just words').error, 'no_html');
});

test('masked URLs hide identifiers', () => {
  const m = C.maskUrl('https://t.example/o/abcdef0123456789abcdef0123456789/a.gif?email=me%40mail.example');
  assert.equal(m, 'https://t.example/o/abc***/a.gif?email=***');
});

test('CNIL rules: verdict per purpose', () => {
  const v = (purposes, emailType, minimised) => C.assess({ purposes, emailType, minimised }).overall;
  for (const p of ['campaign', 'profiling', 'fraud']) for (const t of C.EMAIL_TYPES) assert.equal(v([p], t, 'yes'), 'consent');
  assert.equal(v(['deliverability'], 'transactional', 'yes'), 'exempt');
  assert.equal(v(['deliverability'], 'marketing_consent', 'yes'), 'exempt');
  assert.equal(v(['deliverability'], 'marketing_consent', 'no'), 'consent');
  assert.equal(v(['deliverability'], 'marketing_consent'), 'depends');
  assert.equal(v(['deliverability'], 'marketing_similar', 'yes'), 'consent');
  assert.equal(v(['deliverability'], 'cart', 'yes'), 'consent');
  assert.equal(v(['deliverability'], 'unknown', 'yes'), 'depends');
  assert.equal(v(['authentication'], 'authentication'), 'exempt');
  assert.equal(v(['authentication'], 'marketing_consent'), 'consent');
  assert.equal(v([], 'transactional'), 'unstated');
  // A mixed pixel is never exempt as a whole.
  assert.equal(v(['deliverability', 'campaign'], 'transactional', 'yes'), 'consent');
});

test('CNIL rules: totals and legally required messages', () => {
  const v = (purposes, emailType, minimised) => C.assess({ purposes, emailType, minimised }).overall;
  assert.equal(v(['stats'], 'marketing_consent'), 'consent');
  assert.equal(v(['legal'], 'transactional', 'yes'), 'exempt');
  assert.equal(v(['legal'], 'transactional', 'no'), 'consent');
  assert.equal(v(['legal'], 'transactional'), 'depends');
  assert.equal(v(['legal'], 'unknown', 'yes'), 'depends');
  assert.equal(v(['legal'], 'marketing_consent', 'yes'), 'consent');
});

test('Garante rules: verdict per purpose', () => {
  const v = (purposes, emailType, extra) => C.assess({ country: 'it', purposes, emailType, ...extra }).overall;
  // Stopping emails to inactive people always needs consent, unlike in France.
  for (const p of ['campaign', 'profiling', 'fraud', 'deliverability']) for (const t of C.EMAIL_TYPES) assert.equal(v([p], t, { minimised: 'yes' }), 'consent');
  assert.equal(v(['stats'], 'marketing_consent'), 'exempt');
  assert.equal(v(['stats'], 'marketing_consent', { personalPixel: true }), 'depends');
  assert.equal(v(['authentication'], 'authentication'), 'exempt');
  assert.equal(v(['authentication'], 'cart'), 'consent');
  assert.equal(v(['legal'], 'transactional'), 'exempt');
  assert.equal(v(['legal'], 'marketing_similar'), 'consent');
  assert.equal(v(['legal', 'campaign'], 'transactional'), 'consent');
  assert.equal(v([], 'transactional'), 'unstated');
});

test('both countries at once, and a personal pixel contradicts anonymous totals', () => {
  const px = (src) => `<p>x</p><img width="1" height="1" src="${src}">`;
  const run = (src, purposes) => C.check(px(src), { countries: ['fr', 'it'], purposes, emailType: 'marketing_consent', minimised: 'yes' })
    .assessments.map((a) => [a.country, a.overall]);
  assert.deepEqual(run('https://t.example/open/1', ['deliverability']), [['fr', 'exempt'], ['it', 'consent']]);
  assert.deepEqual(run('https://t.example/open/1', ['stats']), [['fr', 'consent'], ['it', 'exempt']]);
  assert.deepEqual(run('https://t.example/open/abcdef0123456789abcdef0123456789', ['stats']), [['fr', 'consent'], ['it', 'depends']]);
});

test('Adobe Campaign: the open address, not the click address', () => {
  const tool = (src) => only(`<img width="0" height="0" src="${src}">`)[0].tool;
  assert.equal(tool('https://t.brand.example/r/?id=h0000abcd,1111,1'), 'Adobe Campaign');
  assert.equal(tool('https://t.brand.example/r/?id=h0000abcd%2C1111%2C1&amp;x=2'), 'Adobe Campaign');
  assert.equal(tool('https://t.brand.example/r/?id=h0000abcd,1111,1ae'), null);
});

test('Braze is named only when its pictures and a known sender are both there', () => {
  const pixel = '<img width="1" height="1" src="https://clicks.brand.example/q/FAKE00000000000000000A~~/FAKE000~/FAKE0000~">';
  const pic = '<img width="600" src="https://cdn.braze.eu/appboy/communication/assets/image_assets/images/000000000000000000000000/original.png?1">';
  assert.equal(only(pixel)[0].tool, 'SparkPost');
  assert.deepEqual(only(pic + pixel).map((i) => i.tool), ['Braze (SparkPost)']);
  assert.equal(only(pic).length, 0);
});

test('Amazon SES with the brand\'s own domain', () => {
  assert.equal(only('<img style="display:none;width:1px;height:1px" src="http://click.brand.example/CI0/000000000000abcd-00000000-1111-2222-3333-444444444444-000000/FAKE0000000000000000000000000000=100">')[0].tool, 'Amazon SES');
});

test('high resolution icons and resized pictures are not personal', () => {
  assert.equal(only('<img width="32" height="32" src="https://cdn.example/icons/social@2x.png">').length, 0);
  assert.equal(only('<img width="600" src="https://img.example/transform/00000000-1111-2222-3333-444444444444/?io=transform:fill,width:600&amp;format=png">').length, 0);
  assert.equal(only('<img width="1" height="1" src="https://news.example/op/FAKE-0001.gif">')[0].status, 'pixel');
});

test('Italian footer links', () => {
  const r = (t) => C.check(`<a href="https://x.example/a">${t}</a>`);
  assert.equal(r('Disiscriviti').unsubscribeLink, true);
  assert.equal(r('Disattiva il tracciamento delle aperture').pixelChoiceLink, true);
  assert.equal(r('Tracciamento della spedizione').pixelChoiceLink, false);
});

test('address shapes of other sending tools, with invented tokens', () => {
  const tool = (src) => { const i = only(`<img width="1" height="1" src="${src}">`)[0]; return [i.status, i.tool]; };
  assert.deepEqual(tool('https://ctrk.klclick.com/o/01FAKEFAKEFAKE00000000000'), ['pixel', 'Klaviyo']);
  assert.deepEqual(tool('https://cdn.brand.example/e/FAKE_token-000000000000000000.FAKE00000000/open'), ['pixel', 'Bloomreach']);
  assert.deepEqual(tool('https://click.brand.example/open.aspx?qs=FAKE0000000000000000&d=1'), ['pixel', 'Salesforce Marketing Cloud']);
});

test('Emarsys: the open pixel is named, its links and pictures are not', () => {
  const pixel = '<img src="https://link.news.brand.example/mo/FAKEfake00_100000001_2000002_30003_4000004.gif" height="2" width="2" border="0" alt="">';
  const link = '<a href="https://link.news.brand.example/u/nrd.php?p=FAKEfake00_30003_2000002_1_1&amp;ems_l=4000004">'
    + '<img src="https://link.news.brand.example/custloads/100000001/picture.jpg" width="600"></a>';
  assert.deepEqual(only(link + pixel).map((i) => [i.status, i.tool]), [['pixel', 'Emarsys']]);
  assert.equal(only(pixel)[0].identifier, 'identifier');
  assert.equal(C.scan(link + pixel).links.personalised, 1);
  assert.equal(only(link).length, 0);
  assert.equal(only('<img width="600" src="https://img.example/mo/summer_2024.gif">').length, 0);
});

test('ordinary pictures named with an ID are not reported', () => {
  const uuid = '00000000-1111-2222-3333-444444444444';
  assert.equal(only(`<img width="600" src="https://img.example/pictures/${uuid}.png">`).length, 0);
  assert.equal(only('<img width="600" src="https://img.example/a.jpg?v=abcdef0123456789abcdef0123456789">').length, 0);
  // A hidden mobile banner is not a pixel; a 1x1 file with a random name needs a look.
  assert.equal(only(`<div style="display:none"><img width="600" height="300" src="https://img.example/${uuid}.png"></div>`).length, 0);
  assert.equal(only(`<img width="1" height="1" src="https://img.example/${uuid}.gif">`)[0].status, 'possible');
});

test('cases that broke earlier versions', () => {
  // No size at all.
  assert.equal(only('<img src="https://news.brand.example/open/FAKEFAKEFAKE00000000FAKE.gif">')[0].status, 'pixel');
  assert.equal(only('<img src="https://news.brand.example/img/photo.jpg">').length, 0);
  // Dark mode version of a small icon.
  assert.equal(only('<img src="https://cdn.example/000000000000000000000000/original.png" width="16" height="16" style="display:none;max-height:0">').length, 0);
  // Third-party beacon host, no obvious identifier.
  assert.equal(only('<img src="https://beacon.adtech.example/1x1.gif?partner=abc" width="1" height="1">')[0].status, 'pixel');
});

test('a tiny image repeated for the layout is ignored', () => {
  assert.equal(only('<img src="https://cdn.example/spacer.gif" width="1" height="1">'.repeat(5)).length, 0);
});

test('both languages have the same text keys', () => {
  const S = require('../src/strings.js');
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k])).sort();
  assert.deepEqual(keys(S.en), keys(S.fr));
  for (const lang of ['en', 'fr']) {
    assert.doesNotMatch(JSON.stringify(S[lang]), /\u2014/);
    for (const type of C.EMAIL_TYPES) for (const p of C.PURPOSES) for (const m of ['yes', 'no', 'unknown']) {
      for (const country of C.COUNTRIES) for (const personalPixel of [true, false]) {
        const { reason } = C.assess({ country, emailType: type, purposes: [p], minimised: m, personalPixel }).purposes[0];
        assert.ok(S[lang].rules[country].reasons[reason] && S[lang].rules[country].refs[reason], country + ' ' + reason);
      }
    }
  }
});
