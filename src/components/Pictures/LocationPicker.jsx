import { useState } from 'react'
import { toast } from 'react-toastify'
import { useHistory } from '../History/useHistory'
import urls from '../../util/apiPaths.json'

const ADD = '+add'
const LIST = 'picture_location'

// Chooses where pictures were taken, from the shared list, and can add to it on the spot
const LocationPicker = ({ id, value, onChange, disabled }) => {

  const { result, reload } = useHistory(urls.picklistAPI);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  const list = result?.lists?.[LIST];
  const names = list?.items.map(item => item.name) ?? [];
  // a picture can be somewhere that has since come off the list, and must still show it
  const options = value && !names.includes(value) ? [value, ...names] : names;

  const done = chosen => {
    if (chosen !== undefined) onChange(chosen);
    setAdding(false);
    setName('');
  };

  const add = async () => {
    const wanted = name.trim();
    if (!wanted) return;
    // already there, perhaps with other capitals: just choose it
    const existing = names.find(entry => entry.toLowerCase() === wanted.toLowerCase());
    if (existing) return done(existing);

    setBusy(true);
    try {
      const reply = await (await fetch(`${urls.picklistAPI}/${LIST}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: wanted }) })).json();
      if (reply.status !== 200) {
        toast.error(reply.message);
        return;
      }
      await reload();
      done(reply.item.name);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    } finally {
      setBusy(false);
    }
  };

  // Enter here adds the location; it mustn't send the whole picture form
  const onKeyDown = event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add();
  };

  if (!adding) {
    return (
      <select id={id} className="form-select" value={value} disabled={disabled}
        onChange={event => event.target.value === ADD ? setAdding(true) : onChange(event.target.value)}>
        <option value="">No location</option>
        {options.map(entry => <option key={entry} value={entry}>{entry}</option>)}
        <option value={ADD}>+ Add a new location...</option>
      </select>
    );
  }

  return (
    <>
      <div className="input-group">
        <input id={id} className="form-control" autoFocus maxLength={60} placeholder="New location" value={name}
          onChange={event => setName(event.target.value)} onKeyDown={onKeyDown} />
        <button type="button" className="btn btn-tabi-logo" disabled={busy || !name.trim()} onClick={add}>Add</button>
        <button type="button" className="btn btn-outline-secondary" onClick={() => done()}>Cancel</button>
      </div>
      {list?.hint && <div className="form-text fw-semibold">{list.hint}</div>}
    </>
  );
};

export default LocationPicker;
