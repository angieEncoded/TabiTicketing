import React, { useEffect } from 'react';
import { $getRoot, $getSelection, $isRangeSelection, COMMAND_PRIORITY_LOW, INDENT_CONTENT_COMMAND, KEY_TAB_COMMAND, OUTDENT_CONTENT_COMMAND } from 'lexical';
import { $isListItemNode } from '@lexical/list';
import { $isCodeNode } from '@lexical/code-core';
import { $findMatchingParent } from '@lexical/utils';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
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

// In a list, Tab and Shift+Tab nest the item and bring it back, and in a code block Tab types
// a tab. Anywhere else they move to the next or previous thing on the page, as from any field.
const TabKey = () => {
  const [editor] = useLexicalComposerContext();
  useEffect(() => editor.registerCommand(KEY_TAB_COMMAND, event => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) return false;
    const node = selection.anchor.getNode();
    const item = $findMatchingParent(node, $isListItemNode);
    if (item && !(event.shiftKey && item.getIndent() === 0)) {
      event.preventDefault();
      editor.dispatchCommand(event.shiftKey ? OUTDENT_CONTENT_COMMAND : INDENT_CONTENT_COMMAND, undefined);
      return true;
    }
    // "handled" without stopping the browser is what lets it move the focus
    return Boolean(item) || !$findMatchingParent(node, $isCodeNode);
  }, COMMAND_PRIORITY_LOW), [editor]);
  return null;
};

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
      {editable && <TabIndentationPlugin />}
      {editable && <TabKey />}
      {editable && <OnChangePlugin onChange={handleChange} ignoreSelectionChange={true} />}
    </LexicalComposer>
  );
};

export default KBEditor;
