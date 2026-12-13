import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { ListNode, ListItemNode } from '@lexical/list';
import { LinkNode, AutoLinkNode } from '@lexical/link';
import { CodeNode, CodeHighlightNode } from '@lexical/code-core';
import classes from './kb.module.css';

// Every node type the knowledge base editor can create. The markdown shortcuts
// (e.g. "# " for a heading, "- " for a list, ``` for code) depend on these being registered.
export const editorNodes = [
  HeadingNode,
  QuoteNode,
  ListNode,
  ListItemNode,
  LinkNode,
  AutoLinkNode,
  CodeNode,
  CodeHighlightNode,
];

// Maps Lexical's node types to our CSS module classes
export const editorTheme = {
  paragraph: classes.paragraph,
  quote: classes.quote,
  heading: {
    h1: classes.h1,
    h2: classes.h2,
    h3: classes.h3,
  },
  list: {
    ul: classes.ul,
    ol: classes.ol,
    listitem: classes.listItem,
    nested: { listitem: classes.nestedListItem },
  },
  link: classes.link,
  code: classes.code,
  text: {
    bold: classes.textBold,
    italic: classes.textItalic,
    underline: classes.textUnderline,
    strikethrough: classes.textStrikethrough,
    underlineStrikethrough: classes.textUnderlineStrikethrough,
    code: classes.textCode,
    highlight: classes.textHighlight,
  },
};

// Articles are stored as a serialized Lexical editor state. Returns the string if it
// looks like a usable editor state, otherwise undefined so the editor starts empty
// instead of throwing on bad or legacy data.
export const parseStoredContent = (content) => {
  if (!content) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(content);
    return parsed && parsed.root ? content : undefined;
  } catch {
    return undefined;
  }
};
