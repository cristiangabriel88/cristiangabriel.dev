/** Split an element's text into masked words (and optionally characters). Keeps an accessible label. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone) return Array.from(el.querySelectorAll<HTMLElement>('.w-mask > span'));
  const text = el.textContent || '';
  el.setAttribute('aria-label', text.trim().replace(/\s+/g, ' '));
  const words = text.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="w-mask" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  el.dataset.splitDone = '1';
  return Array.from(el.querySelectorAll<HTMLElement>('.w-mask > span'));
}

export function splitChars(el: HTMLElement): HTMLElement[] {
  const text = el.textContent || '';
  el.setAttribute('aria-label', text);
  el.innerHTML = Array.from(text)
    .map((c) => (c === ' ' ? ' ' : `<span class="ch" aria-hidden="true">${c}</span>`))
    .join('');
  return Array.from(el.querySelectorAll<HTMLElement>('.ch'));
}
