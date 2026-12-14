import { useCallback, useState } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import { getSelectedCustomerData, getAllCustomers } from '../../util/helperFunctions'
import { useCanEdit } from './CanEdit'


// A "Delete" link that asks before it does anything. The record is only marked as
// deleted on the server, so it can still be recovered from the database.
const DeleteLink = ({ url, what, detail, note, label = 'Delete', customerId, onDeleted }) => {

  // detail (an address, say) is long enough to get a line of its own
  const fullName = detail ? `${what} ${detail}` : what;

  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const dispatch = useDispatch();
  const canEdit = useCanEdit();

  // The question is taller than the link, so near the bottom of a window its buttons
  // would open out of sight. Scroll just far enough to show them.
  const showAll = useCallback(node => node?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }), []);

  const remove = async () => {
    setBusy(true);
    try {
      const response = await fetch(url, { method: 'DELETE' });

      if (!response.ok) {
        toast.error(`${response.status}:${response.statusText}`);
        return;
      }

      const result = await response.json();
      if (result.status !== 200) {
        toast.error(result.message);
        return;
      }

      toast.success(`Deleted ${fullName}.`);
      onDeleted?.();

      // refresh the background customer and customer table, when it belongs to one
      if (!customerId) return;
      const custResults = await getSelectedCustomerData(customerId, dispatch);
      if (custResults.status !== 200) { toast.error(`${custResults.status} - ${custResults.message}`) }
      const tableResults = await getAllCustomers(dispatch);
      if (tableResults.status !== 200) { toast.error(`${tableResults.status} - ${tableResults.message}`) }
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  if (!canEdit) return null;

  return (
    // inline-flex so the link lines up with any Edit link beside it
    // clicks stay here, so deleting a table row doesn't also open it
    <span className="d-inline-flex" onClick={event => event.stopPropagation()}>
      {!confirming ?
        <button type="button" className="btn btn-link btn-sm text-danger p-0" aria-label={`Delete ${fullName}`}
          onClick={() => setConfirming(true)}>{label}</button>
        :
        <span ref={showAll} className="d-inline-block" role="alert" style={{ scrollMarginBottom: '1rem' }}>
          {detail ?
            <span className="d-block mb-2">
              <span className="d-block">Delete {what}:</span>
              <span className="d-block">{detail}</span>
            </span>
            :
            <span className="d-block mb-2">Delete {what}?{note ? ` ${note}` : ''}</span>
          }
          {/* kept together under the question, so narrow cards don't split them */}
          <span className="d-flex justify-content-end gap-2 text-nowrap">
            <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={remove}>{busy ? 'Deleting...' : 'Yes, delete'}</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
          </span>
        </span>
      }
    </span>
  );
};

export default DeleteLink;
