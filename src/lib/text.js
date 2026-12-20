export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/** Tiny inline formatter: **bold**, `code`, *italic*. Input is escaped first. */
export function fmt(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\`([^\`]+?)\`/g, '<code>$1</code>')
    .replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, '$1<em>$2</em>');
}
export function fmtLines(lines, cls = 'c-comment') {
  return lines.map((line) => {
    const text = escapeHtml(line);
    if (line.trimStart().startsWith('//') || line.trimStart().startsWith('#') && !line.includes(':')) {
      return `<span class="${cls}">${text}</span>`;
    }
    return text;
  }).join('\n');
}
