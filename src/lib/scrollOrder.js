import ScrollTrigger from 'gsap/ScrollTrigger';

/*
 * ScrollTrigger works out start/end positions in the order triggers were created, and a pin only
 * pushes down the triggers refreshed after it. Sections that build their timelines late (after
 * fonts load, or after a rebuild) would otherwise be measured before the pins above them exist,
 * and two pinned sections end up on screen at once. Sorting by document position fixes that.
 */
const nodeOf = (st) => {
  const el = st.pin || st.trigger;
  return el && el.parentNode && el.parentNode.classList?.contains('pin-spacer') ? el.parentNode : el;
};

const byDocumentOrder = (a, b) => {
  const pa = a.vars.refreshPriority || 0;
  const pb = b.vars.refreshPriority || 0;
  if (pa !== pb) return pb - pa;
  const na = nodeOf(a);
  const nb = nodeOf(b);
  if (!na || !nb || na === nb || !na.isConnected || !nb.isConnected) return 0;
  if (na.contains(nb)) return -1;
  if (nb.contains(na)) return 1;
  return na.compareDocumentPosition(nb) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
};

let frame = 0;

// Sort every trigger top-to-bottom, then refresh. Batched to one call per frame.
export function refreshInOrder() {
  if (typeof window === 'undefined') return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    ScrollTrigger.sort(byDocumentOrder);
    ScrollTrigger.refresh();
  });
}
