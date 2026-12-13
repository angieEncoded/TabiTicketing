import { useState } from 'react'
import { toast } from 'react-toastify'
import DeleteLink from '../Display/DeleteLink'
import urls from '../../util/apiPaths.json'

const send = async (url, method, name) => {
  try {
    const result = await (await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) })).json();
    if (result.status !== 200) toast.error(result.message);
    return result.status === 200;
  } catch (error) {
    toast.error(`${error.message} - is the server down?`);
    return false;
  }
};

// A box for one name, used both to add and to rename
const NameForm = ({ label, button, start = '', onSave, onCancel }) => {
  const [name, setName] = useState(start);
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const saved = await onSave(name.trim());
    setBusy(false);
    if (saved) setName('');
  };

  return (
    <form className="input-group input-group-sm" onSubmit={submit}>
      <input className="form-control" aria-label={label} placeholder={label} maxLength={60} value={name} onChange={e => setName(e.target.value)} />
      <button type="submit" className="btn btn-tabi-logo" disabled={busy || !name.trim()}>{button}</button>
      {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>}
    </form>
  );
};

// One list and everything on it
const PickListCard = ({ list, title, hint, items, onChanged }) => {

  const [renaming, setRenaming] = useState(null);

  const add = async name => {
    if (!await send(`${urls.picklistAPI}/${list}`, 'POST', name)) return false;
    await onChanged();
    return true;
  };

  const rename = async name => {
    if (!await send(`${urls.picklistAPI}/items/${renaming}`, 'PUT', name)) return false;
    await onChanged();
    setRenaming(null);
    return true;
  };

  return (
    <div className="card h-100">
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{title}</h5>
        {hint && <p className="small text-muted">{hint}</p>}
        <ul className="list-group list-group-flush mb-3">
          {items.map(item =>
            <li className="list-group-item px-0" key={item.id}>
              {renaming === item.id ?
                <NameForm label={`New name for ${item.name}`} button="Save" start={item.name} onSave={rename} onCancel={() => setRenaming(null)} />
                :
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <span>{item.name}</span>
                  {item.locked ?
                    <span className="small text-muted">Built in</span>
                    :
                    <span className="d-flex align-items-center gap-3">
                      <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Rename ${item.name}`} onClick={() => setRenaming(item.id)}>Rename</button>
                      <DeleteLink url={`${urls.picklistAPI}/items/${item.id}`} what={item.name} label="Remove" onDeleted={onChanged} />
                    </span>
                  }
                </div>
              }
            </li>)}
          {items.length < 1 && <li className="list-group-item px-0 text-muted">Nothing on this list yet.</li>}
        </ul>
        <div className="mt-auto">
          <NameForm label={`Add to ${title.toLowerCase()}`} button="Add" onSave={add} />
        </div>
      </div>
    </div>
  );
};

export default PickListCard;
