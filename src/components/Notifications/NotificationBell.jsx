import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import NavDropdown from 'react-bootstrap/NavDropdown'
import LargeModal from '../Modal/LargeModal'
import TicketDisplay from '../Ticket/TicketDisplay'
import PopupControl from './PopupControl'
import { authenticationActions } from '../../store/AuthenticationSlice'
import { getTicketQueueTableData } from '../../util/helperFunctions'
import { APP_NAME, useBranding } from '../../util/branding'
import { listenForNotifications, markAllNotificationsRead, markNotificationRead, useNotifications } from '../../util/notifications'

// The bell in the top bar: what's new for you, and the ticket it's about
const NotificationBell = () => {
  const { items, unread, popups } = useNotifications();
  const { companyName } = useBranding();
  const [ticketId, setTicketId] = useState(null);
  const dispatch = useDispatch();

  const open = notification => {
    markNotificationRead(notification.id);
    setTicketId(notification.ticketId);
  };

  useEffect(() => listenForNotifications({
    title: companyName || APP_NAME,
    onArrive: () => getTicketQueueTableData(dispatch),
    toast: notification => toast.info(notification.message, { onClick: () => open(notification) }),
    onOpen: open,
    onSignedOut: () => dispatch(authenticationActions.loginInvalid()),
  }), [companyName]);

  const close = () => {
    setTicketId(null);
    getTicketQueueTableData(dispatch);
  };

  const title = <>
    <i className="las la-bell fs-4 align-middle" aria-hidden="true"></i>
    {unread > 0 && <span className="badge rounded-pill bg-danger align-middle">{unread > 99 ? '99+' : unread}</span>}
    <span className="visually-hidden">Notifications, {unread} unread</span>
  </>;

  return (
    <>
      <NavDropdown title={title} id="notification-dropdown" align="end" className="me-md-2 align-self-center">
        <div className="px-3 py-1" style={{ width: '22rem', maxWidth: '90vw' }}>
          <div className="d-flex justify-content-between align-items-center">
            <strong>Notifications</strong>
            {unread > 0 && <button type="button" className="btn btn-link btn-sm p-0" onClick={markAllNotificationsRead}>Mark all read</button>}
          </div>
          {popups === 'default' && <div className="my-2"><PopupControl /></div>}
        </div>
        <NavDropdown.Divider />
        <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
          {items.length === 0 && <div className="px-3 pb-1 text-muted small">Nothing yet.</div>}
          {items.map(notification =>
            <NavDropdown.Item as="button" key={notification.id} className="text-wrap" style={{ width: '22rem', maxWidth: '90vw' }} onClick={() => open(notification)}>
              <div className={notification.read_at ? 'text-muted' : 'fw-bold'}>{notification.message}</div>
              <div className="small text-muted">{new Date(notification.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</div>
            </NavDropdown.Item>)}
        </div>
      </NavDropdown>

      <LargeModal showFormModal={ticketId !== null} hideFormModal={close} title="Ticket">
        {/* nothing to load once it's closing, or it would ask for a ticket with no number */}
        {ticketId !== null && <TicketDisplay key={ticketId} id={ticketId} />}
      </LargeModal>
    </>
  )
}

export default NotificationBell
