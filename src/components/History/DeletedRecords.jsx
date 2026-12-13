import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import HistoryTable from './HistoryTable'
import { useHistory } from './useHistory'
import urls from '../../util/apiPaths.json'
import { getAllCustomers } from '../../util/helperFunctions'


// Everything that has been deleted, newest first, with a way to bring it back
const DeletedRecords = () => {

  const { result, reload } = useHistory(urls.deletedAPI);
  const [busy, setBusy] = useState(null); // the one being restored
  const dispatch = useDispatch();

  const restore = async item => {
    setBusy(`${item.type}-${item.id}`);
    try {
      const restored = await (await fetch(`${urls.deletedAPI}/${item.type}/${item.id}/restore`, { method: 'POST' })).json();
      if (restored.status !== 200) {
        toast.error(restored.message);
        return;
      }
      toast.success(`Restored ${item.label}.`);
      await reload();
      // the customer table counts what belongs to each customer
      if (item.customerId) await getAllCustomers(dispatch);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    } finally {
      setBusy(null);
    }
  };

  const columns = [
    { id: 'when', header: 'Deleted', accessorFn: row => new Date(row.deletedAt).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }) },
    { id: 'kind', header: 'Kind', accessorFn: row => row.kind },
    { id: 'what', header: 'What', accessorFn: row => row.label },
    { id: 'customer', header: 'Customer', accessorFn: row => row.customer ?? '' },
    { id: 'by', header: 'Deleted by', accessorFn: row => row.deletedBy ?? '' },
    {
      id: 'restore',
      header: '',
      cell: ({ row: { original: item } }) => item.canRestore ?
        <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Restore ${item.label}`}
          disabled={busy !== null} onClick={() => restore(item)}>{busy === `${item.type}-${item.id}` ? 'Restoring...' : 'Restore'}</button>
        : <span className="small text-muted">Ask a manager</span>,
    },
  ];

  return (
    <HistoryTable title="Recently Deleted" rows={result?.items ?? null} columns={columns} empty="Nothing has been deleted." />
  )
}

export default DeletedRecords
