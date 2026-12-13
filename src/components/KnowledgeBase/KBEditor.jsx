import React from 'react';
import { $getRoot } from 'lexical';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { ClickableLinkPlugin } from '@lexical/react/LexicalClickableLinkPlugin';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';
import { TabIndentationPlugin } from '@lexical/react/LexicalTabIndentationPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { TRANSFORMERS } from '@lexical/markdown';
import KBToolbar from './KBToolbar';
import { editorNodes, editorTheme, parseStoredContent } from './editorConfig';
import classes from './kb.module.css';

// Rich text editor for knowledge base articles, and for the longer text fields elsewhere
// (see components/RichText). Also used read-only to display what was written.
//
// props:
//   initialContent - serialized Lexical editor state (JSON string) to start with
//   editable       - false renders the article without a toolbar and without editing
//   onChange       - called with (contentJSON, plainText) whenever the content changes
//   compact        - a shorter box, for use as a form field
//   label          - accessible name of the text area
//   placeholder    - hint shown while empty
//
// The initial content is only read when the editor mounts. To load a different article,
// change the component's key.
const KBEditor = ({ initialContent, editable = true, onChange, compact = false,
  label = 'Article content',
  placeholder = 'Write the article... (markdown shortcuts like # , - , 1. and ``` work too)' }) => {

  const initialConfig = {
    namespace: 'TabiKnowledgeBase',
    theme: editorTheme,
    nodes: editorNodes,
    editable,
    editorState: parseStoredContent(initialContent),
    onError: (error) => {
      // !!! TODO - logging here
      console.error(error);
    },
  };

  const handleChange = (editorState) => {
    if (!onChange) {
      return;
    }
    const plainText = editorState.read(() => $getRoot().getTextContent());
    onChange(JSON.stringify(editorState.toJSON()), plainText);
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className={editable ? `${classes.editorShell} ${compact ? classes.compact : ''}` : classes.readOnly}>
        {editable && <KBToolbar />}
        <div className={classes.editorInner}>
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className={classes.contentEditable}
                aria-label={editable ? label : undefined}
                aria-placeholder={placeholder}
                placeholder={<div className={classes.placeholder}>{placeholder}</div>}
              />
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>
      </div>
      <ListPlugin />
      <LinkPlugin />
      <ClickableLinkPlugin newTab={true} />
      {editable && <HistoryPlugin />}
      {editable && <MarkdownShortcutPlugin transformers={TRANSFORMERS} />}
      {editable && !compact && <TabIndentationPlugin />}
      {editable && <OnChangePlugin onChange={handleChange} ignoreSelectionChange={true} />}
    </LexicalComposer>
  );
};

export default KBEditor;
