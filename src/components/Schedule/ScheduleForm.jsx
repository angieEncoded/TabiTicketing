import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import DeleteLink from '../Display/DeleteLink'
import RichTextDisplay from '../RichText/RichTextDisplay'
import RichTextField from '../RichText/RichTextField'
import urls from '../../util/apiPaths.json'
import { getAllCustomers } from '../../util/helperFunctions'
import { companyLabel, covers, dayLabel, overlaps, timeLabel, typeNames, whereLabel } from './scheduleDates'


// Adds or changes one schedule entry. It only exists while open, so it starts fresh.
//   entry    - an existing entry, or the starting values for a new one
//   ticket   - when booking from a ticket: its customer is fixed
//   readOnly - someone else's entry, shown to a person who may not change it
const ScheduleForm = ({ entry, schedulable, ticket, readOnly, onSaved, onCancel }) => {

  const dispatch = useDispatch();
  const customers = useSelector(state => state.cust.customers);
  const [contacts, setContacts] = useState([]);
  const [sameDay, setSameDay] = useState([]);
  const [companyDay, setCompanyDay] = useState(null);
  const [tickets, setTickets] = useState(null); // the chosen customer's open tickets

  const { register, control, handleSubmit, watch, setValue, getValues, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      userId: String(entry.userId ?? ''),
      type: entry.type ?? 'ONSITE',
      scheduled_date: entry.scheduled_date ?? '',
      end_date: entry.end_date ?? '',
      allDay: Boolean(entry.id) && !entry.start_time,
      start_time: entry.start_time ?? '09:00',
      end_time: entry.end_time ?? '10:00',
      customerId: String(entry.customerId ?? ''),
      contactId: String(entry.contactId ?? ''),
      ticketId: String(entry.ticketId ?? ''),
      reason: entry.reason ?? '',
      notes: entry.notes ?? '',
    },
  });
  const [userId, type, day, allDay, customerId, start_time, end_time] =
    watch(['userId', 'type', 'scheduled_date', 'allDay', 'customerId', 'start_time', 'end_time']);

  // Time off is usually whole days, often several, so choosing it ticks "All day" and with
  // that offers a last day. Changing back puts the box as it was.
  const allDayBefore = useRef(null);
  const chooseType = event => {
    if (event.target.value === 'OFF') {
      allDayBefore.current = getValues('allDay');
      setValue('allDay', true);
    } else if (allDayBefore.current !== null) {
      setValue('allDay', allDayBefore.current);
      allDayBefore.current = null;
    }
  };

  // the customer list may not be loaded yet if this is the first page visited
  useEffect(() => {
    if (!ticket && !customers?.length) getAllCustomers(dispatch);
  }, []);

  useEffect(() => {
    setContacts([]);
    if (!customerId) return;
    let stale = false;
    fetch(`${urls.contactAPI}/${customerId}`).then(response => response.json()).then(result => {
      if (!stale && result.status === 200) setContacts(result.contacts);
    }).catch(() => { });
    return () => { stale = true; };
  }, [customerId]);

  // the open tickets this visit could be for. One already chosen stays listed once closed.
  useEffect(() => {
    setTickets(null);
    if (ticket || !customerId) return;
    let stale = false;
    fetch(`${urls.ticketAPI}/customer/${customerId}`).then(response => response.json()).then(result => {
      if (stale || result.status !== 200) return;
      const offered = result.tickets.filter(other => other.status !== 'CLOSED' || other.id === entry.ticketId);
      // a ticket that has since been deleted can't be kept
      if (!offered.some(other => String(other.id) === getValues('ticketId'))) setValue('ticketId', '');
      setTickets(offered);
    }).catch(() => { });
    return () => { stale = true; };
  }, [customerId]);

  // picking a ticket fills in what the visit is for, unless something else is written
  const describe = (event) => {
    const picked = tickets.find(other => String(other.id) === event.target.value);
    const reason = getValues('reason');
    if (picked && (!reason || tickets.some(other => other.title === reason))) setValue('reason', picked.title);
  };

  // what else this person has that day, to book around
  useEffect(() => {
    setSameDay([]);
    setCompanyDay(null);
    if (!userId || !day) return;
    let stale = false;
    fetch(`${urls.scheduleAPI}?from=${day}&to=${day}`).then(response => response.json()).then(result => {
      if (!stale && result.status === 200) {
        setSameDay(result.entries.filter(other => String(other.userId) === userId && other.id !== entry.id && covers(other, day)));
        setCompanyDay(result.companyDays?.find(other => other.date === day) ?? null);
      }
    }).catch(() => { });
    return () => { stale = true; };
  }, [userId, day]);

  const chosen = { start_time: allDay ? null : start_time, end_time: allDay ? null : end_time };
  const clash = !readOnly && sameDay.some(other => overlaps(chosen, other));

  const onSubmit = async ({ allDay, ...values }) => {
    const body = {
      ...values,
      start_time: allDay ? '' : values.start_time,
      end_time: allDay ? '' : values.end_time,
      end_date: allDay ? values.end_date : '',
      customerId: values.type === 'OFF' ? '' : ticket?.customerId ?? values.customerId,
      contactId: values.type === 'OFF' ? '' : values.contactId,
      ticketId: values.type === 'OFF' ? '' : ticket?.id ?? values.ticketId,
    };

    try {
      const response = await fetch(entry.id ? `${urls.scheduleAPI}/${entry.id}` : urls.scheduleAPI, {
        method: entry.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        toast.error(`${response.status}:${response.statusText}`);
        return;
      }
      const result = await response.json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }
      toast.success('Saved to the calendar.');
      onSaved();
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const invalid = name => errors[name] ? ' is-invalid' : '';
  const listed = schedulable.some(person => String(person.id) === userId);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <fieldset disabled={readOnly}>
        <div className="row g-3">

          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="visit-who">Who</label>
            <select id="visit-who" className={`form-select${invalid('userId')}`} {...register('userId', { required: true })}>
              {!listed && <option value={userId}>{entry.user ? `${entry.user.first_name} ${entry.user.last_name}` : 'Choose...'}</option>}
              {schedulable.map(person => <option key={person.id} value={person.id}>{person.first_name} {person.last_name}</option>)}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="visit-type">Where</label>
            <select id="visit-type" className="form-select" {...register('type', { onChange: chooseType })}>
              {Object.entries(typeNames).filter(([value]) => !ticket || value !== 'OFF')
                .map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label" htmlFor="visit-date">{allDay ? 'First day' : 'Date'}</label>
            <input id="visit-date" type="date" className={`form-control${invalid('scheduled_date')}`} {...register('scheduled_date', { required: true })} />
            <div className="form-check mt-2">
              <input id="visit-all-day" type="checkbox" className="form-check-input" {...register('allDay')} />
              <label className="form-check-label" htmlFor="visit-all-day">All day</label>
            </div>
          </div>

          {allDay ?
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="visit-until">Last day (if more than one)</label>
              <input id="visit-until" type="date" min={day} className="form-control" {...register('end_date')} />
            </div>
            :
            <>
              <div className="col-6 col-md-4">
                <label className="form-label" htmlFor="visit-start">From</label>
                <input id="visit-start" type="time" className={`form-control${invalid('start_time')}`} {...register('start_time', { required: !allDay })} />
              </div>
              <div className="col-6 col-md-4">
                <label className="form-label" htmlFor="visit-end">To</label>
                <input id="visit-end" type="time" className={`form-control${invalid('end_time')}`} {...register('end_time', { required: !allDay })} />
              </div>
            </>
          }

          {companyDay && !readOnly &&
            <div className="col-12">
              <div className="alert alert-warning py-2 mb-0">{dayLabel(day)} is a company day. {companyLabel(companyDay)}</div>
            </div>
          }

          {sameDay.length > 0 &&
            <div className="col-12">
              <div className={`alert py-2 mb-0 ${clash ? 'alert-warning' : 'alert-secondary'}`}>
                <strong>{clash ? 'This overlaps something already booked' : 'Also booked'} on {dayLabel(day)}:</strong>
                {sameDay.map(other => <div key={other.id}>{timeLabel(other)} · {whereLabel(other)}</div>)}
              </div>
            </div>
          }

          {type !== 'OFF' &&
            <>
              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="visit-customer">Customer{type === 'REMOTE' && ' (optional)'}</label>
                {ticket ?
                  <input id="visit-customer" className="form-control" value={ticket.customerName} disabled />
                  : customers?.length > 0 ?
                    <select id="visit-customer" className={`form-select${invalid('customerId')}`}
                      {...register('customerId', { required: type === 'ONSITE', onChange: () => { setValue('contactId', ''); setValue('ticketId', ''); } })}>
                      <option value="">{type === 'ONSITE' ? 'Choose a customer...' : 'No particular customer'}</option>
                      {[...customers].sort((a, b) => a.customer_name.localeCompare(b.customer_name))
                        .map(customer => <option key={customer.id} value={customer.id}>{customer.customer_name}</option>)}
                    </select>
                    : <div className="form-text">Loading customers...</div>
                }
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label" htmlFor="visit-contact">Contact (optional)</label>
                {contacts.length > 0 ?
                  <select id="visit-contact" className="form-select" {...register('contactId')}>
                    <option value="">Nobody in particular</option>
                    {contacts.map(contact => <option key={contact.id} value={contact.id}>{contact.first_name} {contact.last_name}</option>)}
                  </select>
                  : <select id="visit-contact" className="form-select" disabled><option>No contacts to choose</option></select>
                }
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="visit-ticket">Ticket{!ticket && ' (optional)'}</label>
                {ticket ?
                  <input id="visit-ticket" className="form-control" value={`This ticket (#${ticket.id})`} disabled />
                  : tickets?.length > 0 ?
                    <select id="visit-ticket" className="form-select" {...register('ticketId', { onChange: describe })}>
                      <option value="">No ticket</option>
                      {tickets.map(other => <option key={other.id} value={other.id}>#{other.id} · {other.title}</option>)}
                    </select>
                    : <select id="visit-ticket" className="form-select" disabled>
                      <option>{!customerId ? 'Choose a customer first' : tickets ? 'No open tickets' : 'Loading tickets...'}</option>
                    </select>
                }
              </div>
            </>
          }

          <div className="col-12">
            <label className="form-label" htmlFor="visit-reason">What for</label>
            <input id="visit-reason" className="form-control" maxLength={255} {...register('reason')} />
          </div>

          <div className="col-12">
            <label className="form-label">Notes (optional)</label>
            {readOnly ?
              <div><RichTextDisplay value={entry.notes} emptyText="No notes" /></div>
              : <RichTextField name="notes" control={control} label="Notes" defaultValue={entry.notes}
                placeholder="Anything worth knowing before the visit" />}
          </div>
        </div>
      </fieldset>

      {entry.added_by && <p className="mt-1 mb-0 small text-muted">Added by {entry.added_by}</p>}

      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mt-3">
        <div>
          {entry.id && !readOnly &&
            <DeleteLink url={`${urls.scheduleAPI}/${entry.id}`} what="this calendar entry" label="Delete entry" onDeleted={onSaved} />}
        </div>
        <div>
          <Buttontabi type="button" buttonClass="secondary btn-sm" title={readOnly ? 'Close' : 'Cancel'} onClick={onCancel} />
          {!readOnly &&
            <Buttontabi type="submit" buttonClass="logo btn-sm" title={isSubmitting ? 'Saving...' : 'Save'} disabled={isSubmitting} />}
        </div>
      </div>
    </form>
  )
}

export default ScheduleForm
