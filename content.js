/* Nany — a cute cat. MV3 content script (transplanted from the live preview).
 * Lives on the footer border: random-walk in the middle 80% track, cursor-tracking
 * square eyes, click = hands-up + hearts, double-click = kitten (follows mother,
 * silent, long drops are fatal Minecraft-style). Adult Nany randomly says cute
 * paraphrased lines (10k-quote generator). Mounted in a closed shadow root. */
(() => {
  'use strict';
  if (window.__nanyLoaded) return;
  window.__nanyLoaded = true;

  const SETTINGS = { speech: true, wander: true };
  const CSS_TEXT = "  #cats {\n    position: fixed;\n    inset: 0;\n    pointer-events: none;\n    z-index: 10;\n  }\n  .cat {\n    --flip: 1;\n    position: fixed;\n    bottom: 0;\n    cursor: grab;\n    touch-action: none;\n    user-select: none;\n    -webkit-user-select: none;\n    pointer-events: auto;\n  }\n  .cat.dragging { cursor: grabbing; }\n\n  .catInner {\n    position: relative;\n    width: 100%;\n    height: 100%;\n    transform: scaleX(var(--flip));\n    transform-origin: 50% 100%;\n  }\n  .catInner.walking { animation: walk-step .3s ease-in-out infinite alternate; }\n  .catInner.reacting { animation: react-pop .55s ease forwards; }\n\n  .catImg {\n    display: block;\n    width: 100%;\n    height: 100%;\n    image-rendering: pixelated;\n    -webkit-user-drag: none;\n    pointer-events: none;\n  }\n\n  .pupil {\n    position: absolute;\n    width: 6%;\n    aspect-ratio: 1;\n    border-radius: 12%;\n    background: #262233;\n    transform: translate(-50%, -50%);\n    transition: opacity .15s ease;\n    pointer-events: none;\n  }\n  .pupil.left  { left: 41.8%; top: 76.2%; }\n  .pupil.right { left: 54.3%; top: 76.2%; }\n  .face-show .pupil { opacity: 0; }\n\n  .blush {\n    position: absolute;\n    width: 16%;\n    height: 9%;\n    border-radius: 50%;\n    background: radial-gradient(ellipse, #ff8fab, rgba(255,143,171,0) 70%);\n    opacity: 0;\n    transition: opacity .25s ease;\n    transform: translate(-50%, -50%);\n    pointer-events: none;\n  }\n  .blush.left  { left: 35.5%; top: 79.3%; }\n  .blush.right { left: 60.5%; top: 79.3%; }\n  .face-show .blush { opacity: .9; }\n\n  .smile {\n    position: absolute;\n    left: 48%;\n    top: 80.5%;\n    width: 13%;\n    height: 7%;\n    border-bottom: 3px solid #4a2f28;\n    border-radius: 0 0 999px 999px;\n    transform: translateX(-50%);\n    opacity: 0;\n    transition: opacity .25s ease;\n    pointer-events: none;\n  }\n  .face-show .smile { opacity: 1; }\n\n  .hearts {\n    position: absolute;\n    inset: 0;\n    pointer-events: none;\n    z-index: 5;\n  }\n  .heart {\n    position: absolute;\n    color: #ff5c8a;\n    text-shadow: 0 2px 8px rgba(255,92,138,.45);\n    animation: heart-float 1s ease-out forwards;\n    pointer-events: none;\n  }\n\n  /* Minecraft sky cloud: SVG stepped-cloud silhouette, translucent fill,\n     crisp dark outline, tail built into the path. Text sits above it. */\n  .meowBubbleWrap {\n    position: absolute;\n    bottom: calc(100% - 26px);\n    left: 50%;\n    transform: translateX(calc(-50% + var(--bubble-shift, 0px)));\n    transform-origin: 50% 100%;\n    width: max-content;\n    max-width: min(460px, calc(100vw - 24px));\n    min-width: min(148px, calc(100vw - 24px));\n    opacity: 0;\n    visibility: hidden;\n    transition: opacity .38s cubic-bezier(.22,.9,.3,1), visibility .38s, bottom .18s ease-out;\n    pointer-events: none;\n    z-index: 6;\n  }\n  .meowBubbleWrap.show {\n    opacity: 1;\n    visibility: visible;\n  }\n  .catInner.reacting ~ .meowBubbleWrap { bottom: calc(100% + 2px); }\n  .bubbleSvg {\n    position: absolute;\n    left: 0;\n    top: 0;\n    overflow: visible;\n    transform-origin: 50% 100%;\n    filter: drop-shadow(0 4px 10px rgba(31,41,54,.10));\n  }\n  .meowBubbleWrap.show .bubbleSvg { animation: bubble-pop .38s cubic-bezier(.22,.9,.3,1); }\n  @keyframes bubble-pop {\n    from { transform: scale(.94) translateY(6px); }\n    to { transform: scale(1) translateY(0); }\n  }\n  .meowBubble {\n    position: relative;\n    z-index: 2;\n    color: #1c2733;\n    font: 600 20px/1.27 Inter, -apple-system, \"SF Pro Text\", \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n    letter-spacing: -.2px;\n    text-align: center;\n    padding: 28px 29px 27px;\n    white-space: normal;\n    overflow-wrap: break-word;\n    text-wrap: balance;\n  }\n  .bubbleText { position: relative; z-index: 2; }\n\n  .catInner.dying { animation: mc-death .9s ease forwards; }\n  @keyframes mc-death {\n    0%   { transform: scaleX(var(--flip)) rotate(0deg); filter: none; opacity: 1; }\n    15%  { filter: sepia(1) saturate(4) hue-rotate(-45deg) brightness(1.5); }\n    45%  { transform: scaleX(var(--flip)) rotate(-14deg) translateY(2px); }\n    100% { transform: scaleX(var(--flip)) rotate(-88deg) translateY(6px); opacity: .85; filter: grayscale(.5); }\n  }\n\n  .puff {\n    position: absolute;\n    border-radius: 50%;\n    background: radial-gradient(circle, #d4d4d4, #a9a9a9);\n    pointer-events: none;\n    animation: puff-out .6s ease-out forwards;\n  }\n  @keyframes puff-out {\n    from { opacity: .9; transform: scale(.5); }\n    to   { opacity: 0; transform: scale(2.2) translateY(-10px); }\n  }\n\n  .catShadow {\n    position: absolute;\n    left: 50%;\n    bottom: -4px;\n    width: 72%;\n    height: 10px;\n    border-radius: 50%;\n    background: radial-gradient(ellipse, rgba(0,0,0,.30), rgba(0,0,0,0) 70%);\n    filter: blur(1px);\n    transform: translateX(-50%);\n    pointer-events: none;\n  }\n\n  @media (prefers-reduced-motion: reduce) {\n    .catInner.walking, .catInner.reacting, .catInner.dying, .puff { animation: none; }\n    .heart { animation-duration: .01s; }\n    .meowBubbleWrap { transition: none; }\n    .meowBubbleWrap.show .bubbleSvg { animation: none; }\n  }\n\n  .cat:focus-visible { outline: 3px solid #4285F4; outline-offset: 2px; }\n  .visually-hidden {\n    position: absolute; width: 1px; height: 1px; overflow: hidden;\n    clip-path: inset(50%); white-space: nowrap;\n  }\n\n  @keyframes walk-step {\n    from { transform: scaleX(var(--flip)) translateY(0) rotate(-1.8deg); }\n    to   { transform: scaleX(var(--flip)) translateY(-3px) rotate(1.8deg); }\n  }\n  @keyframes react-pop {\n    0%   { transform: scaleX(var(--flip)) scale(1) translateY(0); }\n    30%  { transform: scaleX(var(--flip)) scale(1.15) translateY(-9px) rotate(-3deg); }\n    50%  { transform: scaleX(var(--flip)) scale(1.08) translateY(0) rotate(1deg); }\n    70%  { transform: scaleX(var(--flip)) scale(1.12) translateY(-6px) rotate(2.5deg); }\n    100% { transform: scaleX(var(--flip)) scale(1.07) translateY(0); }\n  }\n  @keyframes heart-float {\n    0%   { opacity: 0; transform: translateY(8px) scale(.6); }\n    25%  { opacity: 1; }\n    100% { opacity: 0; transform: translateY(-64px) scale(1.2) rotate(12deg); }\n  }";

  const host = document.createElement('div');
  host.id = 'nany-host';
  Object.assign(host.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '2147483000' });
  (document.body || document.documentElement).appendChild(host);
  const shadow = host.attachShadow({ mode: 'closed' });
  const styleEl = document.createElement('style');
  styleEl.textContent = CSS_TEXT;
  shadow.appendChild(styleEl);
  const stage = document.createElement('div');
  stage.id = 'cats';
  shadow.appendChild(stage);
  const liveRegion = document.createElement('div');
  liveRegion.className = 'visually-hidden';
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  document.body.appendChild(liveRegion);

const IMG = {
      idle: chrome.runtime.getURL('images/cat_nany_idle.png'),
      walk1: chrome.runtime.getURL('images/cat_nany_walk1.png'),
      walk2: chrome.runtime.getURL('images/cat_nany_walk2.png'),
      react: chrome.runtime.getURL('images/cat_nany_react.png'),
    };
    Object.values(IMG).forEach((src) => { const i = new Image(); i.src = src; });

    /* stage provided by host preamble */
    const cats = [];
    const MAX_CATS = 6;

    const clamp = (v, lo, hi) => (hi < lo ? lo : Math.min(hi, Math.max(lo, v)));
    const snap6 = (v) => Math.round(v / 6) * 6;
    const rand = (lo, hi) => lo + Math.random() * (hi - lo);

    /* Footer track: middle 80% of screen width (10% blocked each side). */
    const trackBoundsFor = (w) => {
      const min = 0.10 * window.innerWidth;
      const max = Math.max(min, 0.90 * window.innerWidth - w);
      return { min, max };
    };

    /* global cursor for eye tracking */
    let mouseX = null, mouseY = null, lastMouse = 0;
    document.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      lastMouse = performance.now();
    });

    const setFrame = (c, name) => {
      if (c.frame === name) return;
      c.frame = name;
      c.img.src = IMG[name];
    };

    const setDir = (c, d) => {
      if (c.dir === d) return;
      c.dir = d;
      c.wrap.style.setProperty('--flip', d);
    };

    const advanceStep = (c, now, ms) => {
      if (c.dead || c.dragging || now < c.reactUntil) return;
      if (now < c.stepAt) return;
      c.stepIdx = (c.stepIdx + 1) % 4;
      setFrame(c, WALK_FRAMES[c.stepIdx]);
      c.stepAt = now + ms;
    };
    const stopWalking = (c) => {
      c.inner.classList.remove('walking');
      c.stepAt = 0;
      if (performance.now() < c.reactUntil) return;
      setFrame(c, 'idle');
    };
    const stepMsFor = (c) => clamp((c.size * 0.35) / Math.max(1, c.speed) * 1000, 90, 260);

    const spawnHearts = (c) => {
      if (c.heartsEl.childElementCount > 36) return;
      const scale = c.size / 128;
      const count = c.size >= 100 ? 12 : 8;
      for (let i = 0; i < count; i++) {
        const h = document.createElement('span');
        h.className = 'heart';
        h.textContent = '♥';
        h.style.left = rand(5, 88) + '%';
        h.style.top = rand(2, 32) + '%';
        h.style.fontSize = Math.max(8, rand(14, 28) * scale) + 'px';
        c.heartsEl.appendChild(h);
        setTimeout(() => h.remove(), 1050);
      }
    };

    const react = (c) => {
      if (!c || c.dead || c.dragging) return;
      const now = performance.now();
      c.reactUntil = now + 1600;
      c.walkMode = 'idle';
      c.walkUntil = now + 1600 + rand(0, 1500);
      c.inner.classList.remove('walking');
      setFrame(c, 'react');
      c.inner.classList.add('reacting', 'face-show');
      spawnHearts(c);
      if (!c.isBaby) showBrain(c, true);
      clearTimeout(c.reactTimer);
      c.reactTimer = setTimeout(() => {
        setFrame(c, 'idle');
        c.inner.classList.remove('reacting', 'face-show');
      }, 1600);
    };

    const spawnBaby = (parent) => {
      if (parent.dead) return;
      const alive = cats.filter((o) => !o.dead).length;
      if (alive >= MAX_CATS) { react(parent); return; }
      const now = performance.now();
      if (now - (parent.lastSpawnAt || 0) < 400) { react(parent); return; }
      parent.lastSpawnAt = now;
      const size = clamp(Math.round(parent.size * rand(0.45, 0.62)), 40, 96);
      const b = trackBoundsFor(size);
      const usedSlots = new Set(cats.filter((o) => o.isBaby && !o.dead).map((o) => o.slotIdx));
      let slotIdx = 0;
      while (slotIdx < SLOTS.length && usedSlots.has(slotIdx)) slotIdx++;
      const baby = createCat({ size, x: rand(b.min, b.max), baby: true, parent, slotIdx });
      react(parent);
      baby.spawnReactTimer = setTimeout(() => {
        if (!baby.dead && !baby.dragging) react(baby);
      }, 180);
    };

    /* ---- Nany's brain: moments paraphrased from Arpit × Nabiya chats (Nany says them in her own words, not verbatim) ----
       Her words, his words, and their shared lexicon. Adult Nany randomly
       tells these to the user. Babies only say meow (separate rule). */
    const NANY_BRAIN = [
      'accha, aapko noodles pasand hai',
      'lagta hai kambal se uthna aapko bilkul pasand nahi',
      'aapki autocorrect toh kaafi cute nikli',
      'aap chopped mein bhi pyaare lagte ho',
      'kitne pyaare ho aap, dhyaan se dekho toh pata chalta hai',
      'aapko kisi ki aadat lag gayi hai, sach batao',
      'aap besties wale mood mein lag rahe ho, sirf mere?',
      'aap toh devoted type ke nikle',
      'aapko compliments bich bich mein milte rahenge, ok?',
      'miss ho rahe ho aap, highkey',
      'aapki yaad bahut aati hai',
      '17 saal ki baatein baaki hain aapke saath',
      'aap dil se shukriya kehne wale insaan ho',
      'aapki mehnat dekh kar koi bhi melt ho jayega',
      'kash aap paas wale mulk se hote',
      'aapko Androon Lahore dikhana tha kisi ko',
      'aap raat bhar jaagne wale nikle, 20 minute wala insta scene khatm',
      'aap cringe karte ho aur bilkul free lagte ho',
      'aapko yourmom bolna best deflection lagta hai',
      'aap pretty ho, soul aur face dono se, yaad rakho',
      'aapki Gullu wali loyalty toh pakki hai',
      'aap sapno mein bhi manifestation karte ho, jk',
      'issok ho jayega, aap tension na lo',
      'pucchi attack aapko pasand hai, x10',
      'aapko lym bolna bhi aata hai',
      "aap 6ft ho, saamne 5'2 khadi cat hai, phir bhi pakka besties agar aap nahi badle",
      'aap dhokhebaz nikle',
      'aap paglu ho gaye ho',
      'jawnu title aapko wapas chahiye tha, hai na?',
      'billi bulana aapko pasand hai',
      'aap bandar wale mood mein ho',
      'bouna pro max energy hai aapki',
      'aap pagal cutie mashhoor ho',
      'shokha mat bano aap',
      'aap itne fattu kyun ho?',
      'chapri gang aapka favourite lagta hai',
      'aap par lanat hai, love u 3 times bolo curse utaarna hai',
      'KEEP WHAT? aapka purana sawal',
      'bata kar jana aapka rule hai, sab ko pata hai',
      'y matlab yourlipbalm, aap maths wale nikle',
    ];
    /* 10k-quote engine: slots mined from the whole chats, combined live.
       Full generated set on file: outputs/nany_quotes_10k.txt */
    const BRAIN_SLOTS = {
      pasand: ['noodles', 'chai', 'maggi', 'compliments', 'pucchi', 'photos', 'reels', 'coding', 'website banana', 'late-night baatein', 'Gullu ko support karna', 'autocorrect ki galtiyan', 'kambal mein ghusna', 'Saraiki gaane', 'story edit karna', 'dp filter chuna', 'chess khelna', 'screenshots lena', 'voice notes', 'sticker bhej na', 'late night reels', 'crochet ki baatein', 'apni mehnat dikhana', 'bata-kr-jana rule', 'photo dawai lena'],
      wale: ['raat bhar jaagne wale', 'devoted type ke', 'shokha', 'fattu', 'paglu', 'chapri gang wale', 'manifestation karne wale', 'kambal lover', 'photo dawai wale', 'test tension wale', 'story edit karne wale', 'compliments wale', 'sirf 20 minute insta wale', 'only-mine wale', 'bata-kr-jana rule wale', 'KEEP WHAT sawal wale'],
      tease: ['dhokhebaz', 'paglu', 'bandar', 'bouna pro max', 'chapri', 'fattu', 'shokha', 'cutie', 'pagal cutie', 'billi'],
      call: ['jawnu', 'pagluuu', 'billi', 'bandar', 'bouna', 'cutie', 'dhokhebaz'],
      quality: ['pyaare', 'cute', 'premium', 'devoted', 'dil wale', 'mehnat wale', 'sabse alag', 'bestie material', 'compliment-worthy', 'yaad rehne wale'],
      moment: ['autocorrect wali pehli baat', 'noodles kambal wala scene', 'website banane wali raat', 'Gullu finale wali raat', 'lanat wala curse', 'KEEP WHAT wala sawal', 'bata-kr-jana wala rule', "5'2 vs 6ft wali baat", 'yourmom wala deflection', 'chopped wala compliment', 'photo dawai wali baat', 'story edit karne wali raat', 'test wali tension', '30 min rukne wali baat', 'Androon Lahore wali sair', 'Rabisa ko screenshot wali baat', 'dp filter chune wali shaam', 'hospital wali raat ki baat', 'crochet vs coding wali baat', 'late night jagne wali aadat'],
      place: ['Androon Lahore', 'Gulberg ke cafes', 'Dubai meetup wali baat', 'India-Pak wali dooriyan', 'boards March wali tension', 'fun-fair wali shaam', 'hospital wali raat', 'tuition wali shaam'],
      time: ['highkey', 'bahut zyada', 'raat ko', 'subah subah', 'chupke se', 'dil se'],
      tail: ['hai na?', 'sach batao', 'ok?', 'yaad rkhi', 'suno na', 'yawr', 'kamaal hai aap', 'pakka wala scene', 'sach mein'],
      rule: ['bata-kr-jana', 'KEEP WHAT', 'lanat wala', 'only mine', 'photo dawai wala', 'story post wala', 'night-owl wala', 'compliments wala'],
      prefix: ['suno na, ', 'accha suno, ', 'arre wah, ', 'ek baat bataun, ', 'hmm, ', 'dekho na, ', 'oye, ', 'sun lo, '],
    };
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const genBrainLine = () => {
      const S = BRAIN_SLOTS;
      const t = Math.random();
      let base;
      if (t < 0.14) base = 'accha, aapko ' + pick(S.pasand) + ' pasand hai';
      else if (t < 0.26) base = 'lagta hai aap ' + pick(S.wale) + ' nikle';
      else if (t < 0.36) base = 'aap ' + pick(S.tease) + ' lagte ho, sach mein';
      else if (t < 0.48) base = pick(S.moment) + ' yaad aayi, aapki wajah se';
      else if (t < 0.58) base = 'aap ' + pick(S.time) + ' miss ho rahe ho';
      else if (t < 0.68) base = 'aap ' + pick(S.quality) + ' ho, ' + pick(S.tail);
      else if (t < 0.78) base = pick(S.call) + ', ' + pick(S.tail);
      else if (t < 0.86) base = pick(S.place) + ' wali baat mein aap yaad aaye';
      else if (t < 0.94) base = 'aapka ' + pick(S.rule) + ' wala rule toh pakka hai, ' + pick(S.tail);
      else {
        const pa = pick(S.pasand);
        let pb = pick(S.pasand);
        if (pb === pa) pb = pick(S.pasand);
        base = 'sach batao, aapko ' + pa + ' zyada pasand hai ya ' + pb + '?';
      }
      if (Math.random() < 0.5) base = pick(S.prefix) + base;
      if (Math.random() < 0.5 && !base.endsWith('?')) {
        const tail = pick(S.tail);
        if (!base.toLowerCase().endsWith(tail.toLowerCase())) base += ', ' + tail;
      }
      return base;
    };

    let brainBag = [];
    let lastBrainLine = '';
    const recentBrainLines = [];
    const nextBrainLine = () => {
      let line;
      if (Math.random() < 0.35) {
        if (!brainBag.length) {
        brainBag = [...NANY_BRAIN];
        for (let i = brainBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [brainBag[i], brainBag[j]] = [brainBag[j], brainBag[i]];
        }
      }
        line = brainBag.pop();
      } else {
        line = genBrainLine();
      }
      let guard = 0;
      while (recentBrainLines.includes(line) && guard++ < 3) line = genBrainLine();
      recentBrainLines.push(line);
      if (recentBrainLines.length > 6) recentBrainLines.shift();
      lastBrainLine = line;
      return line;
    };
    /* Hug-fit: bubble width/font sized to the quote (short = bigger type, tight box). */
    const BUBBLE_TIERS = [
      { max: 26, fs: 21, lh: 1.24, pad: '27px 27px 26px', cap: 372 },
      { max: 48, fs: 20, lh: 1.27, pad: '28px 29px 27px', cap: 416 },
      { max: 72, fs: 19, lh: 1.30, pad: '28px 31px 28px', cap: 448 },
      { max: Infinity, fs: 18, lh: 1.33, pad: '29px 33px 29px', cap: 460 },
    ];
    const sizeBubble = (c, line) => {
      if (!c?.cloud || !c.bubbleText) return false;
      const t = BUBBLE_TIERS.find((x) => line.length <= x.max);
      const mobile = window.innerWidth < 480;
      const fs = t.fs - (mobile ? 2 : 0);
      const cap = mobile ? Math.min(t.cap, window.innerWidth - 56) : t.cap;
      c.cloud.style.fontSize = fs + 'px';
      c.cloud.style.lineHeight = t.lh;
      c.cloud.style.padding = t.pad;
      c.bubble.style.width = 'max-content';
      let natural = 0;
      try {
        c.bubbleText.style.whiteSpace = 'nowrap';
        natural = c.cloud.offsetWidth;
      } finally {
        c.bubbleText.style.whiteSpace = '';
      }
      if (!natural) return false;
      const maxW = Math.max(0, Math.min(460, window.innerWidth - 24));
      const target = clamp(Math.min(natural, cap, maxW), Math.min(148, maxW), maxW);
      c.bubble.style.width = target + 'px';
      c.bubbleLine = line;
      return true;
    };

    /* Cloud path measured 1:1 to the rendered bubble. Core rect inset 14px;
       bumps protrude outward beyond it, text padding (36px sides) keeps every
       glyph inside the core by construction. Tail apex compensates shift. */
    /* Minecraft sky cloud: flat-bottom slab, 3 rectangular top lobes,
       stepped end tapers, stepped flat-tip tail. No side bumps. */
    const cloudPath = (w, h, tailX) => {
      const up = clamp(snap6(w * .055), 12, 24);   // lobe protrusion above slab
      const sad = clamp(snap6(up / 2), 6, 12);     // saddle depth between lobes
      const T = up, B = h;
      const x1 = snap6(w * .15), x2 = snap6(w * .32), x3 = snap6(w * .40),
            x4 = snap6(w * .62), x5 = snap6(w * .68), x6 = snap6(w * .85);
      const tx = clamp(snap6(tailX), 24, w - 24);
      const pts = [
        [6, T], [x1, T], [x1, 0], [x2, 0], [x2, sad], [x3, sad],
        [x3, 0], [x4, 0], [x4, sad], [x5, sad], [x5, 0], [x6, 0], [x6, T],
        [w - 6, T], [w - 6, B],
        [tx + 12, B], [tx + 12, B + 6], [tx + 6, B + 6], [tx + 6, B + 12],
        [tx - 6, B + 12], [tx - 6, B + 6], [tx - 12, B + 6], [tx - 12, B],
        [6, B],
      ];
      return 'M' + pts.map((p) => Math.round(p[0]) + ' ' + Math.round(p[1])).join(' L ') + ' Z';
    };
    const layoutBubble = (c) => {
      if (!c || !c.bubble || !c.bubbleSvg || !c.bubblePath) return;
      const w = c.bubble.offsetWidth;
      const h = c.bubble.offsetHeight;
      if (!w || !h) return false;
      const cr = c.wrap.getBoundingClientRect();
      const center = cr.left + cr.width / 2;
      let shift = clamp(center - w / 2, 10, Math.max(10, window.innerWidth - 10 - w)) - (center - w / 2);
      shift = clamp(shift, -(w / 2 - 40), w / 2 - 40);
      const shiftPx = Math.round(shift);
      c.bubble.style.setProperty('--bubble-shift', shiftPx + 'px');
      const tailX = clamp(w / 2 - shiftPx, 40, w - 40);
      c.bubbleLastCenter = center;
      const key = w + '|' + h + '|' + tailX;
      if (c._bubbleKey !== key) {
        c._bubbleKey = key;
        c.bubbleSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + (h + 12));
        c.bubbleSvg.style.width = w + 'px';
        c.bubbleSvg.style.height = (h + 12) + 'px';
        c.bubblePath.setAttribute('d', cloudPath(w, h, tailX));
      }
      return true;
    };

    const showBrain = (c, force = false) => {
      if (!c || c.isBaby || c.dead || c.dragging || document.hidden || !SETTINGS.speech) return;
      const now = performance.now();
      if (!force && now < (c.nextBrainAt || 0)) return;
      const line = nextBrainLine();
      c.bubbleText.textContent = line;
      const live = liveRegion;
      if (live) live.textContent = line;
      if (sizeBubble(c, line) && layoutBubble(c)) c.bubble.classList.add('show');
      clearTimeout(c.bubbleTimer);
      c.bubbleTimer = setTimeout(() => c.bubble.classList.remove('show'), clamp(2600 + line.length * 35, 3000, 6000));
      c.nextBrainAt = now + rand(18000, 35000);
    };

    /* kittens are silent by design — no meow code */

    /* ---- Minecraft kitten death: long drop = tip over + puff, gone ---- */
    const spawnPuffs = (c) => {
      const scale = c.size / 128;
      for (let i = 0; i < 8; i++) {
        const p = document.createElement('span');
        p.className = 'puff';
        const s = rand(10, 22) * scale;
        p.style.width = s + 'px';
        p.style.height = s + 'px';
        p.style.left = rand(15, 80) + '%';
        p.style.bottom = rand(0, 25) + '%';
        c.heartsEl.appendChild(p);
        setTimeout(() => p.remove(), 650);
      }
    };

    const killKitten = (c) => {
      c.dead = true;
      c.wrap.style.pointerEvents = 'none';
      c.snapToken++;
      if (c.pendingReact) { clearTimeout(c.pendingReact); c.pendingReact = null; }
      if (c.spawnReactTimer) { clearTimeout(c.spawnReactTimer); c.spawnReactTimer = null; }
      clearTimeout(c.reactTimer);
      clearTimeout(c.bubbleTimer);
      c.bubble?.classList.remove('show');
      c.inner.classList.remove('walking', 'reacting', 'face-show');
      c.pupils.forEach((p) => { p.style.transform = 'translate(-50%, -50%) translate(0px,0px) scaleY(1)'; });
      setFrame(c, 'idle');
      /* hard accelerating fall to the border */
      c.wrap.style.transition = 'top 320ms cubic-bezier(.55,.06,.85,.5)';
      c.wrap.style.top = (window.innerHeight - c.size) + 'px';
      setTimeout(() => {
        c.inner.classList.add('dying');
        spawnPuffs(c);
      }, 330);
      setTimeout(() => {
        const i = cats.indexOf(c);
        if (i >= 0) cats.splice(i, 1);
        c.wrap.remove();
      }, 1300);
    };

    const SLOTS = [-1, 1, -2, 2, -3, 3, -4, 4];
    let zCounter = 10;
    let bubbleSeq = 0;

    const createCat = ({ size = 128, x = null, baby = false, parent = null, slotIdx = 0 } = {}) => {
      const wrap = document.createElement('div');
      wrap.className = 'cat';
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'button');
      wrap.setAttribute('aria-label', baby ? 'kitten Nany' : 'Nany the cat');
      wrap.style.width = size + 'px';
      wrap.style.height = size + 'px';
      wrap.style.zIndex = String(zCounter++);

      const inner = document.createElement('div');
      inner.className = 'catInner';
      const img = document.createElement('img');
      img.className = 'catImg';
      img.src = IMG.idle;
      img.alt = 'Nany the cat';
      img.draggable = false;
      inner.appendChild(img);

      const pupils = [];
      ['left', 'right'].forEach((side) => {
        const p = document.createElement('div');
        p.className = 'pupil ' + side;
        inner.appendChild(p);
        pupils.push(p);
      });
      ['left', 'right'].forEach((side) => {
        const b = document.createElement('div');
        b.className = 'blush ' + side;
        inner.appendChild(b);
      });
      const smile = document.createElement('div');
      smile.className = 'smile';
      inner.appendChild(smile);

      const heartsEl = document.createElement('div');
      heartsEl.className = 'hearts';

      /* speech bubble: adult Nany only. Kittens stay silent (no meow). */
      let bubble = null;
      let bubbleText = null;
      let bubbleSvg = null;
      let bubblePath = null;
      let cloud = null;
      if (!baby) {
        bubble = document.createElement('div');
        bubble.className = 'meowBubbleWrap';
        const NS = 'http://www.w3.org/2000/svg';
        bubbleSvg = document.createElementNS(NS, 'svg');
        bubbleSvg.setAttribute('class', 'bubbleSvg');
        bubbleSvg.setAttribute('aria-hidden', 'true');
        const gid = 'mcg' + (++bubbleSeq);
        const defs = document.createElementNS(NS, 'defs');
        const grad = document.createElementNS(NS, 'linearGradient');
        grad.setAttribute('id', gid);
        grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0');
        grad.setAttribute('x2', '0'); grad.setAttribute('y2', '1');
        [['0', '#ffffff', '0.97'], ['0.55', '#eef3f8', '0.93'], ['1', '#d7e2ec', '0.90']].forEach(([off, col, op]) => {
          const stop = document.createElementNS(NS, 'stop');
          stop.setAttribute('offset', off);
          stop.setAttribute('stop-color', col);
          stop.setAttribute('stop-opacity', op);
          grad.appendChild(stop);
        });
        defs.appendChild(grad);
        bubbleSvg.appendChild(defs);
        bubblePath = document.createElementNS(NS, 'path');
        bubblePath.setAttribute('fill', 'url(#' + gid + ')');
        bubblePath.setAttribute('stroke', '#26313d');
        bubblePath.setAttribute('stroke-opacity', '0.55');
        bubblePath.setAttribute('stroke-width', '2');
        bubblePath.setAttribute('stroke-linejoin', 'miter');
        bubblePath.setAttribute('stroke-miterlimit', '4');
        bubbleSvg.appendChild(bubblePath);
        bubble.appendChild(bubbleSvg);
        cloud = document.createElement('div');
        cloud.className = 'meowBubble';
        bubbleText = document.createElement('span');
        bubbleText.className = 'bubbleText';
        cloud.appendChild(bubbleText);
        bubble.appendChild(cloud);
      }

      const shadow = document.createElement('div');
      shadow.className = 'catShadow';
      wrap.appendChild(shadow);
      wrap.appendChild(inner);
      wrap.appendChild(heartsEl);
      if (bubble) wrap.appendChild(bubble);
      stage.appendChild(wrap);

      const c = {
        wrap, inner, img, pupils, heartsEl, shadow, bubble, bubbleText, bubbleSvg, bubblePath, cloud, size,
        isBaby: baby,
        follow: parent,
        slotIdx,
        slot: baby ? SLOTS[slotIdx % SLOTS.length] : 0,
        dead: false,
        bubbleTimer: null,
        nextBrainAt: performance.now() + rand(2000, 4000),
        blinkUntil: 0,
        nextBlink: performance.now() + rand(2400, 5200),
        frame: 'idle',
        walkMode: 'idle',
        walkUntil: performance.now() + rand(1200, 3200),
        dir: Math.random() < 0.5 ? -1 : 1,
        speed: 55,
        reactUntil: 0,
        reactTimer: null,
        stepIdx: 0,
        stepAt: 0,
        dragging: false,
        pendingReact: null,
        glanceX: 0, glanceY: 0, glanceUntil: 0,
        pupilX: 0, pupilY: 0,
        snapToken: 0,
      };
      cats.push(c);
      setDir(c, c.dir);

      const b = trackBoundsFor(size);
      wrap.style.left = (x !== null ? clamp(x, b.min, b.max) : rand(b.min, b.max)) + 'px';
      wrap.style.bottom = '0px';

      /* --- drag + click + double-click (same rules for every cat) --- */
      let offX = 0, offY = 0, downX = 0, downY = 0, downAt = 0;
      let activePointerId = null;

      wrap.addEventListener('pointerdown', (e) => {
        if (c.dead || activePointerId !== null) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        activePointerId = e.pointerId;
        if (c.pendingReact) { clearTimeout(c.pendingReact); c.pendingReact = null; }
        if (c.spawnReactTimer) { clearTimeout(c.spawnReactTimer); c.spawnReactTimer = null; }
        c.snapToken++;
        const r = wrap.getBoundingClientRect();
        wrap.style.transition = 'none';
        wrap.style.left = r.left + 'px';
        wrap.style.top = r.top + 'px';
        wrap.style.bottom = 'auto';
        offX = e.clientX - r.left;
        offY = e.clientY - r.top;
        downX = e.clientX;
        downY = e.clientY;
        downAt = performance.now();
        c.dragging = true;
        wrap.classList.add('dragging');
        try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
        e.preventDefault();
      });

      wrap.addEventListener('pointermove', (e) => {
        if (!c.dragging || e.pointerId !== activePointerId) return;
        const tb = trackBoundsFor(size);
        wrap.style.left = clamp(e.clientX - offX, tb.min, tb.max) + 'px';
        wrap.style.top = clamp(e.clientY - offY, 0, window.innerHeight - size) + 'px';
      });

      const release = (e) => {
        if (!c.dragging || c.dead) return;
        if (e && activePointerId !== null && e.pointerId !== activePointerId) return;
        activePointerId = null;
        c.dragging = false;
        wrap.classList.remove('dragging');
        c.walkMode = 'idle';
        c.walkUntil = performance.now() + rand(800, 2300);
        c.inner.classList.remove('walking');
        if (performance.now() >= c.reactUntil) setFrame(c, 'idle');

        const moved = e ? Math.hypot(e.clientX - downX, e.clientY - downY) : 999;
        const quick = performance.now() - downAt < 450;
        if (moved < 6 && quick) {
          c.lastTapAt = performance.now();
          c.lastTapX = downX;
          c.lastTapY = downY;
          c.pendingReact = setTimeout(() => { c.pendingReact = null; react(c); }, 240);
        }

        /* kittens dropped from long height die (Minecraft rules).
           Adult Nany is unharmed — she just snaps back to track. */
        const releaseTop = parseFloat(wrap.style.top) || 0;
        const fallHeight = (window.innerHeight - size) - releaseTop;
        const lethalHeight = Math.max(240, window.innerHeight * 0.38);
        if (c.isBaby && fallHeight > lethalHeight) {
          killKitten(c);
          return;
        }

        /* back to nearest point on footer track */
        c.snapUntil = performance.now() + 380;
        const token = ++c.snapToken;
        wrap.style.transition = 'top 350ms cubic-bezier(.2,.7,.3,1.15)';
        wrap.style.top = (window.innerHeight - size) + 'px';
        setTimeout(() => {
          if (c.snapToken !== token || c.dragging) return;
          wrap.style.transition = '';
          wrap.style.top = '';
          wrap.style.bottom = '0px';
        }, 380);
      };
      wrap.addEventListener('pointerup', release);
      wrap.addEventListener('pointercancel', release);

      wrap.addEventListener('dblclick', (e) => {
        if (c.dead) return;
        /* only real double-taps count (two quick stationary taps), not drag pairs */
        const tapOk = c.lastTapAt && performance.now() - c.lastTapAt < 500 &&
          Math.hypot(e.clientX - c.lastTapX, e.clientY - c.lastTapY) < 16;
        if (!tapOk) return;
        if (c.pendingReact) { clearTimeout(c.pendingReact); c.pendingReact = null; }
        spawnBaby(c);
      });

      wrap.addEventListener('keydown', (e) => {
        if (c.dead) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          react(c);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          const tb = trackBoundsFor(size);
          const cur = parseFloat(wrap.style.left) || tb.min;
          wrap.style.left = clamp(cur + (e.key === 'ArrowRight' ? 16 : -16), tb.min, tb.max) + 'px';
        }
      });

      return c;
    };

    window.addEventListener('resize', () => {
      cats.forEach((c) => {
        if (c.dead) return;
        const b = trackBoundsFor(c.size);
        if (c.dragging) {
          const r = c.wrap.getBoundingClientRect();
          c.wrap.style.left = clamp(r.left, b.min, b.max) + 'px';
          c.wrap.style.top = clamp(r.top, 0, Math.max(0, window.innerHeight - c.size)) + 'px';
          return;
        }
        if (performance.now() < (c.snapUntil || 0)) {
          c.snapToken++;
          c.wrap.style.transition = '';
        }
        const left = parseFloat(c.wrap.style.left);
        if (!Number.isNaN(left)) c.wrap.style.left = clamp(left, b.min, b.max) + 'px';
        c.wrap.style.top = '';
        c.wrap.style.bottom = '0px';
        if (c.bubble?.classList.contains('show')) { if (c.bubbleLine) sizeBubble(c, c.bubbleLine); layoutBubble(c); }
      });
    });

    /* ---- per-cat eyes ---- */
    const updateEyes = (c, now) => {
      if (now >= (c.nextBlink || 0)) { c.blinkUntil = now + 120; c.nextBlink = now + rand(2400, 5200); }
      let tx = 0, ty = 0;
      const recentMouse = mouseX !== null && now - lastMouse < 2500;
      if (recentMouse) {
        const r = c.wrap.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.762;
        const dx = mouseX - cx;
        const dy = mouseY - cy;
        const len = Math.hypot(dx, dy) || 1;
        const amp = 2.5 * (c.size / 128);
        tx = clamp((dx / len) * amp, -amp, amp);
        ty = clamp((dy / len) * amp * 0.8, -amp * 0.8, amp * 0.8);
      } else {
        if (now > c.glanceUntil) {
          const amp = 2 * (c.size / 128);
          c.glanceX = rand(-amp, amp);
          c.glanceY = rand(-1.5 * (c.size / 128), 1.5 * (c.size / 128));
          c.glanceUntil = now + rand(1200, 3400);
        }
        tx = c.glanceX;
        ty = c.glanceY;
      }
      c.pupilX += (tx - c.pupilX) * 0.18;
      c.pupilY += (ty - c.pupilY) * 0.18;
      const blink = now < (c.blinkUntil || 0) ? 0.12 : 1;
      c.pupils.forEach((p) => {
        p.style.transform = 'translate(-50%, -50%) translate(' + (c.pupilX * c.dir) + 'px,' + c.pupilY + 'px) scaleY(' + blink + ')';
      });
    };

    /* ---- main loop: legs walking + eyes, every cat ---- */
    const WALK_FRAMES = ['idle', 'walk1', 'idle', 'walk2'];
    let lastTick = performance.now();
    const tickInner = (now) => {
      const dt = Math.min(50, now - lastTick) / 1000;
      lastTick = now;

      cats.forEach((c) => {
        if (c.dead) return;

        /* contact shadow: stays on the floor, shrinks/fades with lift height */
        const sRect = c.wrap.getBoundingClientRect();
        const liftPx = Math.max(0, (window.innerHeight - c.size) - sRect.top);
        const lift = clamp(liftPx / (window.innerHeight || 1), 0, 1);
        c.shadow.style.opacity = String(0.30 * (1 - lift * 0.55));
        c.shadow.style.transform = 'translateX(-50%) translateY(' + liftPx + 'px) scaleX(' + (1 - 0.3 * lift) + ')';

        /* babies: always follow mother (or parent if alive, else main) */
        if (c.isBaby && !c.dragging && now >= c.reactUntil && now >= (c.snapUntil || 0)) {
          const target = (c.follow && cats.includes(c.follow) && !c.follow.dead)
            ? c.follow
            : cats.find((o) => o !== c && !o.isBaby);
          if (target) {
            const tr = target.wrap.getBoundingClientRect();
            const tb = trackBoundsFor(c.size);
            const desired = clamp(
              tr.left + tr.width / 2 + c.slot * (target.size * 0.62 + c.size * 0.55) - c.size / 2,
              tb.min, tb.max
            );
            let x = parseFloat(c.wrap.style.left);
            if (Number.isNaN(x)) x = desired;
            const dx = desired - x;
            if (Math.abs(dx) > 4) {
              const dir = dx > 0 ? 1 : -1;
              setDir(c, dir);
              c.speed = clamp(Math.abs(dx) * 2.4, 45, 300);
              const step = Math.min(Math.abs(dx), c.speed * dt);
              c.wrap.style.left = (x + dir * step) + 'px';
              c.wrap.style.bottom = '0px';
              c.wrap.style.top = '';
              c.inner.classList.add('walking');
              advanceStep(c, now, stepMsFor(c));
            } else {
              stopWalking(c);
            }
          } else {
            stopWalking(c);
          }

          updateEyes(c, now);
          return;
        }

        /* babies never fall through to adult wander (e.g. while snapping) */
        if (c.isBaby) { updateEyes(c, now); return; }

        if (!c.dragging && now >= c.reactUntil) {
          if (now >= c.walkUntil) {
            if (SETTINGS.wander && c.walkMode === 'idle') {
              c.walkMode = 'walking';
              c.speed = rand(40, 85);
              if (Math.random() < 0.5) setDir(c, -c.dir);
              c.inner.classList.add('walking');
              c.stepAt = 0;
              c.walkUntil = now + rand(2000, 5000);
            } else {
              c.walkMode = 'idle';
              stopWalking(c);
              c.walkUntil = now + rand(1000, 4500);
            }
          }

          if (c.walkMode === 'walking') {
            const b = trackBoundsFor(c.size);
            let x = parseFloat(c.wrap.style.left);
            if (Number.isNaN(x)) x = b.min;
            x += c.dir * c.speed * dt;
            if (x >= b.max) { x = b.max; setDir(c, -1); }
            else if (x <= b.min) { x = b.min; setDir(c, 1); }
            c.wrap.style.left = x + 'px';
            c.wrap.style.bottom = '0px';
            c.wrap.style.top = '';

            /* leg cycle: left foot up / both down / right foot up */
            advanceStep(c, now, stepMsFor(c));
          }
        }

        /* keep bubble clamped to viewport while the cat walks under it */
        if (!c.isBaby && c.bubble?.classList.contains('show')) {
          const ctr = (parseFloat(c.wrap.style.left) || 0) + c.size / 2;
          if (Math.abs(ctr - (c.bubbleLastCenter || 0)) > 2) {
            if (layoutBubble(c)) c.bubbleLastCenter = ctr;
          }
        }

        /* Nany's brain: random chat moments, told unprompted */
        if (!c.isBaby && now >= c.reactUntil) showBrain(c);
        updateEyes(c, now);
      });

    };
    let lastTickErrAt = 0;
    const tick = (now) => {
      try { tickInner(now); } catch (err) {
        if (now - lastTickErrAt > 5000) { console.error('[cats] tick', err); lastTickErrAt = now; }
      }
      requestAnimationFrame(tick);
    };

    const mainCatObj = createCat({ size: 128 });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => cats.forEach((c) => {
        if (c.bubble?.classList.contains('show') && c.bubbleLine) { sizeBubble(c, c.bubbleLine); layoutBubble(c); }
      }));
    }
    requestAnimationFrame(tick);

  /* ---- settings wiring (popup: nanyShow / nanySettings) ---- */
  const applyShow = (show) => { host.style.display = show === false ? 'none' : ''; };
  const applySettings = (s) => {
    Object.assign(SETTINGS, s || {});
    if (!SETTINGS.speech) mainCatObj?.bubble?.classList.remove('show');
  };
  chrome.storage.local.get({ nanyShow: true, nanySettings: SETTINGS }, (r) => {
    applyShow(r.nanyShow !== false);
    applySettings(r.nanySettings || {});
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.nanyShow) applyShow(changes.nanyShow.newValue !== false);
    if (changes.nanySettings?.newValue) applySettings(changes.nanySettings.newValue);
  });
})();
