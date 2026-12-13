import React from 'react'
import CustomerDisplay from './CustomerDisplay'
import CustomerButtons from './CustomerButtons'
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import ContactTable from '../Tables/ContactTable.jsx';
import EquipmentTable from '../Tables/EquipmentTable';
import LicenseTable from '../Tables/LicenseTable';
import PicturesCarousel from './PicturesCarousel';
import TicketDisplay from '../Ticket/TicketDisplay';
import Buttontabi from '../Button/Buttontabi';
import ContactCards from './ContactCards';
import EquipmentCards from './EquipmentCards';
import LicenseCards from './LicenseCards';
import AddressList from './AddressList';
import CustomerVendors from './CustomerVendors';
import CustomerServers from './Servers';
import FirewallDetails from '../Firewall/FirewallDetails';
import CustomerAllTickets from '../Tables/CustomerAllTickets';
import DeleteLink from '../Display/DeleteLink';
import urls from '../../util/apiPaths.json';
import {getSelectedCustomerData, getTicketQueueTableData} from "../../util/helperFunctions.js"
import { toast } from 'react-toastify'
import { useSelector, useDispatch } from 'react-redux'
import { useEffect, useState} from 'react'

const ModalNavigationWrapper = ({ id }) => {

    const [isPending, setIsPending] = useState(false);

    const [key, setKey] = useState('home');
    const [currentTicketId, setCurrentTicketId] = useState(0);
    // where to go back to when the open ticket is closed
    const [cameFrom, setCameFrom] = useState('home');

    const dispatch = useDispatch();

    // Initially populate the data
    useEffect(() => {
        // Wrap in an async
        const getData = async () => {
            try {
                // Get the data and put in the state slice. May need to revisit this one and trim down the data we are grabbing
                const results = await getSelectedCustomerData(id, dispatch);
                if (results.status !== 200) { toast.error(`${results.status} - ${results.message}`) }
            } catch (error) {
                setIsPending(false);
                toast.error(error);
            }
        }
        getData();
    }, []);



    const openNewTab = (id) => {
        if (key !== "ticket") setCameFrom(key);
        setCurrentTicketId(id);
        setKey("ticket");
    }

    const handleRowClick = (row) => openNewTab(row.original.id);

    // the X sits inside the tab, so the click must not also select the tab
    const closeTab = (event) => {
        event.preventDefault();
        event.stopPropagation();
        setCurrentTicketId(0);
        if (key === "ticket") setKey(cameFrom);
    }


    const ticketDeleted = () => {
        setCurrentTicketId(0);
        setKey("tickets");
        getTicketQueueTableData(dispatch);
    }

    return (
        <>

            {!isPending &&
                <Tabs
                    id="controlled-tab-nav"
                    activeKey={key}
                    onSelect={(k) => setKey(k)}
                    className="mb-3"
                >

                    <Tab eventKey="home" title="Home">
                        <CustomerButtons openNewTab={openNewTab} recordType={"customer"} onViewTickets={() => setKey("tickets")} />
                        <CustomerDisplay active={key === "home"} handleRowClick={handleRowClick} custId={id} onShowFirewalls={() => setKey("firewall")} onShowServers={() => setKey("server")}/>
                    </Tab>

                    <Tab eventKey="tickets" title="Tickets">
                        <CustomerAllTickets customerId={id} active={key === "tickets"} onOpenTicket={openNewTab} />
                    </Tab>

                    <Tab eventKey="address" title="Addresses">
                        <AddressList />
                    </Tab>

                    <Tab eventKey="contact" title="Contacts">
                        <ContactCards />
                    </Tab>

                    <Tab eventKey="firewall" title="Firewalls">
                        <FirewallDetails />
                    </Tab>

                    <Tab eventKey="server" title="Servers">
                        <CustomerServers active={key === "server"} />
                    </Tab>

                    <Tab eventKey="equipment" title="Equipment">
                        <EquipmentCards />
                    </Tab>

                    <Tab eventKey="license" title="Licenses">
                        <LicenseCards />
                    </Tab>
                    <Tab eventKey="vendor" title="Vendors">
                        <CustomerVendors active={key === "vendor"} />
                    </Tab>

                    <Tab eventKey="picture" title="Pictures">
                        <PicturesCarousel canDelete />
                    </Tab>
                    {currentTicketId > 0 &&
                        <Tab
                            eventKey="ticket"
                            title={<>
                                Ticket# {currentTicketId}
                                {/* a tab is already a button, so this can't be one too */}
                                <span role="button" tabIndex={0} className="ms-2" title="Close ticket" aria-label="Close ticket"
                                    onClick={closeTab} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') closeTab(e); }}>
                                    <i className="las la-times"></i>
                                </span>
                            </>}
                        >

                            {/* keyed so that opening another ticket loads it, rather than leaving the last one up */}
                            <TicketDisplay key={currentTicketId} id={currentTicketId} />
                            <div className="text-end mt-4">
                                <DeleteLink key={`delete-${currentTicketId}`} url={`${urls.ticketAPI}/${currentTicketId}`} what={`ticket #${currentTicketId}`}
                                    label="Delete this ticket" note="Its time will no longer count on reports."
                                    customerId={id} onDeleted={ticketDeleted} />
                            </div>
                        </Tab>
                    }
                </Tabs>

            }

        </>






    )
}

export default ModalNavigationWrapper