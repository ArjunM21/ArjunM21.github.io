/* Fills the page from window.SITE (js/data.js). Text only, never innerHTML. */
(function () {
  'use strict';

  var root = document.documentElement;
  var byId = function (id) { return document.getElementById(id); };

  function el(tag, text, cls) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }
  function list(value) {
    return (Array.isArray(value) ? value : []).filter(function (x) { return x && x.show !== false; });
  }
  function setText(id, text) {
    if (text) byId(id).textContent = text;
  }
  function chips(tags) {
    if (!list(tags).length) return null;
    var ul = el('ul', '', 'chips');
    list(tags).forEach(function (t) { add(ul, el('li', t)); });
    return ul;
  }
  function link(item, cls, rel) {
    var a = el('a', item.label || item.url, cls);
    a.href = item.url;
    a.rel = rel || 'noopener';
    return a;
  }
  function hideSection(id) {
    byId(id).hidden = true;
    var nav = document.querySelector('.nav a[href="#' + id + '"]');
    if (nav) nav.parentNode.hidden = true;
  }

  /* ── Sections ─────────────────────────────────────────────────────────── */
  function renderProfile(p) {
    setText('hero-name', p.name);
    setText('hero-role', p.role);
    setText('hero-affiliation', p.affiliation);
    setText('hero-tagline', p.tagline);
    setText('footer-name', p.name);
    setText('contact-note', p.contactNote);

    byId('hero-incoming').textContent = p.incoming || '';
    byId('hero-incoming').hidden = !p.incoming;

    var links = list(p.links).filter(function (l) { return l.url; });
    if (links.length) {
      ['hero-links', 'contact-links'].forEach(function (id) {
        var ul = byId(id);
        ul.textContent = '';
        links.forEach(function (l) { add(ul, add(el('li'), link(l, 'btn', 'noopener me'))); });
      });
    }

    [['about-text', p.about, 'p'], ['interest-list', p.interests, 'li']].forEach(function (x) {
      var items = list(x[1]);
      if (!items.length) return;
      var box = byId(x[0]);
      box.textContent = '';
      items.forEach(function (t) { add(box, el(x[2], t)); });
    });

    if (p.cvPdf) {
      var a = el('a', 'Download CV (PDF)', 'btn');
      a.href = p.cvPdf;
      a.setAttribute('download', '');
      add(byId('cv-download'), a);
      byId('cv-download').hidden = false;
    }
  }

  function renderResearch(items) {
    if (!items.length) return hideSection('research');
    items.forEach(function (r, i) {
      var points = null;
      if (list(r.points).length) {
        points = el('ul', '', 'points');
        list(r.points).forEach(function (t) { add(points, el('li', t)); });
      }
      add(byId('research-list'), add(el('article', '', i ? 'card' : 'card lead'),
        el('h3', r.title), r.summary && el('p', r.summary), points, chips(r.tags)));
    });
  }

  function authors(text, me) {
    var p = el('p', '', 'authors');
    var parts = me ? String(text).split(me) : [String(text)];
    parts.forEach(function (part, i) {
      if (i) add(p, el('strong', me));
      // glue initials to the surname so "M. Ramteke" never splits across lines
      add(p, document.createTextNode(part.replace(/\b([A-Z]\.) /g, '$1\u00a0')));
    });
    return p;
  }

  var TYPES = { journal: 'Journal', conference: 'Conference' };
  var GROUPS = [['published', 'Published'], ['submitted', 'Submitted'], ['in-preparation', 'In preparation']];

  function renderPublications(items, me) {
    if (!items.length) return hideSection('publications');
    var statuses = GROUPS.map(function (g) { return g[0]; });
    items.forEach(function (p) {
      if (statuses.indexOf(p.status) < 0 || !TYPES.hasOwnProperty(p.type)) {
        console.warn('Check status/type of publication: ' + p.title);
      }
    });
    GROUPS.forEach(function (g, n) {
      var inGroup = items.filter(function (p) {
        var i = statuses.indexOf(p.status);
        return (i < 0 ? statuses.length - 1 : i) === n;
      });
      if (!inGroup.length) return;
      var ul = el('ul');
      inGroup.forEach(function (p) {
        var li = el('li', '', 'pub');
        li.dataset.type = TYPES.hasOwnProperty(p.type) ? p.type : '';
        var foot = el('div', '', 'pub-foot');
        if (TYPES.hasOwnProperty(p.type)) add(foot, el('span', TYPES[p.type], 'chip'));
        list(p.links).filter(function (l) { return l.url; }).forEach(function (l) {
          var a = link(l);
          a.setAttribute('aria-label', a.textContent + ': ' + p.title);
          add(foot, a);
        });
        add(ul, add(li, el('h4', p.title), p.authors && authors(p.authors, me),
          p.venue && el('p', p.venue, 'venue'), foot));
      });
      var group = el('div', '', 'pub-group');
      group.dataset.status = g[0];
      add(byId('pub-list'), add(group, el('h3', g[1]), ul));
    });

    var filters = byId('pub-filters');
    filters.hidden = false;
    filters.addEventListener('click', function (e) {
      var button = e.target.closest('button');
      if (!button) return;
      var want = button.dataset.filter;
      filters.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === button));
      });
      byId('pub-list').querySelectorAll('.pub-group').forEach(function (group) {
        var shown = 0;
        group.querySelectorAll('.pub').forEach(function (li) {
          li.hidden = want !== 'all' && li.dataset.type !== want;
          if (!li.hidden) shown++;
        });
        group.hidden = !shown;
      });
    });
  }

  function renderProjects(items) {
    if (!items.length) return hideSection('projects');
    items.forEach(function (p) {
      var meta = [p.where, p.when].filter(Boolean).join(' · ');
      var links = null;
      if (list(p.links).length) {
        links = el('p');
        list(p.links).forEach(function (l) { if (l.url) add(links, link(l), document.createTextNode(' ')); });
      }
      add(byId('project-list'), add(el('article', '', 'card'),
        el('h3', p.title), meta && el('p', meta, 'meta'), p.summary && el('p', p.summary), links, chips(p.tags)));
    });
  }

  function renderCV(cv) {
    function row(label, items, cls, draw) {
      items = list(items);
      if (!items.length) return;
      var ul = el('ul', '', cls);
      items.forEach(function (item) {
        var li = el('li');
        draw(li, item);
        add(ul, li);
      });
      add(byId('cv-list'), add(el('div', '', 'cv-row'), el('h3', label), ul));
    }
    function entry(li, title, x) {
      var meta = null;
      if (x.place || x.when) {
        meta = el('p', x.place, 'meta');
        if (x.when) add(meta, document.createTextNode(x.place ? '\u00a0· ' : ''), el('span', x.when, 'when'));
      }
      add(li, el('h4', title), meta, x.detail && el('p', x.detail, 'detail'));
    }
    function plain(li, text) { li.textContent = text; }

    row('Education', cv.education, '', function (li, x) { entry(li, x.degree, x); });
    row('Research experience', cv.experience, '', function (li, x) { entry(li, x.title, x); });
    row('Skills', cv.skills, 'cv-skills', function (li, x) {
      add(li, el('strong', x.group), document.createTextNode(' ' + (x.items || '')));
    });
    row('Coursework', cv.coursework, 'chips cv-courses', plain);
    row('Achievements', cv.achievements, 'cv-plain', plain);
    row('Service', cv.service, 'cv-plain', plain);
    row('Beyond work', cv.beyond ? [cv.beyond] : [], 'cv-plain', plain);
    if (!byId('cv-list').firstChild && byId('cv-download').hidden) hideSection('cv');
  }

  /* ── Theme toggle ─────────────────────────────────────────────────────── */
  function initTheme() {
    var button = byId('theme-toggle');
    var dark = window.matchMedia('(prefers-color-scheme: dark)');
    function current() {
      return root.getAttribute('data-theme') || (dark.matches ? 'dark' : 'light');
    }
    function paint() {
      var next = current() === 'dark' ? 'light' : 'dark';
      button.textContent = next;
      button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      // once the visitor has chosen, browser chrome follows the choice rather than the OS
      if (root.hasAttribute('data-theme')) {
        var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
        document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.content = bg; });
      }
    }
    button.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
      paint();
      document.dispatchEvent(new Event('themechange'));
    });
    if (dark.addEventListener) dark.addEventListener('change', paint);
    button.hidden = false;
    paint();
  }

  /* ── Current section in the nav ───────────────────────────────────────── */
  function initSpy() {
    var links = document.querySelectorAll('.nav a');
    var sections = Array.prototype.slice.call(document.querySelectorAll('#top, main > section'));
    var current;
    function mark() {
      var shown = sections.filter(function (s) { return !s.hidden; });
      var now = shown[0];
      shown.forEach(function (s) { if (s.getBoundingClientRect().top <= innerHeight * 0.35) now = s; });
      if (scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 2) now = shown[shown.length - 1];
      if (now === current) return;
      current = now;
      links.forEach(function (a) {
        if (a.hash !== '#' + now.id) return a.removeAttribute('aria-current');
        a.setAttribute('aria-current', 'true');
        // keep the marked link visible in the scrollable row on phones
        var ul = a.closest('ul');
        var box = ul.getBoundingClientRect();
        var r = a.getBoundingClientRect();
        if (r.left < box.left) ul.scrollLeft -= box.left - r.left;
        else if (r.right > box.right - 24) ul.scrollLeft += r.right - box.right + 24;
      });
    }
    addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    mark();
  }

  initTheme();
  setText('year', String(new Date().getFullYear()));

  var site = window.SITE;
  if (!site) {
    console.warn('window.SITE is missing: check js/data.js');
    ['research', 'publications', 'projects', 'cv'].forEach(hideSection);
  } else {
    var missing = ['profile', 'research', 'publications', 'projects', 'cv'].filter(function (k) { return !site[k]; });
    if (missing.length) console.warn('window.SITE has no: ' + missing.join(', '));
    if (site.profile) renderProfile(site.profile);
    renderResearch(list(site.research));
    renderPublications(list(site.publications), site.me);
    renderProjects(list(site.projects));
    renderCV(site.cv || {});
  }
  initSpy();

  // Sections were empty when the browser first jumped to the #anchor, so jump again.
  if (location.hash.length > 1) {
    var target = byId(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }
})();
