import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'

// A small copy icon that turns into a tick for a moment. Nothing to copy, nothing shown.
const CopyButton = ({ value, label }) => {

  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!value) return null;

  const copy = async (event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      toast.error(`Could not copy: ${error.message}`);
      return;
    }
    toast.success('Copied!');
    setCopied(true);
    timer.current = window.setTimeout(() => setCopied(false), 3000);
  };

  return copied ?
    <span className="text-success"><i className="las la-check mx-2"></i></span> :
    <span className="text-primary">
      <i className="lar la-copy tabi-hover mx-2" role="button" title={`Copy ${label}`} onClick={copy}></i>
    </span>;
};

export default CopyButton;
