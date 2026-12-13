import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import urls from '../../util/apiPaths.json'
import RotationSetup from './RotationSetup'
import { addDays, dayLabel } from './scheduleDates'


// How many weeks are listed at once
const WEEKS = 10;

// Who takes which week. A repeating rotation fills them all in one go; after that single
// weeks can be swapped, and each choice saves as soon as it is made.
const OnCallRotation = ({ from, technicians, onChanged }) => {

  const [first, setFirst] = useState(from); // the Friday at the top of the list
  const [data, setData] = useState(null);
  const [settingUp, setSettingUp] = useState(false);
  const latest = useRef('');
  const fridays = Array.from({ length: WEEKS }, (_, week) => addDays(first, week * 7));

  const load = async (top = first) => {
    const query = `?from=${top}&to=${addDays(top, (WEEKS - 1) * 7)}`;
    latest.current = query;
    try {
      const result = await (await fetch(`${urls.scheduleAPI}${query}`)).json();
      if (latest.current !== query) return; // paged on since this was asked for
      if (result.status !== 200) {
        toast.error(`${result.status} ${result.message}`);
        return;
      }
      setData(result);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  useEffect(() => { load(); }, [first]);

  const choose = async (start_date, userId) => {
    try {
      const result = await (await fetch(`${urls.scheduleAPI}/oncall`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start_date, userId }),
      })).json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }
      toast.success('On-call week saved.');
      await load();
      onChanged();
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const rotationSaved = start => {
    setSettingUp(false);
    setFirst(start);
    load(start);
    onChanged();
  };

  if (!data) return <p className="text-muted">Loading...</p>;

  const { onCall, onCallThrough } = data;
  // with nothing filled in yet, setting up is what they came to do
  const showSetup = settingUp || !onCallThrough;

  return (
    <>
      <p className="text-muted mb-2">
        Each turn runs from Friday to the following Friday.
        {onCallThrough && ` Filled in up to ${dayLabel(addDays(onCallThrough, 7), { month: 'short', day: 'numeric', year: 'numeric' })}.`}
      </p>

      {showSetup ?
        <RotationSetup from={first} technicians={technicians} through={onCallThrough} onSaved={rotationSaved}
          onCancel={onCallThrough ? () => setSettingUp(false) : undefined} />
        :
        <button type="button" className="btn btn-sm btn-outline-secondary mb-3" onClick={() => setSettingUp(true)}>Set up a repeating rotation</button>
      }

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="mb-0">Week by week</h6>
        <span className="btn-group btn-group-sm">
          <button type="button" className="btn btn-outline-secondary" onClick={() => setFirst(addDays(first, -WEEKS * 7))}>‹ Earlier</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => setFirst(addDays(first, WEEKS * 7))}>Later ›</button>
        </span>
      </div>
      {fridays.map(friday => {
        const week = onCall.find(other => other.start_date === friday);
        const listed = technicians.some(person => person.id === week?.userId);
        return (
          <div className="row g-2 align-items-center mb-2" key={friday}>
            <label className="col-12 col-sm-6 form-label mb-0" htmlFor={`oncall-${friday}`}>{dayLabel(friday)} to {dayLabel(addDays(friday, 7))}</label>
            <div className="col-12 col-sm-6">
              <select id={`oncall-${friday}`} className="form-select form-select-sm" value={week?.userId ?? ''} onChange={e => choose(friday, e.target.value)}>
                <option value="">Not set</option>
                {week && !listed && <option value={week.userId}>{week.user?.first_name} {week.user?.last_name}</option>}
                {technicians.map(person => <option key={person.id} value={person.id}>{person.first_name} {person.last_name}</option>)}
              </select>
            </div>
          </div>
        )
      })}
    </>
  )
}

export default OnCallRotation
