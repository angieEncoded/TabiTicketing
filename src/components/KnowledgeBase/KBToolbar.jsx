import React, { useCallback, useEffect, useState } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  $isRootOrShadowRoot,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  UNDO_COMMAND,
} from 'lexical';
import { $setBlocksType } from '@lexical/selection';
import { $createHeadingNode, $createQuoteNode, $isHeadingNode } from '@lexical/rich-text';
import {
  $isListNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListNode,
  REMOVE_LIST_COMMAND,
} from '@lexical/list';
import { $isLinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link';
import { $createCodeNode } from '@lexical/code-core';
import { $findMatchingParent, $getNearestNodeOfType, mergeRegister } from '@lexical/utils';
import classes from './kb.module.css';

const blockTypeOptions = [
  { value: 'paragraph', label: 'Normal' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'bullet', label: 'Bulleted List' },
  { value: 'number', label: 'Numbered List' },
  { value: 'quote', label: 'Quote' },
  { value: 'code', label: 'Code Block' },
];

const textFormats = [
  { format: 'bold', icon: 'las la-bold', title: 'Bold (Ctrl+B)' },
  { format: 'italic', icon: 'las la-italic', title: 'Italic (Ctrl+I)' },
  { format: 'underline', icon: 'las la-underline', title: 'Underline (Ctrl+U)' },
  { format: 'strikethrough', icon: 'las la-strikethrough', title: 'Strikethrough' },
  { format: 'code', icon: 'las la-code', title: 'Inline Code' },
];

// Add https:// when someone types a bare domain like "example.com"
const normalizeUrl = (url) => {
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

const KBToolbar = () => {

  const [editor] = useLexicalComposerContext();

  const [blockType, setBlockType] = useState('paragraph');
  const [activeFormats, setActiveFormats] = useState({});
  const [isLink, setIsLink] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Read the current selection so the toolbar reflects what the cursor is on
  const updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if (!$isRangeSelection(selection)) {
      return;
    }

    const formats = {};
    for (const { format } of textFormats) {
      formats[format] = selection.hasFormat(format);
    }
    setActiveFormats(formats);

    const anchorNode = selection.anchor.getNode();
    const parent = anchorNode.getParent();
    setIsLink($isLinkNode(parent) || $isLinkNode(anchorNode));

    let element = anchorNode.getKey() === 'root'
      ? anchorNode
      : $findMatchingParent(anchorNode, (node) => {
        const nodeParent = node.getParent();
        return nodeParent !== null && $isRootOrShadowRoot(nodeParent);
      });

    if (element === null) {
      element = anchorNode.getTopLevelElementOrThrow();
    }

    if ($isListNode(element)) {
      const parentList = $getNearestNodeOfType(anchorNode, ListNode);
      setBlockType(parentList ? parentList.getListType() : element.getListType());
    } else if ($isHeadingNode(element)) {
      setBlockType(element.getTag());
    } else {
      setBlockType(element.getType());
    }
  }, []);

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => updateToolbar());
      }),
      editor.registerCommand(SELECTION_CHANGE_COMMAND, () => {
        updateToolbar();
        return false;
      }, COMMAND_PRIORITY_LOW),
      editor.registerCommand(CAN_UNDO_COMMAND, (payload) => {
        setCanUndo(payload);
        return false;
      }, COMMAND_PRIORITY_LOW),
      editor.registerCommand(CAN_REDO_COMMAND, (payload) => {
        setCanRedo(payload);
        return false;
      }, COMMAND_PRIORITY_LOW),
    );
  }, [editor, updateToolbar]);


  const formatBlock = (newType) => {

    // Lists are toggled through their own commands
    if (newType === 'bullet' || newType === 'number') {
      if (blockType === newType) {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined);
      } else {
        editor.dispatchCommand(newType === 'bullet' ? INSERT_UNORDERED_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND, undefined);
      }
      return;
    }

    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        return;
      }

      switch (newType) {
        case 'h1':
        case 'h2':
        case 'h3':
          $setBlocksType(selection, () => $createHeadingNode(newType));
          break;
        case 'quote':
          $setBlocksType(selection, () => $createQuoteNode());
          break;
        case 'code':
          $setBlocksType(selection, () => $createCodeNode());
          break;
        default:
          $setBlocksType(selection, () => $createParagraphNode());
      }
    });
  };


  const toggleLink = () => {
    if (isLink) {
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
      return;
    }

    // TODO - swap for a styled modal if prompt() feels too basic
    const url = window.prompt('Link URL');
    if (url && url.trim()) {
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, normalizeUrl(url));
    }
  };


  const buttonClass = (isActive) => `${classes.toolbarButton} ${isActive ? classes.toolbarButtonActive : ''}`;

  return (
    <div className={classes.toolbar}>

      <button type="button" className={classes.toolbarButton} title="Undo (Ctrl+Z)" aria-label="Undo"
        disabled={!canUndo} onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}>
        <i className="las la-undo"></i>
      </button>
      <button type="button" className={classes.toolbarButton} title="Redo (Ctrl+Y)" aria-label="Redo"
        disabled={!canRedo} onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}>
        <i className="las la-redo"></i>
      </button>

      <span className={classes.toolbarDivider}></span>

      <select className={`form-select form-select-sm ${classes.blockSelect}`} aria-label="Block type"
        value={blockTypeOptions.some((option) => option.value === blockType) ? blockType : 'paragraph'}
        onChange={(e) => formatBlock(e.target.value)}>
        {blockTypeOptions.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>

      <span className={classes.toolbarDivider}></span>

      {textFormats.map(({ format, icon, title }) => (
        <button key={format} type="button" className={buttonClass(activeFormats[format])} title={title} aria-label={title}
          aria-pressed={!!activeFormats[format]}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)}>
          <i className={icon}></i>
        </button>
      ))}

      <span className={classes.toolbarDivider}></span>

      <button type="button" className={buttonClass(blockType === 'bullet')} title="Bulleted List" aria-label="Bulleted List"
        onClick={() => formatBlock('bullet')}>
        <i className="las la-list-ul"></i>
      </button>
      <button type="button" className={buttonClass(blockType === 'number')} title="Numbered List" aria-label="Numbered List"
        onClick={() => formatBlock('number')}>
        <i className="las la-list-ol"></i>
      </button>
      <button type="button" className={buttonClass(isLink)} title={isLink ? 'Remove Link' : 'Insert Link'} aria-label="Link"
        onClick={toggleLink}>
        <i className={isLink ? 'las la-unlink' : 'las la-link'}></i>
      </button>

    </div>
  );
};

export default KBToolbar;
