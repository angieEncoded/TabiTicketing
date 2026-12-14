import React, { useEffect, useState, useRef } from 'react'
import Loading from '../LoadingScreens/Loading.jsx'
import { toast } from 'react-toastify'
import { useSelector, useDispatch } from 'react-redux'
import ErrorAlert from "../ErrorAlert/ErrorAlert.jsx"
import { getSelectedTicketData } from "../../util/helperFunctions.js"
import TicketDetails from './TicketDetails.jsx'
import TicketTimes from './TicketTimes.jsx'
import TicketComments from './TicketComments.jsx'
import StartTicketTask from './StartTicketTask.jsx'
import OpenTicketTasks from './OpenTicketTasks.jsx'
import TicketHistory from './TicketHistory.jsx'
import Buttontabi from '../Button/Buttontabi.jsx'
import TicketContactInfo from './TicketContactInfo.jsx'
import TicketVisits from '../Schedule/TicketVisits.jsx'
import CanEdit from '../Display/CanEdit'
import { markTicketNotificationsRead } from '../../util/notifications'

const TicketDisplay = ({ id }) => {


    const [errorMessage, setErrorMessage] = useState("");
    const [hasError, setHasError] = useState(false);
    const [isPending, setIsPending] = useState(true); // remember to set these as true so it doesnt try to read immediately on mount, if it fails on the first item this is why its happening

    const selectedTicket = useSelector(state => state.sticket.ticket)

    const dispatch = useDispatch();

    // Initially populate the data
    useEffect(() => {

        // Wrap in an async
        const getData = async () => {
            try {

                setIsPending(true)
                const results = await getSelectedTicketData(id, dispatch); // reach out to the helper function
                if (results.status === 200) {
                    setIsPending(false);
                } else {
                    setIsPending(false);
                    toast.error(`${results.status} ${results.message}`)
                }
            } catch (error) {
                setIsPending(false);
                toast.error(error);
            }
        }
        getData();
        markTicketNotificationsRead(id); // you are looking at it now
    }, []);

    return (
        <>
            {isPending && <Loading />}
            {!isPending && hasError && <ErrorAlert error={errorMessage} />}
            {!isPending && !hasError &&
                <>
                <span>

                    <h4 className="text-center baskerville-font mb-3">{selectedTicket.customer?.customer_name || 'Non-billable call'} - {selectedTicket.title}</h4>

                </span>

                    <hr />

                    <TicketContactInfo />
                    <TicketVisits key={selectedTicket.id} />
                    <OpenTicketTasks />
                    <TicketDetails />
                    <TicketComments />

                    <CanEdit>
                        <h5 className="text-center noticaText">Ticket Actions</h5>
                        <hr></hr>

                        <StartTicketTask />
                    </CanEdit>

                    {/* <TicketTimes /> */}
                    {/* <TicketHistory /> */}

                </>
            }
        </>
    )
}

export default TicketDisplay