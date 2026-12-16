export type Block = { type: 'heading'; text: string } | { type: 'text'; text: string } | { type: 'list'; items: string[] };

/** Splits admin text into blocks: "## " starts a heading, "- " a bullet point, and an empty line a new paragraph. */
export function parseRichText(source: string): Block[] {
  const blocks: Block[] = [];
  let open = false;
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    const last = blocks[blocks.length - 1];
    if (!line) {
      open = false;
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'heading', text: line.slice(3).trim() });
      open = false;
    } else if (line.startsWith('- ')) {
      const item = line.slice(2).trim();
      if (last?.type === 'list') last.items.push(item);
      else blocks.push({ type: 'list', items: [item] });
      open = false;
    } else if (open && last?.type === 'text') {
      last.text += `\n${line}`;
    } else {
      blocks.push({ type: 'text', text: line });
      open = true;
    }
  }
  return blocks;
}
