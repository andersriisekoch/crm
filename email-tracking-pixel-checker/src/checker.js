/* Email tracking pixel checker: core.
 * No dependency, no network access. It only reads text: it never loads an image or follows a link.
 * Works in a browser (window.PixelChecker) and in Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PixelChecker = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- Reading the message ----------

  function bytesToText(bytes, charset) {
    try { return new TextDecoder(charset || 'utf-8').decode(bytes); }
    catch (e) { return new TextDecoder('utf-8').decode(bytes); }
  }
  function textToBytes(text) {
    // A pasted .eml can hold characters above 255; those are already decoded, so encode them as UTF-8.
    if (/[^\x00-\xff]/.test(text)) return new TextEncoder().encode(text);
    return Uint8Array.from(text, function (c) { return c.charCodeAt(0); });
  }
  function decodeQuotedPrintable(text, charset) {
    var joined = text.replace(/=[ \t]*\r?\n/g, '');
    var raw = textToBytes(joined), out = [];
    for (var i = 0; i < raw.length; i++) {
      if (raw[i] === 61 && i + 2 < raw.length) {
        var hex = String.fromCharCode(raw[i + 1], raw[i + 2]);
        if (/^[0-9a-f]{2}$/i.test(hex)) { out.push(parseInt(hex, 16)); i += 2; continue; }
      }
      out.push(raw[i]);
    }
    return bytesToText(Uint8Array.from(out), charset);
  }
  function decodeBase64(text) {
    var clean = text.replace(/[^A-Za-z0-9+/]/g, '');
    if (clean.length % 4 === 1) clean = clean.slice(0, -1);
    return textToBytes(atob(clean));
  }
  function parseHeaders(block) {
    var headers = {};
    block.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/).forEach(function (line) {
      var at = line.indexOf(':');
      if (at > 0) headers[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
    });
    return headers;
  }
  function splitPart(text) {
    var m = /\r?\n\r?\n/.exec(text);
    if (!m) return { headers: parseHeaders(text), body: '' };
    return { headers: parseHeaders(text.slice(0, m.index)), body: text.slice(m.index + m[0].length) };
  }
  function findHtmlPart(part, depth) {
    var type = part.headers['content-type'] || 'text/plain';
    var boundary = /boundary\s*=\s*(?:"([^"]+)"|([^;\s]+))/i.exec(type);
    if (/^multipart\//i.test(type) && boundary && depth < 10) {
      var pieces = ('\n' + part.body).split('\n--' + (boundary[1] || boundary[2]));
      for (var i = 1; i < pieces.length; i++) {
        if (pieces[i].slice(0, 2) === '--') break;
        var found = findHtmlPart(splitPart(pieces[i].replace(/^[ \t]*\r?\n/, '')), depth + 1);
        if (found !== null) return found;
      }
      return null;
    }
    if (!/^text\/html/i.test(type)) return null;
    var charset = (/charset\s*=\s*"?([^";\s]+)/i.exec(type) || [])[1];
    var encoding = (part.headers['content-transfer-encoding'] || '').toLowerCase();
    if (encoding === 'quoted-printable') return decodeQuotedPrintable(part.body, charset);
    if (encoding === 'base64') return bytesToText(decodeBase64(part.body), charset);
    return part.body;
  }
  /** Accepts the HTML of an email or a whole raw message (.eml, or "Show original" in Gmail). */
  function readInput(text) {
    var looksRaw = /^\s*[A-Za-z][A-Za-z0-9-]*:[^\n]*\r?\n/.test(text) && /^(content-type|mime-version)\s*:/im.test(text);
    if (!looksRaw) return { format: 'html', html: text, headers: {} };
    var part = splitPart(text.replace(/^\s+/, ''));
    return { format: 'eml', html: findHtmlPart(part, 0), headers: part.headers };
  }

  // ---------- Reading the HTML ----------

  var ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  function decodeEntities(s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (all, code) {
      if (code[0] === '#') {
        var n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all;
      }
      return ENTITIES[code.toLowerCase()] || all;
    });
  }
  function parseAttributes(text) {
    var attrs = {}, m;
    var re = /([^\s=\/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    while ((m = re.exec(text))) {
      var name = m[1].toLowerCase();
      if (!(name in attrs)) attrs[name] = decodeEntities(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] || '');
    }
    return attrs;
  }
  var VOID = /^(area|base|bgsound|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;

  /** Splits HTML into tags, text and style blocks. Outlook-only comments are read too, and marked. */
  function tokenize(html, outlookOnly) {
    var tokens = [], i = 0, m;
    var tag = /<(\/?)([a-z][a-z0-9:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/iy;
    while (i < html.length) {
      var lt = html.indexOf('<', i);
      if (lt < 0) lt = html.length;
      if (lt > i) tokens.push({ kind: 'text', text: decodeEntities(html.slice(i, lt)), outlookOnly: !!outlookOnly });
      if (lt >= html.length) break;
      if (html.startsWith('<!--', lt)) {
        var end = html.indexOf('-->', lt + 4);
        var comment = html.slice(lt + 4, end < 0 ? html.length : end);
        var cond = /^\[if([^\]]*)\]>([\s\S]*?)(?:<!\[endif\]\s*)?$/i.exec(comment);
        if (cond && !/!\s*mso/i.test(cond[1])) tokens = tokens.concat(tokenize(cond[2], true));
        i = end < 0 ? html.length : end + 3;
        continue;
      }
      tag.lastIndex = lt;
      m = tag.exec(html);
      if (!m) {
        var gt = html.startsWith('<!', lt) ? html.indexOf('>', lt) : -1;
        i = gt < 0 ? lt + 1 : gt + 1;
        continue;
      }
      i = tag.lastIndex;
      var name = m[2].toLowerCase();
      if (m[1]) { tokens.push({ kind: 'close', name: name }); continue; }
      tokens.push({ kind: 'open', name: name, attrs: parseAttributes(m[3]), outlookOnly: !!outlookOnly, voidTag: VOID.test(name) || /\/\s*$/.test(m[3]) });
      if (name === 'style' || name === 'script' || name === 'title') {
        var rest = html.slice(i).search(new RegExp('</' + name, 'i'));
        var stop = rest < 0 ? html.length : i + rest;
        if (name === 'style') tokens.push({ kind: 'css', text: html.slice(i, stop), outlookOnly: !!outlookOnly });
        i = stop;
      }
    }
    return tokens;
  }

  function parseStyle(style) {
    var out = {};
    (style || '').replace(/url\([^)]*\)/gi, function (u) { return u.replace(/;/g, '%3B'); }).split(';').forEach(function (rule) {
      var at = rule.indexOf(':');
      if (at > 0) out[rule.slice(0, at).trim().toLowerCase()] = rule.slice(at + 1).replace(/!important/i, '').trim().toLowerCase();
    });
    return out;
  }
  function pixels(value) {
    var m = /^\s*(\d*\.?\d+)\s*(px|pt)?\s*$/i.exec(value === undefined ? '' : value);
    return m ? parseFloat(m[1]) : null;
  }
  function hiddenByStyle(s) {
    return s.display === 'none' || s.visibility === 'hidden' || (s.opacity !== undefined && parseFloat(s.opacity) === 0);
  }
  function cssUrls(css) {
    var urls = [], m, re = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi;
    while ((m = re.exec(css || ''))) urls.push((m[1] || m[2] || m[3] || '').trim().replace(/%3B/g, ';'));
    return urls;
  }

  // ---------- Reading the URLs ----------

  // Public URL shapes used by sending tools to count opens. A match is a strong hint, not proof.
  var OPEN_SHAPES = [
    ['SendGrid', /\/wf\/open\b/i],
    ['Mailchimp', /list-manage\.com\/track\/open\.php/i],
    ['Mandrill', /mandrillapp\.com\/track\/open\.php/i],
    ['Salesforce Marketing Cloud', /\/open\.aspx\b/i],
    ['HubSpot', /track\.hubspot\.com\/__ptq\.gif|hubspotlinks\.com\/Cto\//i],
    ['Amazon SES', /awstrack\.me\/I0\//i],
    ['Brevo', /\/tr\/op\//i],
    ['Mailjet', /mjt\.lu\/oo\//i],
    ['Klaviyo', /trk\.klaviyomail\.com|klclick\d*\.com\/(?:o|open)\b/i],
    ['Bloomreach', /\/e\/\.?[\w.-]{20,}\/open$/i],
    // The third number of an Adobe Campaign address is the link; 1 stands for "open".
    ['Adobe Campaign', /\/r\/\?id=h[0-9a-f]+(?:,|%2c)[0-9a-f]+(?:,|%2c)1(?:&|$)/i],
    // contact_customer_campaign_list_launch; clicks use /u/nrd.php and pictures /custloads/, so neither matches.
    ['Emarsys', /\/mo\/[\w-]{6,16}_\d+_\d+_\d+_\d+\.gif(?:\?|$)/i],
    ['Amazon SES', /\/CI0\/[0-9a-f]{16}-[0-9a-f-]+\//i],
    ['SparkPost', /\/q\/[\w-]+~+\/[\w-]+~*\//i],
    ['Shopify Email', /\/_t\/open\//i],
    ['Litmus', /emltrk\.com/i],
    ['Google Analytics', /google-analytics\.com\/(?:g\/)?collect/i]
  ];
  var OPEN_WORDS = /(?:^|[\/._?&=-])(open|opens|opened|openrate|op|pixel|beacon|spacer_track|trk|track|tracking|imp|impression)(?:[\/._?&=-]|\d|$)/i;
  var ID_PARAMS = /^(e?mail|uid|user|userid|user_id|cid|contact|contactid|contact_id|customer|customer_id|subscriber|subscriber_id|sid|rid|recipient|recipient_id|mid|eid|token|id|upn|_ke|jobid|subscriberid)$/i;

  var VERSION_PARAMS = /^(v|ver|version|hash|sig|signature|s|expires|policy|key-pair-id)$/i;

  // Braze has no pixel address of its own: it sends through one of these services.
  var BRAZE_IMAGES = /^https?:\/\/(?:[\w.-]+\.)?(?:braze\.(?:eu|com)|braze-images\.com|appboy-images\.com)\//i;
  var BRAZE_SENDERS = /^(SparkPost|SendGrid|Amazon SES)$/;
  // Emarsys starts its open pixel and its click links with a short ID for the contact.
  var EMARSYS_ID = /\/mo\/[\w-]{6,16}(?:_\d+){4}\.gif|\/u\/nrd\.php\?p=[\w-]{6,16}_\d+_\d+_/i;
  // Settings of a service that resizes pictures: the random part of the address is then the picture.
  var RESIZE_PARAMS = /^(width|height|w|h|format|fit|crop|quality|q)$/i;

  function parseUrl(url) {
    try { return new URL(url.replace(/^\/\//, 'https://').replace(/\s/g, '')); } catch (e) { return null; }
  }
  function isRemote(url) { return /^(https?:)?\/\//i.test((url || '').trim()); }
  function looksRandom(s) {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return true;
    if (/^[0-9a-f]{24,}$/i.test(s)) return true;
    if (s.length < 20 || !/^[A-Za-z0-9_~.:=+-]+$/.test(s)) return false;
    // Words joined by dashes are file names, not identifiers.
    var longest = s.split(/[-_.:]/).reduce(function (a, b) { return a.length > b.length ? a : b; }, '');
    return longest.length >= 16 && /\d/.test(longest) && /[a-z]/i.test(longest);
  }
  function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

  /** What in this URL could single out one recipient?
   * 'email': an address. 'identifier': an ID. 'file': only the name of an image file looks like an ID,
   * which is how most tools name ordinary pictures, so it proves little. null: nothing. */
  function identifierIn(url) {
    var u = parseUrl(url);
    if (!u) return null;
    // "icon@2x.png" is a high resolution picture, not an address.
    var plain = safeDecode(u.pathname + u.search).replace(/@\d(?:\.\d)?x(?=\.[a-z])/gi, '');
    if (/[^\s\/=&?]+@[^\s\/=&?]+\.[a-z]{2,}/i.test(plain)) return 'email';
    if (EMARSYS_ID.test(u.pathname + u.search)) return 'identifier';
    var found = null, resized = false;
    var picture = /\.(gif|png|jpe?g|webp|svg)$/i.test(u.pathname);
    u.searchParams.forEach(function (value, key) {
      if (RESIZE_PARAMS.test(key) || /(?:^|[,:])(?:width|height|format|crop):/i.test(value)) resized = true;
      if (value && (ID_PARAMS.test(key) ? value.length >= 4 : looksRandom(value))) {
        // Random values on a picture are often version numbers or signatures.
        if (ID_PARAMS.test(key) || !picture || !VERSION_PARAMS.test(key)) found = 'identifier';
      }
    });
    if (found) return found;
    var segments = u.pathname.split('/');
    var last = segments.length - 1;
    segments.forEach(function (seg, i) {
      seg = safeDecode(seg);
      if (i === last) seg = seg.replace(/\.(gif|png|jpe?g|webp|svg|aspx|php)$/i, '');
      if (looksRandom(seg)) found = picture || resized ? 'file' : 'identifier';
    });
    return found;
  }
  function senderTool(url) {
    for (var i = 0; i < OPEN_SHAPES.length; i++) if (OPEN_SHAPES[i][1].test(url)) return OPEN_SHAPES[i][0];
    return null;
  }
  function hostOf(url) { var u = parseUrl(url); return u ? u.hostname : ''; }

  /** Hides the parts of a URL that may identify someone, so a report can be shared. */
  function maskUrl(url) {
    var u = parseUrl(url);
    if (!u) return url.slice(0, 40);
    var path = u.pathname.split('/').map(function (seg) {
      return seg.length > 12 && (/\d/.test(seg) || /@|%40/i.test(seg)) ? seg.slice(0, 3) + '***' : seg;
    }).join('/');
    var keys = [];
    u.searchParams.forEach(function (v, k) { keys.push((k.length > 24 ? k.slice(0, 3) + '***' : k) + (v ? '=***' : '')); });
    return u.protocol + '//' + u.hostname + path + (keys.length ? '?' + keys.join('&') : '');
  }

  // ---------- Finding the pixels ----------

  function classify(item, info) {
    if (item.tool) return 'pixel';
    var u = parseUrl(item.url) || { pathname: '', hostname: '' };
    var named = OPEN_WORDS.test(safeDecode(u.pathname)) || /^(beacon|pixel)s?\d*\./i.test(u.hostname) || /(^|\/)1x1\b/i.test(u.pathname);
    var personal = item.identifier === 'email' || item.identifier === 'identifier';
    if ((item.tiny || item.hidden) && (personal || named)) return 'pixel';
    // Some tools leave the size out altogether.
    if (info.unsized && named) return item.identifier ? 'pixel' : 'possible';
    if (item.tiny) return 'possible';
    // Hidden pictures of normal size are usually the mobile or desktop version of a banner.
    if (item.hidden) return null;
    if (personal && info.picture) return 'personalised';
    return null;
  }

  function scan(html) {
    var tokens = tokenize(html || '');
    var found = [], links = [], stack = [], linkText = null, images = 0, seen = {}, braze = false;

    function add(url, info) {
      url = (url || '').trim();
      if (!isRemote(url)) return;
      if (BRAZE_IMAGES.test(url)) braze = true;
      var item = {
        url: url, host: hostOf(url), masked: maskUrl(url), source: info.source, tiny: !!info.tiny, hidden: !!info.hidden,
        outlookOnly: !!info.outlookOnly, identifier: identifierIn(url), tool: senderTool(url)
      };
      item.status = classify(item, info);
      if (!item.status) return;
      if (seen[url]) { seen[url].count++; return; }
      item.count = 1;
      seen[url] = item;
      found.push(item);
    }

    tokens.forEach(function (t) {
      if (t.kind === 'text') { if (linkText) linkText.text += t.text; return; }
      if (t.kind === 'css') {
        cssUrls(t.text).forEach(function (u) { add(u, { source: 'css', outlookOnly: t.outlookOnly }); });
        return;
      }
      if (t.kind === 'close') {
        if (t.name === 'a') linkText = null;
        for (var i = stack.length - 1; i >= 0; i--) if (stack[i].name === t.name) { stack.length = i; break; }
        return;
      }
      var a = t.attrs, s = parseStyle(a.style);
      var inherited = stack.length ? stack[stack.length - 1].hidden : false;
      var hidden = inherited || hiddenByStyle(s) || 'hidden' in a;
      if (!t.voidTag) stack.push({ name: t.name, hidden: hidden });

      if (t.name === 'a') {
        linkText = { url: a.href || '', text: '' };
        if (isRemote(a.href)) links.push(linkText);
      }
      if (t.name === 'img' || t.name === 'v:image' || t.name === 'v:imagedata' || t.name === 'bgsound') {
        if (t.name === 'img') images++;
        if (linkText && a.alt) linkText.text += ' ' + a.alt;
        // One side at 0 or 1 px is a pixel; a 1 px high divider is wide on the other side.
        var w = pixels(s.width) !== null ? pixels(s.width) : pixels(a.width);
        var h = pixels(s.height) !== null ? pixels(s.height) : pixels(a.height);
        var maxH = pixels(s['max-height']), maxW = pixels(s['max-width']);
        var tiny = (w !== null && h !== null && w <= 3 && h <= 3) ||
          (w === null && h !== null && h <= 1 && !/%/.test((s.width || '') + (a.width || ''))) ||
          (h === null && w !== null && w <= 1) || w === 0 || h === 0;
        // max-height:0 hides a picture (dark mode versions use it), whatever its real size.
        if (maxH === 0 || maxW === 0) hidden = true;
        var unsized = w === null && h === null && !s.width && !s.height && !a.width && !a.height;
        add(a.src, { source: t.name, picture: true, unsized: unsized, tiny: tiny, hidden: hidden, outlookOnly: t.outlookOnly });
      }
      if (a.background) add(a.background, { source: 'background', hidden: hidden, outlookOnly: t.outlookOnly });
      cssUrls(a.style).forEach(function (u) { add(u, { source: 'css', hidden: hidden, outlookOnly: t.outlookOnly }); });
    });

    if (braze) found.forEach(function (i) { if (BRAZE_SENDERS.test(i.tool)) i.tool = 'Braze (' + i.tool + ')'; });
    // The same tiny image used again and again is there for the layout.
    found = found.filter(function (i) { return !(i.status === 'possible' && i.count >= 3); });
    var order = { pixel: 0, possible: 1, personalised: 2 };
    found.sort(function (x, y) { return order[x.status] - order[y.status]; });
    var tracked = links.filter(function (l) { return identifierIn(l.url); });
    var label = function (l) { return l.text.replace(/\s+/g, ' ').trim(); };
    return {
      images: images,
      items: found,
      links: { total: links.length, personalised: tracked.length },
      unsubscribeLink: links.some(function (l) { return UNSUBSCRIBE.test(label(l)) || /unsub|desabon|d%C3%A9sabon|optout|opt-out/i.test(l.url); }),
      pixelChoiceLink: links.some(function (l) { return PIXEL_CHOICE.test(label(l)); })
    };
  }
  var UNSUBSCRIBE = /unsubscribe|opt[ -]?out|d[ée]s(?:abonn|inscri)|se d[ée]sinscrire|afmeld|frameld|avregistrer|avprenumerera|abmelden|abbestellen|disiscri|cancella(?:ti|re)? (?:dalla|l['’]iscrizione)|annulla(?:re)? l['’]iscrizione/i;
  var PIXEL_CHOICE = /pixel|(?:suivi|mesure) (?:des |d['’])?ouvertures?|open[- ]?(?:rate )?tracking|email tracking|refuser le suivi|traceurs?|tracciamento (?:delle |dei |dell['’])?(?:aperture|e-?mail|pixel)|(?:rifiuta|disattiva)(?:re)? il tracciamento/i;

  // ---------- Applying the French and Italian rules ----------

  // fr: CNIL recommendation of 12 March 2026. it: Garante guidelines of 17 April 2026 (no. 284).
  var COUNTRIES = ['fr', 'it'];
  var EMAIL_TYPES = ['unknown', 'authentication', 'transactional', 'marketing_consent', 'marketing_similar', 'cart'];
  var PURPOSES = ['campaign', 'stats', 'profiling', 'fraud', 'deliverability', 'authentication', 'legal'];
  // Only emails the person asked for, or tied to a service they asked for, can use a French exemption (section 3.2).
  var REQUESTED = { authentication: true, transactional: true, marketing_consent: true };

  function authentication(type) {
    return type === 'authentication' ? ['exempt', 'auth_ok'] : type === 'unknown' ? ['depends', 'auth_type'] : ['consent', 'auth_no'];
  }
  var RULES = {
    fr: function (purpose, type, o) {
      if (purpose === 'authentication') return authentication(type);
      if (purpose === 'legal') {
        if (type === 'unknown' || type === 'authentication') return ['depends', 'legal_type'];
        if (type !== 'transactional') return ['consent', 'legal_no'];
        return o.minimised === 'yes' ? ['exempt', 'legal_ok'] : o.minimised === 'no' ? ['consent', 'legal_data'] : ['depends', 'legal_check'];
      }
      if (purpose !== 'deliverability') return ['consent', purpose];
      if (type === 'marketing_similar') return ['consent', 'deliv_similar'];
      if (type === 'cart') return ['consent', 'deliv_cart'];
      if (o.minimised === 'no') return ['consent', 'deliv_data'];
      if (REQUESTED[type] && o.minimised === 'yes') return ['exempt', 'deliv_ok'];
      return ['depends', 'deliv_check'];
    },
    it: function (purpose, type, o) {
      if (purpose === 'authentication') return authentication(type);
      if (purpose === 'legal') {
        if (type === 'unknown' || type === 'authentication') return ['depends', 'legal_type'];
        return type === 'transactional' ? ['exempt', 'legal_ok'] : ['consent', 'legal_no'];
      }
      // Totals are exempt only if nobody can be singled out, which a personal address contradicts.
      if (purpose === 'stats') return o.personalPixel ? ['depends', 'stats_personal'] : ['exempt', 'stats_ok'];
      return ['consent', purpose];
    }
  };

  /** One verdict per purpose: 'consent', 'exempt', 'depends'. `reason` is a key under rules[country] in strings.js. */
  function assess(options) {
    options = options || {};
    var country = COUNTRIES.indexOf(options.country) >= 0 ? options.country : 'fr';
    var type = EMAIL_TYPES.indexOf(options.emailType) >= 0 ? options.emailType : 'unknown';
    var results = (options.purposes || []).filter(function (p) { return PURPOSES.indexOf(p) >= 0; }).map(function (p) {
      var r = RULES[country](p, type, options);
      return { purpose: p, verdict: r[0], reason: r[1] };
    });
    var has = function (v) { return results.some(function (r) { return r.verdict === v; }); };
    var overall = !results.length ? 'unstated' : has('consent') ? 'consent' : has('depends') ? 'depends' : 'exempt';
    return { country: country, overall: overall, purposes: results };
  }

  function check(text, options) {
    var input = readInput(text || '');
    if (input.html === null || !/<[a-z!]/i.test(input.html)) return { error: 'no_html', format: input.format };
    var report = scan(input.html);
    report.format = input.format;
    report.unsubscribeHeader = 'list-unsubscribe' in input.headers;
    report.counts = { pixel: 0, possible: 0, personalised: 0 };
    report.items.forEach(function (i) { report.counts[i.status]++; });
    options = options || {};
    var personal = report.items.some(function (i) { return i.status === 'pixel' && (i.identifier === 'email' || i.identifier === 'identifier'); });
    report.assessments = (options.countries || ['fr']).map(function (country) {
      return assess({ country: country, emailType: options.emailType, purposes: options.purposes, minimised: options.minimised, personalPixel: personal });
    });
    return report;
  }

  return { check: check, scan: scan, assess: assess, readInput: readInput, identifierIn: identifierIn, maskUrl: maskUrl, COUNTRIES: COUNTRIES, EMAIL_TYPES: EMAIL_TYPES, PURPOSES: PURPOSES };
});
