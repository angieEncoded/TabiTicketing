// Light or dark, through Bootstrap's data-bs-theme attribute. The choice is LIGHT, DARK or
// AUTO (match the computer). It is saved on the user's account, and remembered here too so
// the page and the login screen come up in the right colours before anyone is logged in.
// index.html reads the same key.

const KEY = 'tabi-theme';
const computerIsDark = window.matchMedia?.('(prefers-color-scheme: dark)');
let choice = 'LIGHT';

const set = theme => document.documentElement.setAttribute('data-bs-theme', theme);

const show = () => set(choice === 'DARK' || (choice === 'AUTO' && computerIsDark?.matches) ? 'dark' : 'light');

export const applyTheme = theme => {
  choice = theme || 'LIGHT';
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // private windows may refuse; the account still has it
  }
  show();
};

export const startTheme = () => {
  try {
    choice = localStorage.getItem(KEY) || 'LIGHT';
  } catch {
    choice = 'LIGHT';
  }
  show();
  computerIsDark?.addEventListener?.('change', show);
  // paper is always light
  window.addEventListener('beforeprint', () => set('light'));
  window.addEventListener('afterprint', show);
};
