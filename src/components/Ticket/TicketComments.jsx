import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import AddTicketComment from './AddTicketComment.jsx';
import RichTextDisplay from '../RichText/RichTextDisplay';
import { toPlainText } from '../RichText/richText';
import classes from './comments.module.css';

const FIRST_SHOWN = 3;
const MORE_EACH_TIME = 5;
const CLIPPED_HEIGHT = 144; // px, about six lines. Matches .clipped in the CSS


const authorName = (comment) =>
  comment.user ? `${comment.user.first_name} ${comment.user.last_name}` : 'Unknown';

// "Today at 2:14 PM", "Dec 11 at 4:40 PM", and the year once it isn't this one
const postedAt = (value) => {
  const date = new Date(value);
  const now = new Date();
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === now.toDateString()) {
    return `Today at ${time}`;
  }
  const day = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
  return `${day} at ${time}`;
};


const CommentCard = ({ comment }) => {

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

  const name = authorName(comment);
  const initials = comment.user ? `${comment.user.first_name?.[0] ?? ''}${comment.user.last_name?.[0] ?? ''}` : '?';

  return (
    <li className={classes.card}>
      <div className={classes.avatar} aria-hidden="true">{initials}</div>
      <div className={classes.content}>
        <div className="d-flex flex-wrap justify-content-between gap-2 mb-1">
          <strong>{name}</strong>
          <span className="text-muted small" title={new Date(comment.createdAt).toLocaleString('en-US')}>{postedAt(comment.createdAt)}</span>
        </div>
        <div className={isLong && !isExpanded ? classes.clipped : undefined}>
          <div ref={body}>
            <RichTextDisplay value={comment.comment} />
          </div>
        </div>
        {isLong &&
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? 'Show less' : 'Read more'}
          </button>
        }
      </div>
    </li>
  );
};


// The comments on the selected ticket: a box to add one, then the newest first
const TicketComments = () => {

  const comments = useSelector(state => state.sticket.ticket.ticket_comments) ?? [];
  const [shown, setShown] = useState(FIRST_SHOWN);
  const [search, setSearch] = useState('');

  const newestFirst = [...comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id);

  // searches every comment, including the ones not on screen
  const wanted = search.trim().toLowerCase();
  const matches = wanted
    ? newestFirst.filter(c => `${toPlainText(c.comment)} ${authorName(c)}`.toLowerCase().includes(wanted))
    : newestFirst;

  const hidden = matches.length - Math.min(shown, matches.length);

  return (
    <section className="mb-4">
      <hr />

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h4 className="noticaText mb-0">Comments{comments.length > 0 && ` (${comments.length})`}</h4>
        {comments.length > FIRST_SHOWN &&
          <input type="search" className="form-control w-auto" aria-label="Search comments" placeholder="Search..."
            value={search}
            onChange={e => { setSearch(e.target.value); setShown(FIRST_SHOWN); }} />
        }
      </div>

      <AddTicketComment />

      {comments.length < 1 && <p className="text-center tabi-text-light">There are no comments on this ticket</p>}
      {comments.length > 0 && matches.length < 1 && <p className="text-center">No comments match your search.</p>}

      <ul className={classes.feed}>
        {matches.slice(0, shown).map(comment => <CommentCard key={comment.id} comment={comment} />)}
      </ul>

      <div className="d-flex justify-content-center gap-4">
        {hidden > 0 &&
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setShown(shown + MORE_EACH_TIME)}>
            Show {Math.min(hidden, MORE_EACH_TIME)} older comment{Math.min(hidden, MORE_EACH_TIME) === 1 ? '' : 's'}
          </button>
        }
        {shown > FIRST_SHOWN && matches.length > FIRST_SHOWN &&
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setShown(FIRST_SHOWN)}>Show fewer</button>
        }
      </div>
    </section>
  );
};

export default TicketComments;
