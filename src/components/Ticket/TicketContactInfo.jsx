import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import { getSelectedTicketData, getTicketQueueTableData } from '../../util/helperFunctions'
import urls from '../../util/apiPaths.json'
import FieldValue from '../Display/FieldValue';


// Picks a different contact from the ticket's customer. It only exists while editing,
// so it starts fresh every time.
const ContactPicker = ({ ticket, contacts, onClose }) => {

  const dispatch = useDispatch();

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: { contactId: String(ticket.contact?.id ?? '') },
  });

  const onSubmit = async (formData) => {
    try {
      const response = await fetch(`${urls.ticketAPI}/${ticket.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        toast.error(`${response.status}:${response.statusText}`);
        return;
      }

      const result = await response.json();
      if (result.status != '200') {
        toast.error(`Error: ${result.status} ${result.message}`);
        return;
      }

      toast.success('Successfully updated the contact.');
      const ticketResults = await getSelectedTicketData(ticket.id, dispatch);
      if (ticketResults.status !== 200) { toast.error(`${ticketResults.status} - ${ticketResults.message}`) }
      getTicketQueueTableData(dispatch);
      onClose();
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  return (
    <form className="d-flex flex-wrap align-items-center gap-2" onSubmit={handleSubmit(onSubmit)}>
      <select className="form-select w-auto" aria-label="Contact" autoFocus {...register('contactId')}>
        <option value="">No contact</option>
        {contacts.map(contact =>
          <option key={contact.id} value={contact.id}>
            {contact.first_name} {contact.last_name}{contact.job_title ? ` - ${contact.job_title}` : ''}
          </option>)}
      </select>
      <Buttontabi type="button" buttonClass="secondary btn-sm" title="Cancel" onClick={onClose} />
      <Buttontabi type="submit" buttonClass="logo btn-sm" title={isSubmitting ? 'Submitting...' : 'Save Contact'} disabled={isSubmitting} />
    </form>
  );
};


const TicketContactInfo = () => {

  const selectedTicket = useSelector(state => state.sticket.ticket);

  // the customer's contacts, loaded when the pencil is clicked; null while not editing
  const [contacts, setContacts] = useState(null);

  // nobody to show for a non-billable call
  if (!selectedTicket?.customer) return null;

  const edit = async () => {
    try {
      const response = await fetch(`${urls.contactAPI}/${selectedTicket.customer.id}`);
      const result = await response.json();
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }
      if (result.contacts.length < 1) {
        toast.info(`${selectedTicket.customer.customer_name} has no contacts yet. Add one from the customer's page.`);
        return;
      }
      setContacts(result.contacts);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  return (
    <>
      <div className="row">
        <div className="col"><strong>Contact:</strong></div>
        <div className="col"><strong>Work Phone:</strong></div>
        <div className="col"><strong>Cell Phone:</strong></div>
        <div className="col"><strong>Email:</strong></div>
      </div>
      <div className="row">
        <div className="col">
          {selectedTicket.contact ? `${selectedTicket.contact.first_name} ${selectedTicket.contact.last_name}` : 'No contact'}
          <i className="las la-edit icon-hover ms-2" title="Change contact" onClick={edit}></i>
        </div>
        <div className="col"><FieldValue value={selectedTicket.contact?.work_phone} /></div>
        <div className="col"><FieldValue value={selectedTicket.contact?.cell_phone} /></div>
        <div className="col"><FieldValue value={selectedTicket.contact?.email} /></div>
      </div>

      {contacts &&
        <div className="mt-2">
          <ContactPicker ticket={selectedTicket} contacts={contacts} onClose={() => setContacts(null)} />
        </div>
      }

      <hr />
    </>
  )
}

export default TicketContactInfo
