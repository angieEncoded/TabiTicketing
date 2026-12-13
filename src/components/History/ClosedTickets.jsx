import { useState } from 'react'
import HistoryTable from './HistoryTable'
import { fullName, shortDate, useHistory } from './useHistory'
import LargeModal from '../Modal/LargeModal.jsx'
import TicketDisplay from '../Ticket/TicketDisplay.jsx'
import urls from '../../util/apiPaths.json'


const COLUMNS = [
  // tickets closed before closing times were kept show when they were last touched
  { id: 'closed', header: 'Closed', accessorFn: row => shortDate(row.closed_at ?? row.updatedAt) },
  { id: 'number', header: '#', accessorFn: row => String(row.id) },
  { id: 'customer', header: 'Customer', accessorFn: row => row.customer?.customer_name ?? '' },
  { id: 'title', header: 'Title', accessorFn: row => row.title },
  { id: 'contact', header: 'Contact', accessorFn: row => fullName(row.contact) },
  { id: 'technician', header: 'Technician', accessorFn: row => fullName(row.user) || 'UNASSIGNED' },
  { id: 'time', header: 'Time', accessorFn: row => `${Math.floor(row.ticket_time / 60)}h ${row.ticket_time % 60}m` },
];

const ClosedTickets = () => {

  const { result, reload } = useHistory(`${urls.ticketAPI}/closed`);
  const [ticketId, setTicketId] = useState(null);

  // it may have been reopened or changed while it was open
  const close = () => {
    setTicketId(null);
    reload();
  };

  return (
    <>
      <LargeModal showFormModal={ticketId !== null} hideFormModal={close} title="Closed Ticket">
        <TicketDisplay id={ticketId} />
      </LargeModal>

      <HistoryTable title="Closed Tickets" rows={result?.tickets ?? null} columns={COLUMNS}
        empty="No tickets have been closed yet." onRowClick={ticket => setTicketId(ticket.id)} />
    </>
  )
}

export default ClosedTickets
