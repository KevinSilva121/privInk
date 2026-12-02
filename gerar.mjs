// Gera o index.html (página única) a partir dos textos em fonte/<língua>.json e do config.json.
// Uso: node gerar.mjs
// - Confere que todas as línguas têm a mesma estrutura do português (mesmas seções e itens).
// - Põe todos os textos dentro da página e já deixa a política em inglês escrita no HTML (abre
//   mesmo sem JavaScript). Com JavaScript, a página abre na língua do navegador (inglês se não for
//   uma das línguas do app) e troca de língua e de documento pelos botões, sem sair da página.
import { readFileSync, writeFileSync } from 'node:fs';

const cfg = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
const T = {};
if (process.env.LANGS) cfg.order = process.env.LANGS.split(','); // só para testar com menos línguas
for (const l of cfg.order) T[l] = JSON.parse(readFileSync(new URL(`./fonte/${l}.json`, import.meta.url), 'utf8'));

// Mesma estrutura em todas as línguas (texto pode mudar; seções, listas e chaves não).
const shape = (d) => JSON.stringify({ ui: d.ui, privacy: d.privacy, terms: d.terms }, (k, v) => (typeof v === 'string' ? '' : v));
for (const l of cfg.order) {
  if (shape(T[l]) !== shape(T.pt)) throw new Error(`fonte/${l}.json: estrutura diferente da do português`);
  const all = JSON.stringify(T[l]);
  for (const need of ['{date}', '{email}']) if (!all.includes(need)) throw new Error(`fonte/${l}.json: falta ${need}`);
}

// Desenho dos documentos: o mesmo código monta a página no navegador e o HTML inicial aqui.
const RENDER = String.raw`
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}
function inline(s, ctx) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\{email\}/g, '<a href="mailto:' + ctx.email + '">' + ctx.email + '</a>')
    .replace(/\{date\}/g, '<time datetime="' + ctx.updated + '">' + ctx.dateText + '</time>');
}
function dateText(tag, iso) {
  try {
    return new Intl.DateTimeFormat(tag, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
  } catch (e) {
    return iso;
  }
}
function renderDoc(L, which, ctx) {
  const d = L[which];
  let h = '<h1>' + inline(d.title, ctx) + '</h1>';
  h += '<p class="updated">' + inline(L.ui.updated, ctx) + '</p>';
  h += '<p class="intro">' + inline(d.intro, ctx) + '</p>';
  for (const s of d.sections) {
    h += '<section><h2>' + inline(s.h, ctx) + '</h2>';
    for (const k of Object.keys(s)) {
      if (k === 'p') for (const p of s.p) h += '<p>' + inline(p, ctx) + '</p>';
      if (k === 'ul') h += '<ul>' + s.ul.map((li) => '<li>' + inline(li, ctx) + '</li>').join('') + '</ul>';
    }
    h += '</section>';
  }
  return h;
}
`;
const { renderDoc, dateText, esc } = new Function(`${RENDER}; return { renderDoc, dateText, esc };`)();

const en = T.en;
const ctxEn = { email: cfg.email, updated: cfg.updated, dateText: dateText(en.tag, cfg.updated) };
const year = cfg.updated.slice(0, 4);
const data = Object.fromEntries(cfg.order.map((l) => [l, T[l]]));
const langButtons = cfg.order
  .map((l) => `<button type="button" class="chip" data-lang="${l}" lang="${T[l].tag}" aria-pressed="${l === 'en'}">${esc(T[l].name)}</button>`)
  .join('\n          ');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="Provink: privacy policy and terms of use. Photos and projects stay on your device; the app collects no personal data." />
    <meta name="color-scheme" content="dark light" />
    <meta name="theme-color" content="#121316" />
    <link rel="icon" type="image/png" href="logo.png" />
    <title>${esc(en.ui.pageTitle)}</title>
    <style>
      :root {
        --bg: #121316;
        --panel: #1b1c20;
        --line: #2a2c31;
        --line-2: #4a4c52;
        --text: #f3f3f4;
        --text-2: #d6d7da;
        --muted: #a6a8af;
        --accent: #f0b15f;
        --accent-ink: #1b1308;
        --accent-soft: rgba(240, 177, 95, 0.12);
        --font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Helvetica Neue', Arial, sans-serif;
      }
      @media (prefers-color-scheme: light) {
        :root {
          --bg: #f7f5f2;
          --panel: #ffffff;
          --line: #e4e1dc;
          --line-2: #cfcac2;
          --text: #18181b;
          --text-2: #33333a;
          --muted: #6b6b73;
          --accent: #b7741c;
          --accent-ink: #ffffff;
          --accent-soft: rgba(183, 116, 28, 0.1);
        }
      }
      * { box-sizing: border-box; }
      html { -webkit-text-size-adjust: 100%; }
      body {
        margin: 0;
        background: var(--bg);
        color: var(--text);
        font: 16px/1.6 var(--font);
      }
      .wrap { max-width: 760px; margin: 0 auto; padding: 20px 16px 48px; }
      header { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
      header img { width: 48px; height: 48px; border-radius: 12px; flex: none; }
      header .brand { font-size: 1.35rem; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; }
      header .by { color: var(--muted); font-size: 0.9rem; }
      .controls {
        display: grid;
        gap: 12px;
        padding: 14px;
        border: 1px solid var(--line);
        border-radius: 18px;
        background: var(--panel);
      }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip, .tab {
        font: inherit;
        color: var(--text-2);
        background: transparent;
        border: 1.5px solid var(--line-2);
        cursor: pointer;
      }
      .chip { padding: 6px 12px; border-radius: 999px; font-size: 0.92rem; line-height: 1.3; }
      .tabs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }
      .tab { padding: 10px 8px; border-radius: 12px; font-weight: 600; line-height: 1.3; min-width: 0; hyphens: auto; overflow-wrap: anywhere; }
      .chip[aria-pressed='true'], .tab[aria-pressed='true'] {
        color: var(--accent);
        border-color: var(--accent);
        background: var(--accent-soft);
      }
      .chip:focus-visible, .tab:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      main { margin-top: 26px; overflow-wrap: anywhere; }
      main:lang(ko) { word-break: keep-all; }
      h1 { font-size: 1.65rem; line-height: 1.25; margin: 0 0 6px; letter-spacing: -0.01em; }
      .updated { color: var(--muted); margin: 0 0 16px; font-size: 0.92rem; }
      .intro { font-size: 1.05rem; color: var(--text-2); }
      section { margin-top: 26px; }
      h2 { font-size: 1.15rem; line-height: 1.35; margin: 0 0 8px; padding-left: 10px; border-left: 3px solid var(--accent); }
      p, li { color: var(--text-2); }
      p { margin: 0 0 10px; }
      ul { margin: 0 0 10px; padding-left: 1.25em; }
      li { margin-bottom: 6px; }
      strong { color: var(--text); }
      a { color: var(--accent); }
      footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid var(--line); color: var(--muted); font-size: 0.9rem; }
      footer p { color: inherit; margin: 0 0 4px; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <header>
        <img src="logo.png" alt="" width="48" height="48" />
        <div>
          <div class="brand">Provink</div>
          <div class="by">Innovate Apps Co.</div>
        </div>
      </header>

      <div class="controls">
        <div class="tabs" role="group" id="docGroup" aria-label="${esc(en.ui.document)}">
          <button type="button" class="tab" data-doc="privacy" aria-pressed="true">${esc(en.ui.docPrivacy)}</button>
          <button type="button" class="tab" data-doc="terms" aria-pressed="false">${esc(en.ui.docTerms)}</button>
        </div>
        <div class="chips" role="group" id="langGroup" aria-label="${esc(en.ui.language)}">
          ${langButtons}
        </div>
      </div>

      <main id="doc">${renderDoc(en, 'privacy', ctxEn)}</main>

      <footer>
        <p>© ${year} Innovate Apps Co. <span id="rights">${esc(en.ui.rights)}</span></p>
        <p id="contact">${renderInline(en.ui.contact)}</p>
      </footer>
    </div>

    <script type="application/json" id="textos">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
    <script>
      ${RENDER.trim()}
      (function () {
        var T = JSON.parse(document.getElementById('textos').textContent);
        var ORDER = ${JSON.stringify(cfg.order)};
        var FALLBACK = ${JSON.stringify(cfg.fallback)};
        var EMAIL = ${JSON.stringify(cfg.email)};
        var UPDATED = ${JSON.stringify(cfg.updated)};
        var q = new URLSearchParams(location.search);
        // Língua: a do endereço (?lang=), senão a primeira do navegador que a página tem, senão inglês.
        function detect() {
          var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
          for (var i = 0; i < list.length; i++) {
            var base = String(list[i]).toLowerCase().split(/[-_]/)[0];
            if (T[base]) return base;
          }
          return FALLBACK;
        }
        var lang = T[q.get('lang')] ? q.get('lang') : detect();
        var doc = q.get('doc') === 'terms' || /^#(terms|termos)$/.test(location.hash) ? 'terms' : 'privacy';
        var main = document.getElementById('doc');
        function show() {
          var L = T[lang];
          var ctx = { email: EMAIL, updated: UPDATED, dateText: dateText(L.tag, UPDATED) };
          document.documentElement.lang = L.tag;
          document.title = L.ui.pageTitle;
          main.innerHTML = renderDoc(L, doc, ctx);
          document.querySelector('[data-doc="privacy"]').textContent = L.ui.docPrivacy;
          document.querySelector('[data-doc="terms"]').textContent = L.ui.docTerms;
          document.getElementById('docGroup').setAttribute('aria-label', L.ui.document);
          document.getElementById('langGroup').setAttribute('aria-label', L.ui.language);
          document.getElementById('rights').textContent = L.ui.rights;
          document.getElementById('contact').innerHTML = inline(L.ui.contact, ctx);
          document.querySelectorAll('[data-lang]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
          });
          document.querySelectorAll('[data-doc]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.dataset.doc === doc));
          });
        }
        // Os botões trocam na mesma página; o endereço guarda a escolha (dá para mandar o link assim).
        function remember() {
          history.replaceState(null, '', '?lang=' + lang + (doc === 'terms' ? '&doc=terms' : ''));
        }
        document.getElementById('langGroup').addEventListener('click', function (e) {
          var b = e.target.closest('[data-lang]');
          if (!b) return;
          lang = b.dataset.lang;
          show();
          remember();
        });
        document.getElementById('docGroup').addEventListener('click', function (e) {
          var b = e.target.closest('[data-doc]');
          if (!b) return;
          doc = b.dataset.doc;
          show();
          remember();
          window.scrollTo({ top: 0 });
        });
        show();
      })();
    </script>
  </body>
</html>
`;

function renderInline(s) {
  return new Function(`${RENDER}; return inline;`)()(s, ctxEn);
}

writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`index.html gerado: ${cfg.order.length} línguas, e-mail ${cfg.email}, atualizada em ${cfg.updated}.`);
