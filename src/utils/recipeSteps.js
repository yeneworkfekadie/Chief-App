export function parseSteps(instructions) {
  const cleaned = (instructions || '').replace(/\r/g, '').trim();
  if (!cleaned) return [];

  // Numbered steps like "1. ... 2. ..." possibly spanning multiple lines
  const numbered = cleaned.match(/\d{1,2}[.)]\s+[\s\S]*?(?=\s+\d{1,2}[.)]\s+|$)/g);
  if (numbered && numbered.length > 1) {
    const steps = numbered
      .map((s) => s.replace(/^\d{1,2}[.)]\s*/, '').trim())
      .filter(Boolean);
    if (steps.length > 1) return steps;
  }

  // Fall back to paragraphs, then sentences
  const paragraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const steps = [];
  paragraphs.forEach((paragraph) => {
    const sentences =
      paragraph.match(/[^.!?]+[.!?]+["'”’)\]]*\s*|[^.!?]+$/g) || [paragraph];
    sentences.map((s) => s.trim()).filter(Boolean).forEach((s) => steps.push(s));
  });

  return steps.length > 0 ? steps : [cleaned];
}
