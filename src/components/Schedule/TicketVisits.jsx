import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import urls from '../../util/apiPaths.json'
import ScheduleForm from './ScheduleForm'
import { dayLabel, timeLabel, toDay, typeNames } from './scheduleDates'
import CanEdit from '../Display/CanEdit'


// On a ticket: the visits booked for it, and a way to book one while still on the phone
const TicketVisits = () => {

  const ticket = useSelector(state => state.sticket.ticket);
  const [visits, setVisits] = useState([]);
  // the calendar details the form needs; null while the form is closed
  const [booking, setBooking] = useState(null);

  const load = async () => {
    try {
      const result = await (await fetch(`${urls.scheduleAPI}/ticket/${ticket.id}`)).json();
      if (result.status === 200) setVisits(result.entries ?? []);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  useEffect(() => {
    if (ticket?.customer) load();
  }, [ticket?.id]);

  // a call from someone who isn't a customer has nowhere to visit
  if (!ticket?.customer) return null;

  const open = async () => {
    try {
      const today = toDay(new Date());
      const result = await (await fetch(`${urls.scheduleAPI}?from=${today}&to=${today}`)).json();
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }
      setBooking(result);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  return (
    <div className="mb-3">
      <div className="d-flex flex-wrap align-items-start gap-3">
        <strong>Visits:</strong>
        <div>
          {visits.length < 1 && <span className="text-muted fst-italic">None booked</span>}
          {visits.map(visit =>
            <div key={visit.id}>
              {dayLabel(visit.scheduled_date)} · {timeLabel(visit)} · {typeNames[visit.type]}
              {visit.user && ` · ${visit.user.first_name} ${visit.user.last_name}`}
            </div>)}
        </div>
        {!booking && ticket.status !== 'CLOSED' &&
          <CanEdit><button type="button" className="btn btn-sm btn-tabi-logo" onClick={open}>Schedule a visit</button></CanEdit>}
      </div>

      {booking &&
        <div className="border rounded p-3 mt-2">
          <ScheduleForm
            entry={{
              userId: booking.me,
              type: booking.defaultType,
              scheduled_date: toDay(new Date()),
              customerId: ticket.customer.id,
              contactId: ticket.contact?.id,
              reason: ticket.title,
            }}
            ticket={{ id: ticket.id, customerId: ticket.customer.id, customerName: ticket.customer.customer_name }}
            schedulable={booking.schedulable}
            onSaved={() => { setBooking(null); load(); }}
            onCancel={() => setBooking(null)} />
        </div>
      }
      <hr />
    </div>
  )
}

export default TicketVisits
