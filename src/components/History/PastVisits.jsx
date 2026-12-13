import { useState } from 'react'
import Modal from 'react-bootstrap/Modal'
import HistoryTable from './HistoryTable'
import { fullName, useHistory } from './useHistory'
import ScheduleForm from '../Schedule/ScheduleForm'
import { dayLabel, timeLabel, toDay, typeNames } from '../Schedule/scheduleDates'
import urls from '../../util/apiPaths.json'


const COLUMNS = [
  { id: 'date', header: 'Date', accessorFn: row => dayLabel(row.scheduled_date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) },
  { id: 'time', header: 'Time', accessorFn: row => timeLabel(row) },
  { id: 'who', header: 'Who', accessorFn: row => fullName(row.user) },
  { id: 'where', header: 'Where', accessorFn: row => typeNames[row.type] },
  { id: 'customer', header: 'Customer', accessorFn: row => row.customer?.customer_name ?? '' },
  { id: 'contact', header: 'Contact', accessorFn: row => fullName(row.contact) },
  { id: 'reason', header: 'What for', accessorFn: row => row.reason ?? '' },
  { id: 'ticket', header: 'Ticket', accessorFn: row => row.ticketId ? `#${row.ticketId}` : '' },
];

// Who went where, newest first. Time off is left out.
const PastVisits = () => {

  const { result, reload } = useHistory(`${urls.scheduleAPI}/history?to=${toDay(new Date())}`);
  const [entry, setEntry] = useState(null);

  const mayChange = entry && (result.canScheduleOthers || entry.userId === result.me);

  return (
    <>
      <HistoryTable title="Past Visits" rows={result?.entries ?? null} columns={COLUMNS}
        empty="No visits yet. They show up here from the calendar." onRowClick={setEntry} />

      <Modal show={Boolean(entry)} onHide={() => setEntry(null)} size="lg" centered backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>Calendar entry</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {entry &&
            <ScheduleForm key={entry.id} entry={entry} schedulable={result.schedulable} readOnly={!mayChange}
              onSaved={() => { setEntry(null); reload(); }}
              onCancel={() => setEntry(null)} />}
        </Modal.Body>
      </Modal>
    </>
  )
}

export default PastVisits
