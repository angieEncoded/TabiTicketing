import { useSyncExternalStore } from 'react'
import urls from './apiPaths.json'

// Your notifications, kept up to date by a connection the server writes to when something happens.
// Only one tab holds that connection, however many are open, and it tells the others.

const popupsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

let state = {
  items: [],
  unread: 0,
  emailAvailable: false,
  popups: popupsSupported() ? window.Notification.permission : 'unsupported', // default, granted or denied
};
const listeners = new Set();

const update = change => {
  state = { ...state, ...change };
  listeners.forEach(listener => listener());
};

const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useNotifications = () => useSyncExternalStore(subscribe, () => state);

export const loadNotifications = async () => {
  try {
    const result = await (await fetch(urls.notificationsAPI)).json();
    if (result.status !== 200) return;
    update({ items: result.notifications, unread: result.unread, emailAvailable: result.emailAvailable });
  } catch {
    // the server is down: keep what we have
  }
};

const markRead = async path => {
  try {
    await fetch(`${urls.notificationsAPI}${path}`, { method: 'PUT' });
    await loadNotifications();
  } catch {
    // still unread, which is true enough
  }
};

export const markNotificationRead = id => markRead(`/${id}/read`);
export const markTicketNotificationsRead = ticketId => { if (state.unread) markRead(`/ticket/${ticketId}/read`); };
export const markAllNotificationsRead = () => markRead('/read');

// browsers only allow this to be asked for from a click
export const turnOnPopups = async () => {
  if (!popupsSupported()) return;
  update({ popups: await window.Notification.requestPermission() });
};

const popup = (notification, { title, onOpen }) => {
  const shown = new window.Notification(title, {
    body: notification.message,
    tag: `tabi-${notification.id}`, // the same one never stacks up twice
    icon: '/favicon.ico',
    requireInteraction: notification.type === 'ASSIGNED', // stays until dealt with
  });
  shown.onclick = () => {
    window.focus();
    shown.close();
    onOpen(notification);
  };
};

// Starts listening; returns the function that stops. The handlers are:
//   title               what to head a pop-up with
//   onArrive(notification)  something new, in whichever tab is listening
//   toast(notification)     show it inside the page, when Windows pop-ups are off
//   onOpen(notification)    a pop-up was clicked
//   onSignedOut()           the session ended
export const listenForNotifications = handlers => {
  loadNotifications();
  if (typeof EventSource === 'undefined') return () => { };

  const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('tabi-notifications');
  const popupsOn = () => popupsSupported() && window.Notification.permission === 'granted';

  if (channel) {
    channel.onmessage = ({ data }) => {
      loadNotifications();
      if (data.notification) {
        handlers.onArrive(data.notification);
        if (!popupsOn() && document.visibilityState === 'visible') handlers.toast(data.notification);
      }
    };
  }

  let source = null;
  let retry = null;
  let release = () => { };
  let stopped = false;

  const connect = () => {
    source = new EventSource(`${urls.notificationsAPI}/stream`);
    source.onopen = () => loadNotifications(); // anything that happened while we weren't connected
    source.onmessage = ({ data }) => {
      const event = JSON.parse(data);
      loadNotifications();
      channel?.postMessage(event);
      if (!event.notification) return;
      handlers.onArrive(event.notification);
      if (popupsOn()) popup(event.notification, handlers);
      else handlers.toast(event.notification);
    };
    // The browser reconnects by itself after a dropped line, but gives up if it is refused
    source.onerror = () => {
      if (source.readyState !== EventSource.CLOSED) return;
      retry = setTimeout(async () => {
        const response = await fetch(`${urls.authAPI}/me`).catch(() => null);
        if (stopped) return;
        if (response?.status === 401) handlers.onSignedOut();
        else connect();
      }, 15000);
    };
  };

  const hold = () => new Promise(resolve => {
    if (stopped) return resolve();
    release = resolve;
    connect();
  });

  const abort = new AbortController();
  // the next tab in line takes over when this one closes (needs HTTPS or localhost)
  if (navigator.locks) navigator.locks.request('tabi-notifications', { signal: abort.signal }, hold).catch(() => { });
  else hold();

  return () => {
    stopped = true;
    abort.abort();
    clearTimeout(retry);
    source?.close();
    release();
    channel?.close();
  };
};
