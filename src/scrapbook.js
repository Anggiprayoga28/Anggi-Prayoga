'use strict';

const $ = (query, parent = document) => parent.querySelector(query);
const $$ = (query, parent = document) => [...parent.querySelectorAll(query)];
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 720px) and (orientation: portrait), (max-width: 650px)');
const header = $('.masthead');
const sections = $$('.bar nav a').map(link => ({ link, target: $(link.hash) }));
const clamp = n => Math.max(0, Math.min(1, n));

// Each clipping path is reused across resizes. Its outline stays fixed between visits.
function cutEdges() {
  let seed = 832;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const ns = 'http://www.w3.org/2000/svg';
  const defs = $('.symbols defs');
  function create(name, count, ratio, roughness, mode = 'paper') {
    const clip = document.createElementNS(ns, 'clipPath');
    clip.setAttribute('id', name);
    clip.setAttribute('clipPathUnits', 'objectBoundingBox');
    const shape = document.createElementNS(ns, 'polygon');
    const points = [];
    const add = (x, y) => points.push(x.toFixed(5) + ',' + y.toFixed(5));
    const fibre = x => (random() * .87 + Math.sin(43 * x) * .09 + .16) * roughness;
    function edge(t, side) {
      const n = fibre(t);
      if (mode === 'header') return side ? .018 * (1 + Math.sin(t * 95)) + n : 0;
      if (mode === 'foot') return side ? 0 : .16 + .096 * Math.sin(t * -31) + .07 * Math.cos(17 * t) + n;
      if (mode === 'blue') return .024 + .018 * Math.sin(16 * t + 1 + side) + .011 * Math.cos(33 * t) + n;
      return n;
    }
    const vertical = Math.max(9, Math.round(count / ratio));
    for (let i=0; i<=count; i++) add(i/count, edge(i/count, 0));
    if (mode === 'paper') for (let i=1; i<vertical; i++) add(1-fibre(i/vertical)/ratio, i/vertical);
    for (let i=count; i>=0; i--) add(i/count, 1-edge(i/count, 1));
    if (mode === 'paper') for (let i=vertical-1; i>0; i--) add(fibre(i/vertical)/ratio, i/vertical);
    shape.setAttribute('points', points.join(' '));
    clip.append(shape);
    defs.append(clip);
    return 'url(#' + name + ')';
  }
  const torn = [
    create('edge-1', 64, .95, .033),
    create('edge-2', 72, .93, .04),
    create('edge-3', 66, .87, .036),
    create('edge-4', 74, .84, .035)
  ];
  const short = create('edge-short', 96, 2.3, .053);
  const wide = create('edge-wide', 175, 5, .055);
  const title = create('edge-title', 238, 3.9, .077);
  const tape = create('edge-tape', 110, 3.4, .032);
  function use(el, path) { el.style.setProperty('--edges', path); }
  $$('.tile,.github-stamp,.opening-mark,.opening-mark .scrap,[data-page]').forEach((el,i) => use(el,torn[i%4]));
  $$('.tab,.cv,.number,.yellow-button,.step h3,.tech-list span,.player,.sql,.bar .ink-link,.all-projects').forEach(el=>use(el,short));
  $$('.tape').forEach(el=>use(el,tape));
  $$('.role,.email,.linkedin-notes').forEach(el=>use(el,wide));
  $$('.gallery-heading h2,.stack-title strong,#experience-title,#voices-title').forEach(el=>use(el,title));
  use($('.invite'),create('edge-letter', 275, 2.25, .036));
  use(header,create('edge-nav', 580, 12, .055, 'header'));
  use($('.process .rip'),create('edge-process', 710, 1.35, .019, 'blue'));
  use($('footer .rip'),create('edge-footer', 680, 8, .07, 'foot'));
}

function setupIntro() {
  if (!root.classList.contains('intro')) return;
  const start = performance.now();
  const display = $('.progress');
  const opening = $('.opening');
  const controller = new AbortController();
  const finish = () => {
    controller.abort();
    clearTimeout(window.introGuard);
    root.classList.remove('intro');
  };
  const skip = () => {
    finish();
    root.classList.remove('arrive');
  };
  ['pointerdown','keydown','wheel','touchstart','hashchange'].forEach(event => {
    window.addEventListener(event, skip, { passive:true, once:true, signal:controller.signal });
  });
  $$('.tile').forEach((el,i) => el.style.setProperty('--n', i));
  root.classList.add('arrive');
  function update(now) {
    if (!root.classList.contains('intro')) return;
    const t = clamp((now-start)/1150);
    const pct = Math.round(100 * (1 - (1-t)**1.85));
    display.textContent = pct + '%';
    display.style.setProperty('--done',pct+'%');
    if (t < 1) requestAnimationFrame(update);
    else {
      opening.classList.add('lift');
      setTimeout(finish, 530);
      setTimeout(() => root.classList.remove('arrive'), 2800);
    }
  }
  requestAnimationFrame(update);
}

function setupPlayer() {
  const song = $('#song');
  const player = $('.player');
  const wave = $('.wave');
  const status = $('#music-status');
  for (let i=0; i<19; i++) {
    const bar = document.createElement('i');
    bar.style.setProperty('--beat', (.34 + (i*7%9)/18) + 's');
    bar.style.animationDelay = -(i*13%17)/20+'s';
    wave.append(bar);
  }
  song.volume = .58;
  const refresh = () => {
    const playing = !song.paused && !song.ended;
    player.setAttribute('aria-pressed', String(playing));
    $('#player-action').textContent = playing ? 'Jeda ' : 'Putar ';
  };
  for (const event of ['play','pause','ended']) song.addEventListener(event,refresh);
  player.addEventListener('click', async () => {
    status.textContent = '';
    if (!song.paused) return song.pause();
    try {
      await song.play();
    } catch (err) {
      if (err.name !== 'AbortError') status.textContent = 'Audio belum bisa diputar.';
      refresh();
    }
  });
}

// Keep the signed letters readable without JavaScript. The cards quote the
// marked sentence in each letter, so the summary and the reader stay in sync.
function setupLetters() {
  const originals = $('.letters');
  const notes = $$('.letter', originals);
  const stack = $('.postcards');
  const slots = $('.postcard-slots');
  const reader = $('#letter-reader');
  const count = notes.length;
  const indexAt = n => (n + count) % count;
  const name = i => $('h3', notes[i]).textContent;
  let first = 0, reading = 0;
  const spread = () => smallScreen.matches ? 1 : 2;
  const pageOf = i => i - i % spread();
  const number = n => String(n+1).padStart(2,'0');
  const card = $('#postcard-layout');

  // Stack the cards in the same grid row. Even the longest quotation fits
  // without moving the controls when the reader turns the page.
  const cards = notes.map((note,i)=>{
    const btn = card.content.firstElementChild.cloneNode(true);
    btn.dataset.note = i;
    $('.card-date',btn).append($('time',note).cloneNode(true));
    $('.card-voice',btn).textContent = $('.excerpt',note).textContent;
    $('.card-voice',btn).lang = $('blockquote',note).lang;
    $('.card-author',btn).textContent = name(i);
    $('.card-job',btn).textContent = $('.byline span',note).textContent;
    $('.read-letter .sr-only',btn).textContent = ' rekomendasi dari ' + name(i);
    btn.addEventListener('click',()=>read(i));
    slots.append(btn);
    return btn;
  });

  function showPage(start, announce = true) {
    first = pageOf(start);
    const end = Math.min(count, first + spread());
    const mentioned = [];
    cards.forEach((btn,i)=>{
      btn.inert = i<first || i>=end;
      if (!btn.inert) mentioned.push(name(i));
    });
    const pages = end-first === 1 ? number(first) : number(first)+'–'+number(end-1);
    $('.quote-position').textContent = pages+' / '+count;
    if (announce) $('#quote-status').textContent = pages+' dari '+count+' rekomendasi. '+mentioned.join(' dan ')+'.';
  }

  function turn(step) {
    const focused = slots.contains(document.activeElement);
    const next = step > 0 ? first + spread() : first - 1;
    showPage(next >= count ? 0 : indexAt(next));
    if (focused) cards[first].focus({preventScroll:true});
  }

  function read(i) {
    reading = indexAt(i);
    const note = notes[reading];
    $('#reader-name').textContent = name(reading);
    $('.reader-info').replaceChildren($('.byline',note).cloneNode(true), $('time',note).cloneNode(true));
    const body = $('.reader-text');
    body.replaceChildren($('blockquote',note).cloneNode(true));
    body.scrollTop = 0;
    $('.reader-count').textContent = number(reading)+' / '+count;
    if (!reader.open) reader.showModal();
    else $('[role=status]',reader).textContent = 'Rekomendasi '+(reading+1)+' dari '+count+'. '+name(reading);
  }

  reader.addEventListener('close', ()=>{
    if (pageOf(reading)!==first) showPage(reading);
    const opener = cards[reading];
    opener.focus({preventScroll:true});
    const r = opener.getBoundingClientRect();
    if (r.top >= innerHeight || r.bottom < header.offsetHeight) opener.scrollIntoView({block:'center'});
  });
  $$('[data-read]',reader).forEach(btn=>{
    btn.addEventListener('click',()=>read(reading+Number(btn.dataset.read)));
  });
  $$('[data-quote-turn]',stack).forEach(btn=>{
    btn.addEventListener('click',()=>turn(Number(btn.dataset.quoteTurn)));
  });
  function arrows(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key==='ArrowRight' ? 1 : -1;
    if (reader.open) read(reading+step);
    else turn(step);
  }
  reader.addEventListener('keydown',arrows);
  stack.addEventListener('keydown',arrows);
  onSwipe(slots,turn);
  onSwipe($('.reader-text'),step=>read(reading+step));
  smallScreen.addEventListener('change',()=>{
    const focused = slots.contains(document.activeElement);
    const index = focused ? Number(document.activeElement.dataset.note) : first;
    showPage(index,false);
    if (focused) cards[index].focus({preventScroll:true});
    requestAnimationFrame(measureStrings);
  });
  showPage(0,false);
  stack.hidden = false;
  originals.hidden = true;
}

function onSwipe(area, move) {
  let swipe;
  area.addEventListener('touchstart',e=>{
    swipe = e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  area.addEventListener('touchcancel',()=>{ swipe=null; });
  area.addEventListener('touchend',e=>{
    if (!swipe || e.touches.length) return;
    const dx=e.changedTouches[0].clientX-swipe.clientX;
    const dy=e.changedTouches[0].clientY-swipe.clientY;
    swipe=null;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.75) move(dx<0?1:-1);
  },{passive:true});
}

function setupDialogs() {
  for (const dialog of $$('dialog')) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
  }
}

// Attach a player only to the open project. Keep the original photo for the
// gallery, the enlarged image and the poster while the first frame loads.
function playProjectVideo(panel,viewer) {
  const link = $('.project-movie',panel);
  if (!link) return;

  const photo = $('.expanded',panel);
  const frame = $('#film-layout').content.firstElementChild.cloneNode(true);
  const player = $('video',frame);
  const error = $('.movie-error',frame);
  const download = $('a',error);
  const source = link.getAttribute('href');
  let objectURL = null;

  $('b',frame).textContent = $('.caption b',photo).textContent;
  $('small',frame).textContent = $('.caption small',photo).textContent;
  $('#film-description',frame).textContent = link.dataset.description + ' Tanpa audio.';
  player.setAttribute('aria-label','Video '+panel.dataset.name+' ('+$('span',link).textContent+')');
  player.poster = $('img',photo).src;
  player.muted = true;
  download.download = link.download;
  photo.hidden = true;
  photo.before(frame);

  function play() {
    // The controls still work if the browser blocks automatic playback.
    player.play().catch(()=>{});
  }

  function handleVideoError() {
    if (!frame.isConnected) return;
    if (player.srcObject && objectURL) {
      player.srcObject = null;
      player.src = objectURL;
      play();
    } else {
      error.hidden = false;
    }
  }

  function loadVideo(source) {
    const prefix = 'data:video/mp4;base64,';
    if (!source.startsWith(prefix)) {
      player.src = source;
      download.href = source;
      return;
    }

    const encoded = source.slice(prefix.length);
    let bytes;
    if (Uint8Array.fromBase64) {
      bytes = Uint8Array.fromBase64(encoded);
    } else {
      const decoded = atob(encoded);
      bytes = new Uint8Array(decoded.length);
      for (let i=0; i<bytes.length; i++) bytes[i] = decoded.charCodeAt(i);
    }
    objectURL = URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
    download.href = objectURL;

    // WebKit can lose frames when seeking large Blob URLs from file://.
    // Hand the embedded, fragmented H.264 file directly to its media buffer.
    const format = 'video/mp4; codecs="avc1.640028"';
    if (window.MediaSource?.isTypeSupported(format)) {
      try {
        const media = new MediaSource();
        player.srcObject = media;
        media.addEventListener('sourceopen',()=>{
          if (player.srcObject !== media) return;
          try {
            const buffer = media.addSourceBuffer(format);
            buffer.addEventListener('updateend',()=>{
              if (media.readyState === 'open') media.endOfStream();
            },{once:true});
            buffer.appendBuffer(bytes);
          } catch {
            handleVideoError();
          }
        },{once:true});
        return;
      } catch {
        // Some browsers only accept a live MediaStream as srcObject.
      }
    }
    player.src = objectURL;
  }

  // A pause requested on the video itself must survive a scroll or photo preview.
  let inView = true;
  let wasPlaying = false;
  function updatePlayback() {
    if (!frame.isConnected || document.pictureInPictureElement===player) return;
    if (!inView || viewer.open || document.hidden) {
      if (!player.paused && !player.ended) {
        wasPlaying = true;
        player.pause();
      }
    } else if (wasPlaying) {
      wasPlaying = false;
      play();
    }
  }

  const events = new AbortController();
  const options = {signal:events.signal};
  const observer = window.IntersectionObserver && new IntersectionObserver(entries=>{
    inView = entries[entries.length-1].isIntersecting;
    updatePlayback();
  });
  observer?.observe(player);
  document.addEventListener('visibilitychange',updatePlayback,options);
  $('.zoom',panel)?.addEventListener('click',updatePlayback,options);
  viewer.addEventListener('close',updatePlayback,options);
  player.addEventListener('error',handleVideoError,options);
  try {
    loadVideo(source);
    play();
  } catch {
    download.href = source;
    error.hidden = false;
  }

  return function stop() {
    events.abort();
    observer?.disconnect();
    player.pause();
    if (player.srcObject) player.srcObject = null;
    player.removeAttribute('src');
    player.load();
    if (objectURL) URL.revokeObjectURL(objectURL);
    frame.remove();
    photo.hidden = false;
  };
}

// The seven contributions are grouped by responsibility. Project links open
// the corresponding album page without duplicating its images or player.
function setupWorkRecord(showProject) {
  const dialog = $('#optimal-record');
  const opener = $('.record-open');
  const tabs = $$('[role="tab"]', dialog);

  function select(tab) {
    for (const item of tabs) {
      const selected = item === tab;
      item.tabIndex = selected ? 0 : -1;
      item.setAttribute('aria-selected', String(selected));
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      panel.hidden = !selected;
      if (selected) panel.scrollTop = 0;
    }
  }

  opener.hidden = false;
  opener.addEventListener('click',()=>{
    select(tabs[0]);
    dialog.showModal();
  });

  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(tab));
    tab.addEventListener('keydown',event=>{
      const keys = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:tabs.length-1};
      if (!Object.hasOwn(keys,event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const next = tabs[(keys[event.key]+tabs.length)%tabs.length];
      select(next);
      next.focus();
    });
  });

  for (const link of $$('.record-links a',dialog)) {
    link.addEventListener('click',event=>{
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      dialog.close();
      showProject(link.hash.slice(1));
    });
  }
}


function setupProjects() {
  const works = $('#projek');
  const gallery = $('.collection',works);
  const details = $('.details',works);
  const panels = $$('.project-detail',works);
  const album = $('#album-cards');
  const template = $('#card-layout');
  const directory = $('#directory');
  const viewer = $('#project-viewer');
  let stopVideo;
  // Split the final four projects into two pairs instead of leaving a lone card.
  const pages = [];
  for (let start=0; start<panels.length;) {
    const size = panels.length-start===4 ? 2 : 3;
    const end = Math.min(start+size,panels.length);
    pages.push({start,end});
    start = end;
  }
  const count = pages.length;
  const pageFor = index => pages.findIndex(({end})=>index<end);
  const number = n => String(n+1).padStart(2,'0');
  const scroll = block => ({block,behavior:reduceMotion.matches ? 'instant' : 'smooth'});
  let page = 0, current = 0;

  function siteLink(source,name) {
    const link = source.cloneNode(false);
    link.className = 'site-link';
    link.setAttribute('aria-label','Buka situs '+name+' di tab baru');
    link.title = 'Buka situs '+name;
    link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>';
    return link;
  }

  // Keep the detail articles as the single source of names, screenshots and links.
  const cards = panels.map((panel,i)=>{
    const group = pages[pageFor(i)];
    const slot = i-group.start;
    const site = $('.detail-links a',panel);
    const {cardSrc,name,owner,tag,type} = panel.dataset;
    const src = $('img',panel).getAttribute('src');
    const label = $('.caption b',panel).textContent;
    const card = template.content.firstElementChild.cloneNode(true);
    const button = $('button',card);
    card.dataset.slot = slot;
    card.dataset.slug = panel.id;
    button.dataset.project = i;
    button.setAttribute('aria-description',name);
    button.setAttribute('aria-controls',panel.id);
    card.style.setProperty('--delay',[.08,.22,.37][slot]+'s');
    $('i',card).className = ['pin','tape','pin blue'][slot];
    $('.number',card).textContent = number(i);
    const photo = new Image();
    photo.alt = '';
    photo.loading = 'lazy';
    photo.src = cardSrc || src;
    $('.preview',card).append(photo);
    $('.tagline',card).textContent = tag;
    $('.caption b',card).textContent = label;
    $('.caption small',card).textContent = type;
    $('.caption small',panel).textContent = number(i)+' / '+panels.length;
    album.append(card);
    button.addEventListener('click',()=>openProject(i));

    const row = document.createElement('li');
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.setAttribute('aria-controls',panel.id);
    entry.innerHTML = '<span aria-hidden="true"></span><img alt="" loading="lazy"><span><b></b><small></small></span>';
    $('span',entry).textContent = number(i);
    $('img',entry).src = cardSrc || src;
    $('b',entry).textContent = name;
    $('small',entry).textContent = owner;
    entry.addEventListener('click',()=>{
      directory.close();
      openProject(i);
    });
    row.append(entry);
    const film = $('.project-movie',panel);
    if (film) film.hidden = true;
    if (site) {
      card.append(siteLink(site,name));
      row.append(siteLink(site,name));
    }
    $('ol',directory).append(row);

    $('.expanded',panel).addEventListener('click',()=>backToAlbum());
    $('.next',panel).addEventListener('click',()=>openProject((i+1)%panels.length));
    $('.zoom',panel)?.addEventListener('click',()=>{
      $('#viewer-title').textContent = name;
      const image = $('img',panel).cloneNode();
      image.loading = 'eager';
      $('div',viewer).replaceChildren(image);
      viewer.showModal();
    });
    panel.hidden = true;
    return button;
  });

  const bar = $('.album-controls');
  const next = $('[data-turn="1"]',bar);
  for (let i=0; i<count; i++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scrap';
    button.dataset.page = i;
    button.textContent = String(i+1);
    button.setAttribute('aria-label','Halaman '+(i+1)+' dari '+count);
    next.before(button);
  }
  $('.all-projects span',bar).textContent = 'Semua '+panels.length+' projek';
  const topBar = bar.cloneNode(true);
  topBar.classList.add('album-top');
  gallery.prepend(topBar);
  for (const controls of [bar,topBar]) {
    $('.all-projects',controls).addEventListener('click',()=>{
      directory.showModal();
      $('ol',directory).scrollTop = 0;
    });
    controls.addEventListener('click',event=>{
      const button = event.target.closest('[data-turn],[data-page]');
      if (!button) return;
      const target = button.hasAttribute('data-page') ? +button.dataset.page : page+Number(button.dataset.turn);
      turnPage(target);
      if (controls===bar && smallScreen.matches) {
        $('[data-page="'+page+'"]',topBar).focus({preventScroll:true});
        works.scrollIntoView(scroll('start'));
      }
    });
  }

  function setPage(index) {
    page = (index+count)%count;
    const {start,end} = pages[page];
    album.classList.toggle('paired',end-start===2);
    cards.forEach((card,i)=>{ card.closest('li').hidden = i<start || i>=end; });
    for (const button of $$('[data-page]',gallery)) {
      if (+button.dataset.page===page) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
    const names = panels.slice(start,end).map(panel=>panel.dataset.name);
    $('#page-status').textContent = 'Halaman '+(page+1)+' dari '+count+'. '+names.join(', ')+'.';
  }

  function turnPage(index) {
    const focus = document.activeElement;
    const item = focus.closest('#album-cards li');
    const slot = item ? Number(item.dataset.slot) : -1;
    setPage(index);
    if (slot>=0) {
      const {start,end} = pages[page];
      const photo = cards[Math.min(start+slot,end-1)];
      const sameAction = focus.matches('.site-link') ? '.site-link' : '[data-project]';
      ($(sameAction,photo.closest('li')) || photo).focus({preventScroll:true});
    }
    measureStrings();
  }

  // Keep links opened in another tab on the right project as the reader browses.
  function syncProjectHash(id) {
    if (location.hash.startsWith('#karya-') && location.hash !== '#'+id) {
      history.replaceState(history.state, '', '#'+id);
    }
  }

  function openProject(index, instant=false) {
    stopVideo?.();
    current = index;
    $('img',panels[index]).loading = 'eager';
    gallery.hidden = true;
    details.hidden = false;
    panels.forEach((panel,i)=>{ panel.hidden = i!==current; });
    stopVideo = playProjectVideo(panels[current],viewer);
    $('h3',panels[current]).focus({preventScroll:true});
    measureStrings();
    syncProjectHash(panels[current].id);
    // On short landscape screens the album heading pushes the controls below the fold.
    const landscapeVideo = smallScreen.matches && innerWidth>innerHeight && $('video',panels[current]);
    const options = scroll(smallScreen.matches && !landscapeVideo ? 'start' : 'center');
    if (instant) options.behavior = 'instant';
    (landscapeVideo || works).scrollIntoView(options);
  }

  function backToAlbum(restoreFocus=true) {
    stopVideo?.();
    stopVideo = undefined;
    syncProjectHash(works.id);
    details.hidden = true;
    gallery.hidden = false;
    panels[current].hidden = true;
    setPage(pageFor(current));
    if (restoreFocus) {
      cards[current].focus({preventScroll:true});
      (smallScreen.matches?cards[current]:works).scrollIntoView(scroll('center'));
    }
    measureStrings();
  }

  $('.gallery-back').addEventListener('click',()=>backToAlbum());
  $$('a[href="#projek"]').forEach(a=>a.addEventListener('click',()=>{
    if (!details.hidden) backToAlbum(false);
  }));
  document.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || $('dialog[open]')) return;
    // Arrow keys seek within the film when its native controls have focus.
    if (document.fullscreenElement || (e.target.closest('video') && e.key!=='Escape')) return;
    if (details.hidden && !gallery.contains(e.target)) return;
    const rect = works.getBoundingClientRect();
    if (rect.bottom < innerHeight*.25 || rect.top > innerHeight*.75) return;
    if (e.key==='Escape' && !details.hidden) return backToAlbum();
    if (e.key!=='ArrowRight' && e.key!=='ArrowLeft') return;
    e.preventDefault();
    const direction = e.key==='ArrowRight'?1:-1;
    if (details.hidden) turnPage(page+direction);
    else openProject((current+direction+panels.length)%panels.length);
  });

  function showProject(id, instant=false) {
    const index = panels.findIndex(panel=>panel.id===id);
    if (index>=0) openProject(index, instant);
  }

  window.addEventListener('pagehide',()=> $('video',details)?.pause());
  setupWorkRecord(showProject);
  onSwipe(album,step=>turnPage(page+step));

  gallery.hidden = false;
  details.hidden = true;
  setPage(0);

  // An article targeted by a bookmarked link starts hidden behind the album.
  const followLink = () => {
    if (location.hash.startsWith('#karya-')) showProject(location.hash.slice(1), true);
    else if (location.hash==='#projek' && !details.hidden) backToAlbum(false);
  };
  window.addEventListener('hashchange',followLink);
  window.addEventListener('load',followLink,{once:true});
}

// Work in CSS pixels, relative to the first sheet. Use the actual pin positions
// so the same drawing follows both the desktop and the stacked mobile layout.
let strings = [];
let sectionOffsets = [];
let scrollFrame = 0;
let previousY = window.scrollY;
function measureStrings() {
  root.classList.add("measuring");
  const base = $('#strings').getBoundingClientRect();
  const unit = base.width / 100;
  const mobile = smallScreen.matches;
  const point = (x,y) => (x*unit).toFixed(1)+' '+(y*unit).toFixed(1);
  function pin(selector) {
    const r = $(selector).getBoundingClientRect();
    return {x:(r.left + r.width/2 - base.left)/unit, y:(r.top + r.height/2 - base.top)/unit};
  }
  const pos = (selector,edge='top') => ($(selector).getBoundingClientRect()[edge]-base.top)/unit;
  const hero = pin('#first-pin'), album = pin('#album-pin'), albumEnd = pin('#album-end');
  const job = pin('#job-pin'), school = pin('#school-pin'), quote = pin('#quote-pin');
  const end = mobile ? quote : pin('#quote-end');
  const js = pin('#js-pin'), db = pin('#db-pin'), sign = pin('#sign-pin'), go = pin('#go-pin');
  const reading = $('.collection').hidden;
  const project = pin(reading ? '.project-detail:not([hidden]) .pin' : '.cards li:not([hidden]) .pin');
  const contact = pin('#contact-pin');
  root.classList.remove("measuring");
  const aboutTop = pos('.about'), skillsTop = pos('.skills'), stepsTop = pos('.process');
  const workTop = pos('.works'), workBottom = pos('.works','bottom');
  const p = obj => point(obj.x,obj.y);
  const c = (x1,y1,x2,y2,x,y) => ' C'+point(x1,y1)+' '+point(x2,y2)+' '+point(x,y);
  const start = pnt => 'M'+p(pnt);
  const line1 = mobile ?
    start(hero)+c(-4,hero.y+60,4,aboutTop-2,8,aboutTop+6)
      +c(12,aboutTop+12,0,album.y-5,album.x,album.y) :
    start(hero)+c(0,hero.y+10,1,aboutTop-4,13,aboutTop)
      +c(42,aboutTop+6,13,album.y-4,album.x,album.y);
  const career = mobile ?
    start(albumEnd)+c(103,albumEnd.y+8,95,job.y-12,job.x,job.y)
      +c(100,job.y+20,97,school.y-27,95,school.y-16)
      +c(94,school.y-4,73,school.y-3,school.x,school.y) :
    start(albumEnd)+c(89,albumEnd.y+15,26,job.y-10,job.x,job.y)
      +c(job.x+12,job.y+12,school.x-19,school.y-4,school.x,school.y);
  const letters = mobile ?
    start(school)+c(-5,school.y+9,12,quote.y-66,5,quote.y-31)
      +c(1,quote.y-14,15,quote.y-1,quote.x,quote.y) :
    start(school)+c(113,school.y+10,99,quote.y-10,86,quote.y-6)
      +c(71,quote.y+1,30,quote.y-8,quote.x,quote.y);
  const line2 = mobile ?
    start(end)+c(110,end.y+5,95,skillsTop-23,93,skillsTop-10)
      +c(88,skillsTop+2,44,skillsTop-6,45,skillsTop+16)
      +c(46,js.y-6,29,js.y-13,js.x,js.y)
      +c(2,js.y+4,2,db.y-12,db.x,db.y)
      +c(-4,db.y+7,5,stepsTop-7,14,stepsTop+8) :
    start(end)+c(end.x-2,end.y+13,18,end.y+10,25,skillsTop-9)
      +c(26,skillsTop-4,32,skillsTop-2,33,skillsTop+5)
      +c(34,skillsTop+12,44,skillsTop+21,30,skillsTop+26)
      +c(25,skillsTop+28,28,js.y-2,js.x,js.y)
      +c(15,js.y+1,11,db.y-6,db.x,db.y)
      +c(db.x+6,db.y+6,4,db.y+2,5,db.y+12)
      +c(5,stepsTop-5,14,stepsTop-4,25,stepsTop+6);
  const branch = start(sign)+(mobile ? c(83,sign.y+2,go.x+12,go.y-25,go.x,go.y) : c(sign.x+9,sign.y+.6,go.x-4,go.y-12,go.x,go.y));
  const last = mobile ?
    'M'+point(14,workTop-7)
      +(reading ? c(-3,workTop+7,3,project.y-7,project.x,project.y)
        : c(-1,workTop+10,3,project.y-28,6,project.y-17)+c(8,project.y-7,22,project.y-1,project.x,project.y))
      +c(-5,project.y+15,9,workBottom-23,8,workBottom-11)
      +c(8,workBottom+6,75,workBottom-5,71,workBottom+4)
      +c(68,workBottom+10,20,workBottom+2,contact.x,contact.y) :
    'M'+point(25,workTop-6)+c(10,workTop+1,14,project.y-10,project.x,project.y)
      +(reading
        ? c(23,project.y+26,1,workBottom-11,24,workBottom-4.5)+c(44,workBottom+1,58,workBottom-2,70,workBottom+1.6)
        : c(7,project.y+17,30,workBottom-21,32,workBottom-10)+c(34,workBottom+.5,55,workBottom-1.4,70,workBottom+1.6))
      +c(81,workBottom+5,21,workBottom+1,contact.x,contact.y);
  const pathData = [
    ['#blue-string',line1,hero.y,album.y],
    ['#career-string',career,albumEnd.y,school.y],
    ['#letters-string',letters,school.y,quote.y],
    ['#red-string',line2,end.y,stepsTop],
    ['#short-string',branch,sign.y,go.y],
    ['#last-string',last,workTop-4,contact.y],
  ];
  strings = pathData.map(([id, d, a, b]) => {
    const path = $(id);
    path.setAttribute('d',d);
    path.setAttribute('pathLength','1');
    return {path,start:a*unit,finish:b*unit};
  });
  sectionOffsets = sections.map(({target})=>target.getBoundingClientRect().top+window.scrollY);
  updateScroll();
}

function updateScroll() {
  scrollFrame = 0;
  const y = Math.max(0,window.scrollY);
  const bottom = y + innerHeight;
  const delta = y-previousY;
  if (Math.abs(delta)>4 || y<8) {
    header.classList.toggle('is-hidden',y>header.offsetHeight*1.45 && delta>0);
    previousY = y;
  }
  let active = 0;
  for (let i=1; i<sectionOffsets.length; i++) {
    if (sectionOffsets[i] <= y + innerHeight*.42) active = i;
  }
  if (bottom >= root.scrollHeight-3) active = sections.length-1;
  sections.forEach(({link},i)=>{
    if (active===i) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  for (const {path,start,finish} of strings) {
    const progress = reduceMotion.matches ? 1 : clamp((bottom + innerHeight*.058 - start)/(finish-start));
    path.style.strokeDashoffset = String(1-progress);
    path.style.visibility = progress === 0 ? 'hidden' : 'visible';
  }
}

function watchScroll() {
  window.addEventListener('scroll',()=>{
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  },{passive:true});
  const resizer = new ResizeObserver(measureStrings);
  resizer.observe(document.body);
  document.fonts.ready.then(measureStrings);
  window.addEventListener('resize',measureStrings);
  window.addEventListener('pageshow',measureStrings);
  reduceMotion.addEventListener('change',measureStrings);
  if ('IntersectionObserver' in window) {
    $$('.orbit path, .doodle path, .step .drawing path').forEach(path=>{
      const length = path.getTotalLength();
      if (length > 0) path.style.setProperty('--trace', String(Math.ceil(length)+1));
    });
    const io = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add('shown');
        io.unobserve(target);
      }
    }, {rootMargin:'0px 0px -6% 0px',threshold:0.04});
    $$('.reveal').forEach(el => io.observe(el));
    root.classList.add('enhanced');
  }
  const art = $('.portrait-art');
  const portrait = $('.portrait-wrap');
  art.addEventListener('pointermove', e=>{
    if (reduceMotion.matches || e.pointerType !== 'mouse') return;
    const r = art.getBoundingClientRect();
    portrait.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*3.5+'%');
    portrait.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*2.4+'%');
  });
  art.addEventListener('pointerleave',()=>portrait.removeAttribute('style'));
}
setupIntro();
setupProjects();
cutEdges();
setupPlayer();
setupDialogs();
setupLetters();
measureStrings();
watchScroll();


if (location.protocol === 'file:' && !$('.cv').href.startsWith('data:')) {
  const download = document.createElement('script');
  download.src = 'assets/cv-offline.js';
  document.head.append(download);
}
