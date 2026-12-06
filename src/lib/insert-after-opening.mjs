// Insert a block of HTML straight after an article's opening answer (GROWTH_50X WP5a, 6 Dec 2026).
//
// The article body is rendered markdown: a flat run of top-level elements. The opening answer is the first top-level
// paragraph with text in it (a blockquote such as "Last verified ..." and a picture-only paragraph are skipped). When
// that paragraph is followed straight away by a list (the "short answer" with its bullets) and then by a
// "Prices were checked ..." line, those belong to the answer too and the block goes after them.
// Nothing in the article is changed or removed: the block is only added. With no paragraph at all it goes first.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea']);

/** Top-level elements of an HTML fragment, as { tag, start, end } offsets. Text between them is ignored. */
export function topLevelBlocks(html) {
  const blocks = [];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*?(\/?)>/g;
  let depth = 0;
  let start = -1;
  let openTag = '';
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (closing) {
      depth = Math.max(0, depth - 1);
      if (depth === 0 && start >= 0) {
        blocks.push({ tag: openTag, start, end: re.lastIndex });
        start = -1;
      }
      continue;
    }
    if (VOID.has(tag) || m[3] === '/') {
      if (depth === 0) blocks.push({ tag, start: m.index, end: re.lastIndex });
      continue;
    }
    if (RAW.has(tag)) {
      // Skip to the matching close tag without reading what is inside.
      const close = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
      const closeEnd = close < 0 ? html.length : html.indexOf('>', close) + 1 || html.length;
      if (depth === 0) blocks.push({ tag, start: m.index, end: closeEnd });
      re.lastIndex = closeEnd;
      continue;
    }
    if (depth === 0) {
      start = m.index;
      openTag = tag;
    }
    depth++;
  }
  return blocks;
}

const textOf = (fragment) => fragment.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
const CHECKED_LINE = /^(?:prices|facts|figures)\b[^.]{0,40}\b(?:checked|verified)\b/i;

/** Offset just after the opening answer, or 0 when the fragment has no paragraph. */
export function openingAnswerEnd(html) {
  const blocks = topLevelBlocks(html);
  const first = blocks.findIndex((b) => b.tag === 'p' && textOf(html.slice(b.start, b.end)) !== '');
  if (first < 0) return 0;
  let i = first;
  if (blocks[i + 1] && (blocks[i + 1].tag === 'ul' || blocks[i + 1].tag === 'ol')) i++;
  const next = blocks[i + 1];
  if (i > first && next && next.tag === 'p' && CHECKED_LINE.test(textOf(html.slice(next.start, next.end)))) i++;
  return blocks[i].end;
}

/** The article HTML with `insert` placed straight after its opening answer. */
export function insertAfterOpening(html, insert) {
  const at = openingAnswerEnd(html);
  return `${html.slice(0, at)}\n${insert}\n${html.slice(at)}`;
}
