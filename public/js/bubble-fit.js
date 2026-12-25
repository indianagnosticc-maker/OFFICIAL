// Telegram jaisa: size browser naapta hai, ye sirf right side ki khaali jagah hatata hai.
// Rule: width kam karo jab tak bubble ki height na badle (yaani koi line nayi na bane).
(() => {
  const box = document.getElementById("messagesContainer");
  if (!box) return;
  const root = document.documentElement;
  let queued = false;

  let gen = 0;
  const shrink = (b) => {
    const key = [gen, box.clientWidth, root.dataset.pBub, root.dataset.pFs, b.innerHTML].join("|");
    if (b.__fit && b.__fit.k === key && b.__fit.w === b.style.width) return;
    measure(b);
    b.__fit = { k: key, w: b.style.width };
  };
  const measure = (b) => {
    b.style.removeProperty("width");
    if (root.dataset.pBub !== "1" || !b.offsetWidth) return;
    const set = (w) => b.style.setProperty("width", w + "px", "important");
    b.classList.add("ny-measure"); // reaction pill width me nahi gina jaata
    const height = b.offsetHeight;
    // ek line wale message me sikodne ko kuch nahi (aur lambi chat tez khulti hai)
    if (height < 2 * (parseFloat(getComputedStyle(b).lineHeight) || 20)) { b.classList.remove("ny-measure"); return; }
    let lo = 40, hi = b.offsetWidth;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      set(mid);
      if (b.offsetHeight > height || b.scrollWidth > b.clientWidth) lo = mid + 1;
      else hi = mid;
    }
    b.classList.remove("ny-measure");
    set(hi);
  };

  const fit = () => {
    queued = false;
    const atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 2;
    // reply / forward / photo wale bubble ko browser par hi chhodo, warna unka text kat sakta hai
    box.querySelectorAll(".msg-bubble:not(.emo):not(.ph):not(.is-deleted)").forEach((b) => {
      if (!b.__stop && !b.querySelector(".msg-quote,.msg-fwd,.msg-photo")) shrink(b);
    });
    if (atEnd) box.scrollTo({ top: box.scrollHeight, behavior: "instant" });
  };
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(fit); } };

  window.__nyFit = fit;
  new MutationObserver(later).observe(box, { childList: true, subtree: true, characterData: true });
  new MutationObserver(later).observe(root, { attributes: true });
  let width = 0;
  new ResizeObserver(() => { if (box.clientWidth !== width) { width = box.clientWidth; later(); } }).observe(box);
  document.fonts?.ready.then(() => { gen++; later(); });
  later();
})();
