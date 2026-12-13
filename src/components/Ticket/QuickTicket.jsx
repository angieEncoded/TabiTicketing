import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import Modal from 'react-bootstrap/Modal';
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import LargeModal from '../Modal/LargeModal';
import TicketDisplay from './TicketDisplay';
import { getAllCustomers, getTicketQueueTableData, getTicketTasksData } from '../../util/helperFunctions';
import urls from '../../util/apiPaths.json';


// Just enough to get the clock running while the caller is still talking
const QuickTicketForm = ({ onCreated, onCancel }) => {

  const dispatch = useDispatch();
  const customers = useSelector(state => state.cust.customers);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    shouldUnregister: true,
    defaultValues: { callType: 'customer', customerName: '', title: '' },
  });

  const nonBillable = watch('callType') === 'nonBillable';
  const findCustomer = (name) => customers.find(c => c.customer_name.toLowerCase() === name?.trim().toLowerCase());

  const onSubmit = async (formData) => {
    try {
      const response = await fetch(`${urls.ticketAPI}/quick`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title.trim(),
          nonBillable,
          customerId: nonBillable ? null : findCustomer(formData.customerName).id,
        }),
      });

      if (!response.ok) {
        toast.error(`${response.status}:${response.statusText}`);
        return;
      }

      const result = await response.json();
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }

      toast.success(`Started the clock on ${result.ticket.title}`);
      onCreated(result.ticket.id);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>

      <div className="mb-3">
        <label htmlFor="quick-type" className="form-label">Call type</label>
        <select id="quick-type" className="form-select" {...register('callType')}>
          <option value="customer">Customer</option>
          <option value="nonBillable">Non-billable Call (not a customer)</option>
        </select>
      </div>

      {!nonBillable &&
        <div className="mb-3">
          <label htmlFor="quick-customer" className="form-label">Customer</label>
          <input id="quick-customer" list="quick-customer-options" autoComplete="off" autoFocus
            {...register('customerName', {
              validate: (value) => Boolean(findCustomer(value)) || 'Pick a customer from the list.',
            })}
            className={errors.customerName ? 'form-control is-invalid' : 'form-control'}
            placeholder="Start typing a name..." />
          <datalist id="quick-customer-options">
            {customers.map(c => <option key={c.id} value={c.customer_name} />)}
          </datalist>
          {errors.customerName && <div className="invalid-feedback">{errors.customerName.message}</div>}
        </div>
      }

      <div className="mb-3">
        <label htmlFor="quick-title" className="form-label">What's it about?</label>
        <input id="quick-title" maxLength={255}
          {...register('title', { validate: (value) => value.trim().length > 0 || 'A short title is required.' })}
          className={errors.title ? 'form-control is-invalid' : 'form-control'}
          placeholder={nonBillable ? 'Who called, and about what' : 'e.g. Printer is offline'} />
        {errors.title && <div className="invalid-feedback">{errors.title.message}</div>}
      </div>

      <div className="text-end">
        <Buttontabi type="button" buttonClass="secondary" title="Cancel" onClick={onCancel} />
        <Buttontabi type="submit" buttonClass="logo" title={isSubmitting ? 'Starting...' : 'Start'} disabled={isSubmitting} />
      </div>
    </form>
  );
};


// The nav bar button, the small form, and then the new ticket itself
const QuickTicket = () => {

  const dispatch = useDispatch();
  const [showForm, setShowForm] = useState(false);
  const [ticketId, setTicketId] = useState(null);

  // bring the queue and open task lists up to date behind the pop-up
  const refreshLists = () => {
    getTicketQueueTableData(dispatch);
    getTicketTasksData(dispatch);
  };

  const open = async () => {
    setShowForm(true);
    const results = await getAllCustomers(dispatch);
    if (results.status !== 200) { toast.error(`${results.status} - ${results.message}`) }
  };

  const handleCreated = (id) => {
    setShowForm(false);
    setTicketId(id);
    refreshLists();
  };

  const closeTicket = () => {
    setTicketId(null);
    refreshLists();
  };

  return (
    <>
      <Buttontabi type="button" buttonClass="logo btn-sm align-self-center" onClick={open}
        title={<><i className="las la-stopwatch"></i> Quick Ticket</>} />

      <Modal show={showForm} onHide={() => setShowForm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="noticaText">Quick Ticket</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <QuickTicketForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />
        </Modal.Body>
      </Modal>

      <LargeModal showFormModal={ticketId !== null} hideFormModal={closeTicket} title="Quick Ticket">
        <TicketDisplay id={ticketId} />
      </LargeModal>
    </>
  );
};

export default QuickTicket;
