import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import RichTextDisplay from '../RichText/RichTextDisplay';
import { toPlainText } from '../RichText/richText';
import { getAllCustomers } from '../../util/helperFunctions';
import urls from '../../util/apiPaths.json';
import { useHistory } from '../History/useHistory';


// date inputs use YYYY-MM-DD, read as the user's own days
const inputDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const startOfDay = (value, daysLater = 0) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day + daysLater);
};
const longDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const duration = (minutes) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;


// What gets printed. Everything on it is meant for the customer to read.
const Report = ({ report, showNonBillable }) => {

  const lines = report.tickets.filter(t => showNonBillable || !t.non_billable);
  const total = report.tickets.filter(t => !t.non_billable).reduce((sum, t) => sum + t.minutes, 0);
  const company = useHistory(urls.settingsAPI).result;

  return (
    <div className="report-sheet bg-body text-body rounded border p-3 p-md-4">
      {(company?.logoUrl || company?.companyName) &&
        <div className="d-flex align-items-center gap-3 border-bottom pb-3 mb-3">
          {company.logoUrl && <img src={company.logoUrl} alt="" style={{ maxHeight: '4.5rem', maxWidth: '14rem' }} />}
          {company.companyName && <div className="fs-4 fw-semibold">{company.companyName}</div>}
        </div>
      }
      <h3 className="noticaText mb-0">Service Report: {report.customer.customer_name}</h3>
      <p className="text-muted">{longDate(report.from)} to {longDate(report.to)}</p>

      {lines.length < 1 && <p>No work was recorded in this period.</p>}

      {lines.length >= 1 &&
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Work done</th>
              <th className="text-end text-nowrap">Time</th>
            </tr>
          </thead>
          <tbody>
            {lines.map(ticket =>
              <tr key={ticket.id} className="report-line">
                <td className="text-nowrap">{longDate(new Date(ticket.first_worked))}</td>
                <td>
                  <strong>{ticket.title}</strong>
                  <RichTextDisplay value={ticket.customer_solution} />
                </td>
                <td className="text-end text-nowrap">
                  {duration(ticket.minutes)}
                  {ticket.non_billable && <div className="small text-muted">Non-billable</div>}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      }

      <p className="text-end fs-5 mb-0">
        <strong>Total billable time: {duration(total)}</strong> ({(total / 60).toFixed(2)} hours)
      </p>
    </div>
  );
};


const TicketReport = ({ closeComponent }) => {

  const dispatch = useDispatch();
  const customers = useSelector(state => state.cust.customers);
  const [report, setReport] = useState(null);
  const [showNonBillable, setShowNonBillable] = useState(true);

  const today = new Date();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      customerId: '',
      from: inputDate(new Date(today.getFullYear(), today.getMonth(), 1)),
      to: inputDate(today),
    },
  });

  useEffect(() => {
    getAllCustomers(dispatch).then(results => {
      if (results.status !== 200) { toast.error(`${results.status} - ${results.message}`) }
    });
  }, [dispatch]);

  const onSubmit = async ({ customerId, from, to }) => {
    if (!customerId || !from || !to) {
      toast.error('Choose a customer and both dates.');
      return;
    }
    setReport(null);
    try {
      // "to" is included, so ask for everything before the start of the next day
      const query = new URLSearchParams({ from: startOfDay(from).toISOString(), to: startOfDay(to, 1).toISOString() });
      const response = await fetch(`${urls.reportsAPI}/tickets/${customerId}?${query}`);
      const result = await response.json();
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }
      setReport({ ...result, from: startOfDay(from), to: startOfDay(to) });
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const missingSolution = report?.tickets.filter(t => !toPlainText(t.customer_solution).trim()) ?? [];

  return (
    <>
      <form className="form-background mb-3 no-print" onSubmit={handleSubmit(onSubmit)}>
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label htmlFor="report-customer" className="form-label">Customer</label>
            <select id="report-customer" className="form-select" {...register('customerId')}>
              <option value="">Choose a customer...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.customer_name}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="report-from" className="form-label">From</label>
            <input id="report-from" type="date" className="form-control" {...register('from')} />
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="report-to" className="form-label">To</label>
            <input id="report-to" type="date" className="form-control" {...register('to')} />
          </div>
          <div className="col-12 col-md-2">
            <Buttontabi type="submit" buttonClass="logo" title={isSubmitting ? 'Running...' : 'Run report'} disabled={isSubmitting} />
          </div>
        </div>
        <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
          <div className="form-check">
            <input id="report-non-billable" type="checkbox" className="form-check-input"
              checked={showNonBillable} onChange={e => setShowNonBillable(e.target.checked)} />
            <label htmlFor="report-non-billable" className="form-check-label">Show non-billable work on the report</label>
          </div>
          <button type="button" className="btn btn-link btn-sm p-0" onClick={closeComponent}>Close report</button>
        </div>
      </form>

      {report &&
        <>
          {(missingSolution.length > 0 || report.running.length > 0) &&
            <div className="alert alert-warning no-print">
              {missingSolution.length > 0 &&
                <p className="mb-1">No Customer Solution yet: {missingSolution.map(t => `#${t.id} ${t.title}`).join(', ')}</p>}
              {report.running.length > 0 &&
                <p className="mb-0">Clock still running, so not counted: {report.running.map(t => `#${t.ticketId} ${t.task_name}`).join(', ')}</p>}
            </div>
          }

          <Report report={report} showNonBillable={showNonBillable} />

          <div className="text-end my-3 no-print">
            <Buttontabi type="button" buttonClass="logo" title={<><i className="las la-print"></i> Print</>} onClick={() => window.print()} />
          </div>
        </>
      }
    </>
  );
};

export default TicketReport;
