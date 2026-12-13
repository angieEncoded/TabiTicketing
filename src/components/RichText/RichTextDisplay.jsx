import KBEditor from '../KnowledgeBase/KBEditor';
import { toEditorState } from './richText';

// Read-only view of a rich text field
const RichTextDisplay = ({ value, emptyText }) => {

  if (!value) {
    return emptyText ? <span className="text-muted fst-italic">{emptyText}</span> : null;
  }

  // keyed on the value so an edit shows up
  return <KBEditor key={value} initialContent={toEditorState(value)} editable={false} />;
};

export default RichTextDisplay;
