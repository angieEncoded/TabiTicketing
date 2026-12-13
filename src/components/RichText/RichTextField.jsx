import { useRef, useState } from 'react';
import { useController } from 'react-hook-form';
import KBEditor from '../KnowledgeBase/KBEditor';
import { toEditorState } from './richText';

// The rich text editor as a react-hook-form field.
// An editor with no words in it has the value '', so `required` works as usual.
const RichTextField = ({ name, control, rules, defaultValue = '', label, placeholder }) => {

  const { field } = useController({ name, control, rules, defaultValue: defaultValue ?? '' });

  // The editor only reads its content when it mounts. If the form changes the value
  // itself (reset, clear form), give it a new key so it starts again with that value.
  const typed = useRef(field.value);
  const [editorKey, setEditorKey] = useState(0);
  if (field.value !== typed.current) {
    typed.current = field.value;
    setEditorKey((key) => key + 1);
  }

  const handleChange = (content, plainText) => {
    typed.current = plainText.trim() ? content : '';
    field.onChange(typed.current);
  };

  return (
    <KBEditor key={editorKey} compact label={label} placeholder={placeholder}
      initialContent={toEditorState(field.value)} onChange={handleChange} />
  );
};

export default RichTextField;
