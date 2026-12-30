function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateUniqueId(prefix = 'item') {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeForFirestore(value) {
  if (Array.isArray(value)) {
    return value
      .filter((entry) => entry !== undefined)
      .map((entry) => sanitizeForFirestore(entry));
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = sanitizeForFirestore(v);
      }
    }
    return clean;
  }
  return value;
}

function normalizeArabic(text = '') {
  return String(text)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

function highlightArabicText(rawText = '', rawQuery = '') {
  const text = String(rawText);
  const normQuery = normalizeArabic(rawQuery);
  if (!normQuery) return escapeHtml(text);

  // Build normalized string while mapping each normalized char back to raw string indices
  let normChars = '';
  const indexMap = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (/[\u064B-\u065F\u0670]/.test(ch)) continue;
    let mapped = ch.toLowerCase();
    if (mapped === 'أ' || mapped === 'إ' || mapped === 'آ') mapped = 'ا';
    else if (mapped === 'ة') mapped = 'ه';
    else if (mapped === 'ى') mapped = 'ي';
    normChars += mapped;
    indexMap.push(i);
  }

  const ranges = [];
  let startPos = 0;
  while (startPos < normChars.length) {
    const foundIdx = normChars.indexOf(normQuery, startPos);
    if (foundIdx === -1) break;
    const rawStart = indexMap[foundIdx];
    const lastNormIdx = foundIdx + normQuery.length - 1;
    // Extend rawEnd through any trailing diacritics attached to the last matched letter
    let rawEnd = indexMap[lastNormIdx] + 1;
    while (rawEnd < text.length && /[\u064B-\u065F\u0670]/.test(text[rawEnd])) {
      rawEnd++;
    }
    ranges.push([rawStart, rawEnd]);
    startPos = foundIdx + normQuery.length;
  }

  if (ranges.length === 0) return escapeHtml(text);

  let result = '';
  let cursor = 0;
  for (const [s, e] of ranges) {
    if (s > cursor) {
      result += escapeHtml(text.slice(cursor, s));
    }
    result += `<mark>${escapeHtml(text.slice(s, e))}</mark>`;
    cursor = e;
  }
  if (cursor < text.length) {
    result += escapeHtml(text.slice(cursor));
  }
  return result;
}

export { escapeHtml, generateUniqueId, sanitizeForFirestore, normalizeArabic, highlightArabicText };
