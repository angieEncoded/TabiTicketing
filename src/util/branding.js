import { useSyncExternalStore } from 'react'
import urls from './apiPaths.json'

// The company's name, logo and tab icon, shared by everything that shows them. The last ones seen
// are remembered, so TabiTicketing's own don't flash up first on each visit.
const KEY = 'tabi-branding';
const OWN_ICON = '/favicon.ico';
export const APP_NAME = 'TabiTicketing';

const remembered = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

let branding = remembered();
const listeners = new Set();

const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// a picture centred on a square, so a wide logo isn't stretched in the browser tab
const squared = url => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => {
    const size = 64;
    const scale = Math.min(size / image.width, size / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.getContext('2d').drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
    resolve(canvas.toDataURL('image/png'));
  };
  image.onerror = reject;
  image.src = url;
});

const showTitle = () => { document.title = branding.companyName || APP_NAME; };

// its own icon if one was uploaded, otherwise the logo, otherwise TabiTicketing's
const showTabIcon = async () => {
  const link = document.querySelector('link[rel="icon"]');
  if (!link) return;
  const shown = branding;
  let href = shown.iconUrl || OWN_ICON;
  if (!shown.iconUrl && shown.logoUrl) {
    href = await squared(shown.logoUrl).catch(() => OWN_ICON);
  }
  if (shown !== branding) return; // changed while the picture was loading
  link.removeAttribute('type');
  link.href = href;
};

// at startup, and after a change under Settings
export const loadBranding = async () => {
  showTitle();
  showTabIcon();
  try {
    const result = await (await fetch(urls.brandingAPI)).json();
    if (result.status !== 200) return;
    branding = { companyName: result.companyName, logoUrl: result.logoUrl, iconUrl: result.iconUrl };
    try { localStorage.setItem(KEY, JSON.stringify(branding)); } catch { }
    listeners.forEach(listener => listener());
    showTitle();
    showTabIcon();
  } catch {
    // the server is down: whatever was remembered stays
  }
};

export const useBranding = () => useSyncExternalStore(subscribe, () => branding);
