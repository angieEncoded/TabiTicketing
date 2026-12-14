import React, { useState } from 'react'
import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import { Link, NavLink } from "react-router-dom"
import Nav from 'react-bootstrap/Nav'
import NavDropdown from 'react-bootstrap/NavDropdown'
import Navigation from 'react-bootstrap/Navbar'
import OffCanvas from './OffCanvas'
import classes from "./navbar.module.css"
import placeholderLogo from "../assets/icons/logo.png"
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { authenticationActions } from '../store/AuthenticationSlice'
import { logout } from '../util/authApi'
import ChangePasswordModal from '../components/Authentication/ChangePasswordModal'
import { APP_NAME, useBranding } from '../util/branding'
import NotificationBell from '../components/Notifications/NotificationBell'
import QuickTicket from '../components/Ticket/QuickTicket'
import CanEdit from '../components/Display/CanEdit'

const NavBar = () => {

    const [show, setShow] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const user = useSelector((store) => store.auth.user);
    const dispatch = useDispatch();
    const { logoUrl, companyName } = useBranding();

    const logoutHandler = async () => {
        const result = await logout();
        if (!result.ok) {
            toast.error(result.message);
            return;
        }
        dispatch(authenticationActions.logout());
    };

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    return (
        <>
            <Navigation collapseOnSelect expand="md" bg="dark" variant="dark" fixed="top">
                <Container fluid>
                    <Navigation.Brand className="ms-">
                        <Link className="navbar-brand" to="/">
                            <img
                                alt=""
                                src={logoUrl || placeholderLogo}
                                height="30"
                                style={{ maxWidth: '10rem', objectFit: 'contain' }}
                                className="d-inline-block align-top"
                            />{' '}
                            <span className="d-inline-block align-top text-truncate" style={{ maxWidth: '14rem' }} title={companyName || APP_NAME}>{companyName || APP_NAME}</span>
                        </Link>
                        <Button variant="secondary ms-2 text-light" className={classes["bar-hide"]} onClick={handleShow}>
                            <i className="las la-table"></i> CRM Tasks
                        </Button>
                    </Navigation.Brand>



                    <Navigation.Toggle aria-controls="responsive-navbar-nav" />
                    <Navigation.Collapse id="responsive-navbar-nav">

                        {/* Main Navigation */}
                        <Nav className="me-auto">
                            <Link className="nav-link" to="/queue">Ticket Queue</Link>
                            <Link className="nav-link" to="/open-tasks">Open Tasks</Link>
                            <Link className="nav-link" to="/customers">Customers</Link>
                            <Link className="nav-link" to="/vendors">Vendor Info</Link>
                            <CanEdit>
                              <QuickTicket />
                            </CanEdit>
                        </Nav>
                        

                        {/* User Login Controls */}
                        <Nav>
                            <NotificationBell />
                            <NavLink className={({ isActive }) => `btn btn-sm align-self-center me-md-2 ${isActive ? 'btn-light' : 'btn-outline-light'}`} to="/calendar">
                                <i className="las la-calendar-alt fs-5 align-middle"></i> Calendar
                            </NavLink>
                            <NavDropdown title={`Welcome, ${user?.first_name || ''}`} id="collasible-nav-dropdown" align="end">
                                <Link className="dropdown-item" to="/profile">Profile</Link>
                                <NavDropdown.Item as="button" onClick={() => setShowChangePassword(true)}>Change Password</NavDropdown.Item>
                                <NavDropdown.Divider />
                                <NavDropdown.Item as="button" onClick={logoutHandler}>
                                    <i className="las la-sign-out-alt"></i> Log out
                                </NavDropdown.Item>
                            </NavDropdown>
                        </Nav>
                    </Navigation.Collapse>
                </Container>
            </Navigation>
            <OffCanvas show={show} handleClose={handleClose} />
            <ChangePasswordModal show={showChangePassword} onHide={() => setShowChangePassword(false)} />
        </>
    )
}

export default NavBar
