import { turnOnPopups, useNotifications } from '../../util/notifications'

// Whether this computer shows pop-ups, and the way to turn them on
const PopupControl = () => {
  const { popups } = useNotifications();

  if (popups === 'granted') return <div className="small text-muted"><i className="las la-check-circle"></i> Pop-ups are on for this computer.</div>;
  if (popups === 'denied') return <div className="small text-muted">Pop-ups are blocked. Allow notifications for this site in your browser's settings.</div>;
  if (popups === 'unsupported') return <div className="small text-muted">This browser can't show pop-ups.</div>;

  return <button type="button" className="btn btn-tabi-logo btn-sm" onClick={turnOnPopups}>Turn on pop-ups</button>;
}

export default PopupControl
