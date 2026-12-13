import { useState } from 'react'
import { useSelector } from 'react-redux'
import Buttontabi from '../components/Button/Buttontabi'
import ErrorAlert from '../components/ErrorAlert/ErrorAlert'
import UserForm from '../components/Forms/UserForm'
import HistoryTable from '../components/History/HistoryTable'
import { useHistory } from '../components/History/useHistory'
import LargeModal from '../components/Modal/LargeModal'
import UserDetails, { accessName, roleTitle } from '../components/Users/UserDetails'
import urls from '../util/apiPaths.json'


const isActive = user => String(user.status).toLowerCase() === 'active';

const columns = [
  { id: 'name', header: 'Name', accessorFn: row => `${row.first_name} ${row.last_name}` },
  { id: 'email', header: 'Work email', accessorFn: row => row.work_email },
  { id: 'role', header: 'Role', accessorFn: row => roleTitle(row.role) },
  { id: 'tech', header: 'Technician', accessorFn: row => ['1', 'true'].includes(String(row.is_technician)) ? 'Yes' : 'No' },
  { id: 'access', header: 'Access', accessorFn: accessName },
  { id: 'status', header: 'Status', accessorFn: row => isActive(row) ? 'Active' : 'Inactive' },
  { id: 'seen', header: 'Last signed in', accessorFn: row => row.last_login ? new Date(row.last_login).toLocaleDateString('en-US', { dateStyle: 'medium' }) : 'Never' },
];


const Users = () => {

  const { result, reload } = useHistory(urls.usersAPI);
  const [adding, setAdding] = useState(false);
  const [showInactive, setShowInactive] = useState(false);
  const [open, setOpen] = useState(null);

  const rows = result?.users.filter(user => showInactive || isActive(user)) ?? null;
  const current = result?.users.find(user => user.id === open?.id) ?? open;

  const added = async () => {
    await reload();
    setAdding(false);
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center my-3 gap-2">
        <div className="form-check">
          <input type="checkbox" id="show-inactive" className="form-check-input" checked={showInactive} onChange={e => setShowInactive(e.target.checked)} />
          <label htmlFor="show-inactive" className="form-check-label">Show inactive accounts</label>
        </div>
        <Buttontabi type="button" buttonClass="logo" title="Add user" onClick={() => setAdding(true)} disabled={adding} />
      </div>

      {adding && <UserForm onSaved={added} onCancel={() => setAdding(false)} />}

      <HistoryTable title="Manage Users" rows={rows} columns={columns} onRowClick={setOpen} empty="No accounts to show." />

      <LargeModal showFormModal={open !== null} hideFormModal={() => setOpen(null)} title={current && `${current.first_name} ${current.last_name}`}>
        {open && <UserDetails key={open.id} id={open.id} onChanged={reload} />}
      </LargeModal>
    </div>
  )
}

// The server enforces this too; this just avoids showing a page that can't work
const ManageUsers = () => {
  const me = useSelector(store => store.auth.user);
  return ['SYSADMIN', 'MGMT'].includes(me?.role) ? <Users /> : <ErrorAlert error="Only System Administrators and managers can manage users." />;
};

export default ManageUsers
