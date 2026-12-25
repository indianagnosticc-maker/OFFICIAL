(() => {
  const QUICK = ["❤️", "👍", "🔥", "🥰"];
  const EASE = "cubic-bezier(.22,1,.36,1)";
  let box = null;
  const still = () => document.documentElement.dataset.pRm === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || "" });

  function hide() {
    const b = box;
    if (!b) return;
    box = null;
    b.style.pointerEvents = "none";
    if (still()) return b.remove();
    b.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.85)" }], { duration: 180, easing: "ease", fill: "forwards" }).onfinish = () => b.remove();
  }

  function show({ app, menu, left, top, mine, current, pick }) {
    hide();
    const place = (w) => Math.max(10, Math.min(mine ? left + menu.offsetWidth - w : left, app.clientWidth - w - 10));
    const width = 216;
    const x = place(width);
    const y = top - 56;
    const b = box = el("div", "ny-react");
    Object.assign(b.style, { left: x + "px", top: y + "px", width: width + "px", transformOrigin: mine ? "bottom right" : "bottom left" });
    const button = (e) => {
      const n = el("button", "ny-em" + (e === current ? " on" : ""), e);
      n.type = "button";
      n.onclick = () => pick(e);
      return n;
    };
    const bar = el("div", "ny-bar");
    const more = el("button", "ny-more");
    more.type = "button";
    more.setAttribute("aria-label", "All emojis");
    more.innerHTML = '<svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg>';
    bar.append(...QUICK.map(button), more);
    b.append(bar);
    app.append(b);
    if (!still()) {
      b.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(.3,1.35,.5,1)" });
      [...bar.children].forEach((n, i) => n.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 40 + i * 25, easing: EASE, fill: "backwards" }));
    }
    let open = false;
    const morph = (from, to) => {
      Object.assign(b.style, to);
      if (!still()) b.animate([from, to], { duration: 360, easing: EASE });
    };
    const fade = (n) => still() || n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
    const closedStyle = { width: width + "px", height: "48px", left: x + "px", top: y + "px", borderRadius: "24px" };
    more.onclick = () => {
      open = true;
      const all = [...new Set([...QUICK, ...(window.__nyEmojis?.() || []).flatMap((g) => g.list)])];
      const grid = el("div", "ny-grid");
      grid.append(...all.map(button));
      const less = el("button", "ny-more ny-less");
      less.type = "button";
      less.setAttribute("aria-label", "Show fewer");
      less.innerHTML = '<svg viewBox="0 0 24 24"><path d="m7 14 5-5 5 5"/></svg>';
      less.onclick = () => {
        open = false;
        const from = { ...openStyle };
        b.replaceChildren(bar);
        morph(from, closedStyle);
        fade(bar);
        menu.classList.add("open");
      };
      const w = Math.min(320, app.clientWidth - 20);
      const openStyle = { width: w + "px", height: "230px", left: place(w) + "px", top: Math.max(64, Math.min(y, app.clientHeight - 242)) + "px", borderRadius: "18px" };
      b.replaceChildren(grid, less);
      menu.classList.remove("open");
      Object.assign(b.style, openStyle);
      if (still()) return;
      const dx = x - parseFloat(openStyle.left), dy = y - parseFloat(openStyle.top);
      b.animate([
        { clipPath: `inset(${dy}px ${w - width - dx}px ${230 - 48 - dy}px ${dx}px round 24px)` },
        { clipPath: "inset(0px 0px 0px 0px round 18px)" },
      ], { duration: 180, easing: EASE });
      fade(grid);
    };
  }

  // reaction bubble ke andar nahi, kone par chipakta hai; bubble aur time waise hi rehte hain
  function chipsCorner(row, msg) {
    const bubble = row.querySelector(".msg-bubble");
    const list = Object.entries(msg.reactions || {});
    row.classList.remove("has-react");
    if (!bubble || msg.deleted || !list.length) return;
    const count = new Map();
    list.forEach(([, e]) => count.set(e, (count.get(e) || 0) + 1));
    const wrap = el("div", "ny-chips");
    count.forEach((n, e) => {
      const c = el("button", "ny-chip");
      c.type = "button";
      c.dataset.em = e;
      c.append(el("span", "ny-chip-em", e));
      if (n > 1) c.append(el("span", "ny-count", String(n)));
      wrap.append(c);
    });
    bubble.append(wrap);
    row.classList.add("has-react");
  }

  function updateCorner(row, msg) {
    const bubble = row.querySelector(".msg-bubble");
    if (!bubble) return;
    const box = bubble.closest(".messages-container") || bubble.parentElement;
    const pinned = box.scrollHeight - box.scrollTop - box.clientHeight < 4;
    const before = getComputedStyle(row).marginBottom;
    const old = bubble.querySelector(":scope > .ny-chips");
    const had = new Set([...(old?.querySelectorAll(".ny-chip") || [])].map((c) => c.dataset.em));
    old?.remove();
    chipsCorner(row, msg);
    const bottom = () => { if (pinned) box.scrollTo({ top: box.scrollHeight, behavior: "instant" }); };
    bottom();
    if (still() || !row.isConnected) return;
    bubble.querySelectorAll(":scope > .ny-chips > .ny-chip").forEach((c) => {
      if (!had.has(c.dataset.em)) c.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: EASE });
    });
    const after = getComputedStyle(row).marginBottom;
    if (before === after) return;
    const move = row.animate([{ marginBottom: before }, { marginBottom: after }], { duration: 220, easing: EASE });
    const follow = () => { bottom(); if (move.playState === "running") requestAnimationFrame(follow); };
    follow();
  }

  // bubble mode = kone wala pill, bina bubble = pehle jaisa (original)
  function chipsPlain(row, msg, uid, person) {
    const bubble = row.querySelector(".msg-bubble");
    const list = Object.entries(msg.reactions || {});
    if (!bubble || msg.deleted || !list.length) return;
    const groups = new Map();
    list.forEach(([who, e]) => groups.set(e, [...(groups.get(e) || []), who]));
    const wrap = el("div", "ny-chips");
    groups.forEach((users, e) => {
      const c = el("button", "ny-chip" + (users.includes(uid) ? " on" : ""));
      c.type = "button";
      c.dataset.em = e;
      c.append(el("span", "ny-chip-em", e));
      users.slice(0, 3).forEach((who) => {
        const p = person?.(who) || {};
        const av = p.src ? Object.assign(el("img", "ny-av"), { src: p.src, alt: "" }) : el("span", "ny-av", (p.name || "?").charAt(0).toUpperCase());
        c.append(av);
      });
      if (users.length > 3) c.append(el("span", "ny-count", "+" + (users.length - 3)));
      wrap.append(c);
    });
    bubble.append(wrap);
  }

  // same row, new pills: the bubble slides open or shut frame by frame
  function updatePlain(row, msg, uid, person) {
    const bubble = row.querySelector(".msg-bubble");
    if (!bubble) return;
    bubble.__stop?.();
    const box = bubble.closest(".messages-container") || bubble.parentElement;
    const pinned = box.scrollHeight - box.scrollTop - box.clientHeight < 4;
    const h = bubble.offsetHeight;
    const old = bubble.querySelector(":scope > .ny-chips");
    const had = new Set([...(old?.querySelectorAll(".ny-chip") || [])].map((c) => c.dataset.em));
    old?.remove();
    bubble.style.removeProperty("width");
    bubble.__fit = null;
    chipsPlain(row, msg, uid, person);
    window.__nyFit?.();
    if (still() || !bubble.isConnected) return;
    const nh = bubble.offsetHeight;
    const fresh = bubble.querySelector(":scope > .ny-chips");
    fresh?.querySelectorAll(".ny-chip").forEach((c) => {
      if (!had.has(c.dataset.em)) c.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: EASE });
    });
    const set = (k, v) => bubble.style.setProperty(k, v, "important");
    const position = bubble.style.position;
    set("box-sizing", "border-box");
    set("overflow", "hidden");
    if (getComputedStyle(bubble).position === "static") set("position", "relative");
    let raf = 0;
    const start = performance.now();
    const done = () => {
      cancelAnimationFrame(raf);
      bubble.__stop = null;
      ["box-sizing", "overflow", "height"].forEach((k) => bubble.style.removeProperty(k));
      bubble.style.position = position;
    };
    const frame = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 260));
      const k = 1 - Math.pow(1 - t, 3);
      set("height", h + (nh - h) * k + "px");
      if (pinned) box.scrollTo({ top: box.scrollHeight, behavior: "instant" });
      if (t < 1) raf = requestAnimationFrame(frame);
      else done();
    };
    bubble.__stop = done;
    frame(start);
  }

  const bubbles = () => document.documentElement.dataset.pBub === "1";
  const chips = (row, msg, uid, person) => {
    row.__react = [msg, uid, person];
    (bubbles() ? chipsCorner : chipsPlain)(row, msg, uid, person);
  };
  const update = (row, msg, uid, person) => {
    row.__react = [msg, uid, person];
    (bubbles() ? updateCorner : updatePlain)(row, msg, uid, person);
  };
  let mode = bubbles();
  new MutationObserver(() => {
    if (mode === bubbles()) return;
    mode = bubbles();
    document.querySelectorAll("#messagesContainer .chat-message-row").forEach((row) => {
      if (!row.__react) return;
      const bubble = row.querySelector(".msg-bubble");
      bubble?.__stop?.();
      bubble?.querySelector(":scope > .ny-chips")?.remove();
      row.classList.remove("has-react");
      chips(row, ...row.__react);
    });
    window.__nyFit?.();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-p-bub"] });

  window.__nyReact = { show, hide, chips, update };
})();
