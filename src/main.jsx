import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './css/index.css'
import './css/theme.css'
import { startTheme } from "./util/theme";
import { Provider } from "react-redux";
import { toast } from 'react-toastify';
import store from "./store/index.js";
import { authenticationActions } from "./store/AuthenticationSlice";

// If any API call comes back 401 the session has expired or been ended on the server,
// so send the user back to the login screen. Doing it here covers every fetch in the app
// without each component having to check for it.
const originalFetch = window.fetch.bind(window);
window.fetch = async (...args) => {
  const response = await originalFetch(...args);
  const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';

  if (response.status === 401 && url.includes('/api/') && !url.includes('/api/auth/') && store.getState().auth.isAuthenticated) {
    store.dispatch(authenticationActions.logout());
    toast.info('Your session has ended. Please log in again.');
  }

  return response;
};

startTheme();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
)
