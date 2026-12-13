import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import DeleteLink from '../Display/DeleteLink'
import urls from '../../util/apiPaths.json'
import { companyLabel, dayLabel } from './scheduleDates'


// Holidays and early outs: the ones coming up, and a form to add another
const CompanyDays = ({ from, onChanged }) => {

  const [days, setDays] = useState(null);
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { date: '', type: 'HOLIDAY', leave_time: '15:00', name: '' },
  });
  const type = watch('type');

  const load = async () => {
    try {
      const result = await (await fetch(`${urls.scheduleAPI}/days?from=${from}`)).json();
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }
      setDays(result.companyDays);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  useEffect(() => { load(); }, [from]);

  const changed = () => {
    load();
    onChanged();
  };

  const onSubmit = async (values) => {
    try {
      const result = await (await fetch(`${urls.scheduleAPI}/days`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, leave_time: values.type === 'EARLY_OUT' ? values.leave_time : '' }),
      })).json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }
      toast.success('Added to the calendar.');
      reset();
      changed();
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const invalid = name => errors[name] ? ' is-invalid' : '';

  return (
    <>
      {!days && <p className="text-muted">Loading...</p>}
      {days?.length === 0 && <p className="text-muted fst-italic">No holidays or early outs coming up.</p>}
      {days?.map(day =>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 border-bottom py-2" key={day.id}>
          <span>{dayLabel(day.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · {companyLabel(day)}</span>
          <DeleteLink url={`${urls.scheduleAPI}/days/${day.id}`} what={`${day.name} from the calendar`} label="Delete" onDeleted={changed} />
        </div>)}

      <form className="row g-3 mt-1" onSubmit={handleSubmit(onSubmit)}>
        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="company-date">Date</label>
          <input id="company-date" type="date" className={`form-control${invalid('date')}`} {...register('date', { required: true })} />
        </div>
        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="company-type">Kind</label>
          <select id="company-type" className="form-select" {...register('type')}>
            <option value="HOLIDAY">Holiday</option>
            <option value="EARLY_OUT">Early out</option>
          </select>
        </div>
        {type === 'EARLY_OUT' &&
          <div className="col-12 col-md-4">
            <label className="form-label" htmlFor="company-leave">Everyone leaves at</label>
            <input id="company-leave" type="time" className={`form-control${invalid('leave_time')}`} {...register('leave_time', { required: type === 'EARLY_OUT' })} />
          </div>}
        <div className="col-12">
          <label className="form-label" htmlFor="company-name">Name</label>
          <input id="company-name" className={`form-control${invalid('name')}`} maxLength={255} placeholder="Christmas Day"
            {...register('name', { validate: value => value.trim() !== '' })} />
        </div>
        <div className="col-12 text-end">
          <Buttontabi type="submit" buttonClass="logo btn-sm" title={isSubmitting ? 'Adding...' : 'Add day'} disabled={isSubmitting} />
        </div>
      </form>
    </>
  )
}

export default CompanyDays
