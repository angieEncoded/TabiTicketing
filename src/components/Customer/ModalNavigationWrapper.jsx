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



    const handleRowClick = (row) => {
        setCurrentTicketId(row.original.id);
        setKey("ticket");
    }

    const openNewTab = (id) => {
        setCurrentTicketId(id);
        setKey("ticket");
    }

    const closeTab = () => {
        setCurrentTicketId(0);
        setKey("home");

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
                        <CustomerDisplay handleRowClick={handleRowClick} custId={id} onShowFirewalls={() => setKey("firewall")}/>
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

                    <Tab eventKey="equipment" title="Equipment">
                        <EquipmentCards />
                    </Tab>

                    <Tab eventKey="license" title="Licenses">
                        <LicenseCards />
                    </Tab>
                    <Tab eventKey="picture" title="Pictures">
                        <PicturesCarousel canDelete />
                    </Tab>
                    {currentTicketId > 0 &&
                        <Tab
                            eventKey="ticket"
                            title={<>Ticket# {currentTicketId} </>}
                        >

                            {/* keyed so that opening another ticket loads it, rather than leaving the last one up */}
                            <TicketDisplay key={currentTicketId} id={currentTicketId} closeTab={closeTab} calledFrom={"customer"} />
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