import { useEffect, useRef, useState } from 'react'
import RichTextDisplay from './RichTextDisplay'
import classes from './richText.module.css'

const CLIPPED_HEIGHT = 144; // px, about six lines. Matches .clipped in the CSS

const Clamp = ({ value }) => {

  const body = useRef(null);
  const [isLong, setIsLong] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // measured rather than guessed, since it depends on how wide the screen is
  useEffect(() => {
    const measure = () => setIsLong(body.current.scrollHeight > CLIPPED_HEIGHT);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(body.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className={isLong && !isExpanded ? classes.clipped : undefined}>
        <div ref={body}>
          <RichTextDisplay value={value} />
        </div>
      </div>
      {isLong &&
        <button type="button" className="btn btn-link btn-sm p-0" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      }
    </>
  )
}

// Read-only rich text that shows the first few lines of anything long
const ClampedRichText = ({ value, emptyText }) =>
  value ? <Clamp key={value} value={value} /> : <RichTextDisplay value={value} emptyText={emptyText} />;

export default ClampedRichText
