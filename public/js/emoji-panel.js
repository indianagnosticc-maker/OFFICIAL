(function () {
  var btn = document.getElementById('btnAttachFile');
  var panel = document.getElementById('emojiPanel');
  var tabs = document.getElementById('emojiTabs');
  var grid = document.getElementById('emojiGrid');
  var input = document.getElementById('chatInputText');
  if (!btn || !panel || !tabs || !grid || !input) return;

  var SETS = [
    { i: '🕘', n: 'Recent', e: '' },
    { i: '😀', n: 'Smileys', e: '😀 😃 😄 😁 😆 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🤫 🫡 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👻 💀 ☠️ 🤡 👽 🤖 💩' },
    { i: '👍', n: 'People', e: '👍 👎 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 🖐️ ✋ 🖖 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💅 🤳 💪 🦾 🧠 👀 👁️ 👅 👄 🫦 👶 🧒 👦 👧 🧑 👨 👩 🧔 👱 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 💃 🕺 🚶 🏃 🧘' },
    { i: '❤️', n: 'Hearts', e: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❤️‍🔥 ❤️‍🩹 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 💌 💋 💯 💢 💥 💫 💦 💨 🕊️ ✨ 🌟 ⭐ 🔥 🎉 🎊 🎈 🎁 🏆 🥇' },
    { i: '🐶', n: 'Animals', e: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐢 🐍 🦎 🐙 🦑 🦀 🐠 🐟 🐬 🐳 🦈 🐘 🦒 🦓 🐪 🌸 🌹 🌺 🌻 🌼 🌷 🌱 🌴 🌵 🍀 🍁 🌈 ☀️ 🌙 ⛅ ☁️ 🌧️ ⚡ ❄️' },
    { i: '🍕', n: 'Food', e: '🍎 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🥑 🍆 🥕 🌽 🌶️ 🥔 🍞 🧀 🥚 🍳 🥞 🥓 🥩 🍗 🍖 🌭 🍔 🍟 🍕 🌮 🌯 🥙 🍝 🍜 🍣 🍱 🍤 🍙 🍚 🍦 🍩 🍪 🎂 🍰 🍫 🍬 🍭 ☕ 🍵 🥤 🧋 🍺 🍷 🥂 🍹' },
    { i: '⚽', n: 'Things', e: '⚽ 🏀 🏈 ⚾ 🎾 🏐 🎱 🏓 🥊 🎮 🕹️ 🎲 🎯 🎵 🎶 🎤 🎧 🎸 🎹 🎬 📷 📱 💻 ⌨️ 🖥️ 🔋 💡 📚 ✏️ 📌 📎 🔑 🔒 💰 💳 🚗 🚕 🏍️ 🚲 ✈️ 🚀 ⛵ 🏠 🏖️ ⏰ ⌛ 🔔 📢 💬 💭 ✅ ❌ ⚠️ ❓ ❗ 🔴 🟢 🔵 🟡' }
  ];
  SETS.forEach(function (c) { c.list = c.e ? c.e.split(' ') : []; });

  var KEY = 'yukiRecentEmoji', cur = 1;
  function getRecent() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function addRecent(em) {
    var r = getRecent().filter(function (x) { return x !== em; });
    r.unshift(em); r = r.slice(0, 24);
    try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { console.warn(e); }
  }

  tabs.style.setProperty('--n', SETS.length);
  SETS.forEach(function (c, idx) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'emoji-tab'; b.textContent = c.i; b.setAttribute('aria-label', c.n);
    b.addEventListener('click', function () { show(idx, true); });
    tabs.appendChild(b);
  });

  function show(idx, animate) {
    cur = idx;
    tabs.style.setProperty('--k', idx);
    Array.prototype.forEach.call(tabs.children, function (t, i) { t.classList && t.classList.toggle('active', i === idx); });
    var list = idx === 0 ? getRecent() : SETS[idx].list;
    grid.textContent = '';
    if (!list.length) {
      var em = document.createElement('div'); em.className = 'emoji-empty'; em.textContent = 'No recent emoji yet';
      grid.appendChild(em);
    } else {
      var frag = document.createDocumentFragment();
      list.forEach(function (e) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'emoji-item'; b.textContent = e;
        frag.appendChild(b);
      });
      grid.appendChild(frag);
    }
    grid.scrollTop = 0;
    if (animate) { grid.classList.remove('swap'); void grid.offsetWidth; grid.classList.add('swap'); }
  }

  function insert(em) {
    var st = input.selectionStart, en = input.selectionEnd;
    if (typeof st !== 'number') { st = en = input.value.length; }
    input.setRangeText(em, st, en, 'end');
    var pos = st + em.length;
    try { input.setSelectionRange(pos, pos); } catch (e) { console.warn(e); }
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function setOpen(v) {
    if (v) { show(getRecent().length ? 0 : 1, false); }
    panel.classList.toggle('open', v);
    btn.classList.toggle('open', v);
    btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    panel.setAttribute('aria-hidden', v ? 'false' : 'true');
  }

  [btn, panel].forEach(function (el) {
    el.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    el.addEventListener('mousedown',   function (e) { if (e.target.closest('button')) e.preventDefault(); });
  });
  btn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!panel.classList.contains('open')); });
  grid.addEventListener('click', function (e) {
    var it = e.target.closest('.emoji-item');
    if (!it) return;
    var em = it.textContent;
    insert(em); addRecent(em);
  });
  document.addEventListener('pointerdown', function (e) {
    if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
})();
