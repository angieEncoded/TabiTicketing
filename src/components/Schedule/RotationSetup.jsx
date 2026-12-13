import { useState } from 'react'
import { toast } from 'react-toastify'
import urls from '../../util/apiPaths.json'
import { addDays, dayLabel, lastFriday, toDay } from './scheduleDates'


// how far ahead a rotation can be told to start
const START_CHOICES = 60;
const longDay = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };

// Sets the whole rotation in one go: who takes part, in what order, from which Friday and
// for how long. Not every technician has to be in it.
//   through - the Friday of the last week already filled in, if any
const RotationSetup = ({ from, technicians, through, onSaved, onCancel }) => {

  const [start, setStart] = useState(from);
  const [order, setOrder] = useState([]); // user ids, in the order they take their turns
  const [weeks, setWeeks] = useState('52');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const thisFriday = lastFriday(toDay(new Date()));
  const starts = Array.from({ length: START_CHOICES }, (_, week) => addDays(thisFriday, week * 7));
  if (!starts.includes(from)) starts.unshift(from);

  const nameOf = id => {
    const person = technicians.find(other => other.id === id);
    return `${person.first_name} ${person.last_name}`;
  };
  const waiting = technicians.filter(person => !order.includes(person.id));

  const move = (index, direction) => {
    const next = [...order];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setOrder(next);
  };

  const count = Number(weeks);
  const ready = order.length > 0 && Number.isInteger(count) && count >= 1 && count <= 104;
  const replacing = Boolean(through) && through >= start;

  const save = async () => {
    setBusy(true);
    try {
      const result = await (await fetch(`${urls.scheduleAPI}/oncall/rotation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start_date: start, userIds: order, weeks: count }),
      })).json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }
      toast.success('On-call rotation saved.');
      onSaved(start);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <div className="border rounded p-3 mb-3">
      <h6>Repeating rotation</h6>
      <p className="small text-muted">Add the people who take on-call, in the order of their turns. They repeat in that order.</p>

      <ol className="mb-2">
        {order.map((id, index) =>
          <li key={id} className="mb-1">
            <div className="d-flex justify-content-between align-items-center gap-2">
              <span>{nameOf(id)}</span>
              <span className="btn-group btn-group-sm">
                <button type="button" className="btn btn-outline-secondary" aria-label={`Move ${nameOf(id)} up`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
                <button type="button" className="btn btn-outline-secondary" aria-label={`Move ${nameOf(id)} down`} disabled={index === order.length - 1} onClick={() => move(index, 1)}>↓</button>
                <button type="button" className="btn btn-outline-secondary" aria-label={`Take ${nameOf(id)} out`} onClick={() => setOrder(order.filter(other => other !== id))}>×</button>
              </span>
            </div>
          </li>)}
      </ol>

      {waiting.length > 0 &&
        <select className="form-select form-select-sm mb-3" aria-label="Add to the rotation" value=""
          onChange={e => setOrder([...order, Number(e.target.value)])}>
          <option value="">Add a person...</option>
          {waiting.map(person => <option key={person.id} value={person.id}>{person.first_name} {person.last_name}</option>)}
        </select>}

      <div className="row g-2 mb-3">
        <div className="col-12">
          <label className="form-label" htmlFor="rotation-start">First turn starts</label>
          <select id="rotation-start" className="form-select form-select-sm" value={start} onChange={e => setStart(e.target.value)}>
            {starts.map(friday => <option key={friday} value={friday}>{dayLabel(friday, longDay)}</option>)}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="rotation-weeks">For how many weeks</label>
          <input id="rotation-weeks" type="number" min={1} max={104} className="form-control form-control-sm" value={weeks} onChange={e => setWeeks(e.target.value)} />
        </div>
      </div>

      {confirming ?
        <div role="alert">
          <p className="mb-2">This replaces every on-call week from {dayLabel(start, longDay)} on, including any swaps.</p>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-sm btn-outline-secondary" disabled={busy} onClick={() => setConfirming(false)}>Keep what is there</button>
            <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Yes, replace'}</button>
          </div>
        </div>
        :
        <div className="d-flex justify-content-end gap-2">
          {onCancel && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onCancel}>Cancel</button>}
          <button type="button" className="btn btn-sm btn-tabi-logo" disabled={!ready || busy} onClick={() => replacing ? setConfirming(true) : save()}>Set rotation</button>
        </div>
      }
    </div>
  )
}

export default RotationSetup
