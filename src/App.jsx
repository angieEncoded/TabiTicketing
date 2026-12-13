import 'react-toastify/dist/ReactToastify.css';
import "./css/App.css"

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authenticationActions } from "./store/AuthenticationSlice";
import { fetchCurrentUser } from "./util/authApi";
import { applyTheme } from "./util/theme";
import { loadBranding } from "./util/branding";
import Loading from "./components/LoadingScreens/Loading";

import Layout from "./layout/Layout"
import CustomerTable from "./pages/CustomerTable";
import Login from "./components/Authentication/Login";
import AddCustomer from "./pages/AddCustomer"
import History from './pages/History';
import ManageUsers from './pages/ManageUsers';
import SetNewPassword from './components/Authentication/SetNewPassword';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Backup from './pages/Backup';
import TicketQueue from './pages/TicketQueue';
import TabiCalendar from './pages/TabiCalendar';
import Error from './pages/Error';
// import AddTicket from './pages/AddTicket';
import Contacts from './pages/Contacts';
// import AllTickets from './pages/AllTickets';
import OpenTasks from './pages/OpenTasks';
import KnowledgeBase from './pages/KnowledgeBase';
import KnowledgeArticle from './pages/KnowledgeArticle';
import EditKnowledgeArticle from './pages/EditKnowledgeArticle';
import Vendors from './pages/Vendors';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import CanEdit, { useCanEdit, ViewOnlyNotice } from './components/Display/CanEdit'

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <Error />, // remember that this will not inherit layout. nav bars are added conditionally if used is a logged in user
    children: [
      { path: "/", element: <Home /> },
      { path: "/customers", element: <CustomerTable />  },
      { path: "/add-customer", element: <CanEdit otherwise={<ViewOnlyNotice />}><AddCustomer /></CanEdit> },
      { path: "/manage-users", element: <ManageUsers /> },
      { path: "/calendar", element: <TabiCalendar /> },
      { path: "/reports", element: <Reports /> },
      { path: "/knowledge-base", element: <KnowledgeBase /> },
      { path: "/knowledge-base/new", element: <CanEdit otherwise={<ViewOnlyNotice />}><EditKnowledgeArticle /></CanEdit> },
      { path: "/knowledge-base/:id", element: <KnowledgeArticle /> },
      { path: "/knowledge-base/:id/edit", element: <CanEdit otherwise={<ViewOnlyNotice />}><EditKnowledgeArticle /></CanEdit> },
      { path: "/settings", element: <CanEdit otherwise={<ViewOnlyNotice />}><Settings /></CanEdit> },
      { path: "/profile", element: <Profile /> },
      { path: "/history", element: <History /> },
      { path: "/backup", element: <Backup /> },
      { path: "/queue", element: <TicketQueue /> },
      // { path: "/add-ticket", element: <TicketQueue /> },
      { path: "/contacts", element: <Contacts /> },
      { path: "/open-tasks", element: <OpenTasks /> },
      { path: "/vendors", element: <Vendors /> },
      { path: "*", element: <NotFound /> }, // anything else, keep this last
    ],
  },
]);


function App() {

  const { isAuthenticated, sessionChecked, user } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const canEdit = useCanEdit();

  // On load, ask the server whether we still have a valid session (e.g. after a page refresh)
  useEffect(() => { loadBranding(); }, []);

  useEffect(() => {
    fetchCurrentUser().then((result) => {
      if (result.ok) {
        dispatch(authenticationActions.loginValid(result.data.user));
      } else {
        dispatch(authenticationActions.loginInvalid());
      }
    });
  }, [dispatch]);

  // the account's theme wins over whatever this computer showed last
  useEffect(() => {
    if (user?.theme) applyTheme(user.theme);
  }, [user?.theme]);

  // the pencil icons are all over, so the stylesheet hides them for view only accounts
  useEffect(() => {
    document.documentElement.toggleAttribute('data-view-only', !canEdit);
  }, [canEdit]);

  if (!sessionChecked) {
    return <Loading />;
  }

  return (
    <>
      {/* Initial state of the app, login with nothing else loading */}
      {!isAuthenticated && <Login />}
      {isAuthenticated && user.must_change_password && <SetNewPassword />}
      {isAuthenticated && !user.must_change_password && <RouterProvider router={router} />}
    </>

  )
}

export default App
