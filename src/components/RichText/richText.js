// Rich text fields are stored as serialized Lexical editor state (JSON). Anything typed
// before the editor existed is plain text, so everything here accepts both.

const parse = (value) => {
  try {
    const parsed = JSON.parse(value);
    return parsed?.root?.children ? parsed : null;
  } catch {
    return null;
  }
};

// The words only, for table cells, searching and hover text
export const toPlainText = (value) => {
  if (!value) {
    return '';
  }
  const parsed = parse(value);
  if (!parsed) {
    return value;
  }
  const walk = (node) => {
    if (node.type === 'linebreak') return '\n';
    if (node.type === 'tab') return '\t';
    if (typeof node.text === 'string') return node.text;
    const children = node.children || [];
    // lists and the document itself hold blocks, which each go on their own line
    const separator = node.type === 'root' || node.type === 'list' ? '\n' : '';
    return children.map(walk).join(separator);
  };
  return walk(parsed.root);
};

// What the editor loads. Plain text becomes one paragraph per line.
export const toEditorState = (value) => {
  if (!value) {
    return undefined;
  }
  if (parse(value)) {
    return value;
  }
  const block = { direction: null, format: '', indent: 0, version: 1 };
  const paragraphs = value.split(/\r?\n/).map((line) => ({
    ...block,
    type: 'paragraph',
    children: line
      ? [{ type: 'text', text: line, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }]
      : [],
  }));
  return JSON.stringify({ root: { ...block, type: 'root', children: paragraphs } });
};
