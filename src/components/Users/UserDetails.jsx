import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import UserForm, { roles } from '../Forms/UserForm'
import Loading from '../LoadingScreens/Loading.jsx'
import RichTextDisplay from '../RichText/RichTextDisplay'
import { Line } from '../Vendors/ContactLines'
import { useHistory } from '../History/useHistory'
import { MIN_PASSWORD_LENGTH } from '../../util/authApi'
import urls from '../../util/apiPaths.json'


const send = async (url, method, body = {}) => {
  try {
    const result = await (await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
    if (result.status !== 200) toast.error(result.message);
    return result.status === 200;
  } catch (error) {
    toast.error(`${error.message} - is the server down?`);
    return false;
  }
};

// the same rule the server applies, in words
export const accessName = user => ['MGMT', 'SYSADMIN'].includes(user.role) ? 'Full'
  : ['1', 'true'].includes(String(user.is_technician)) ? 'Can edit' : 'View only';

export const roleTitle = value => roles.find(role => role.value === value)?.title ?? value;


// Sets a temporary password for someone else
const ResetPassword = ({ user, onDone }) => {

  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm();

  const submit = async ({ password }) => {
    if (!await send(`${urls.usersAPI}/${user.id}/password`, 'PUT', { password })) return;
    toast.success(`Password reset. ${user.first_name} will choose a new one at next sign in.`);
    onDone();
  };

  return (
    <form className="form-background mb-3" noValidate onSubmit={handleSubmit(submit)}>
      <div className="row g-2">
        <div className="col-12 col-md-6">
          <label htmlFor="temp-password" className="form-label">Temporary password</label>
          <input id="temp-password" type="password" autoComplete="new-password" className={`form-control${errors.password ? ' is-invalid' : ''}`}
            {...register('password', {
              required: 'Enter a temporary password.',
              minLength: { value: MIN_PASSWORD_LENGTH, message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` },
            })} />
          {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="temp-confirm" className="form-label">Confirm it</label>
          <input id="temp-confirm" type="password" autoComplete="new-password" className={`form-control${errors.confirm ? ' is-invalid' : ''}`}
            {...register('confirm', { validate: value => value === getValues('password') || 'Passwords do not match.' })} />
          {errors.confirm && <div className="invalid-feedback">{errors.confirm.message}</div>}
        </div>
      </div>
      <div className="form-text">This signs them out. Give them the password privately.</div>
      <div className="text-end mt-2">
        <Buttontabi type="button" buttonClass="secondary btn-sm" title="Cancel" onClick={onDone} />
        <Buttontabi type="submit" buttonClass="logo btn-sm" title={isSubmitting ? 'Saving...' : 'Reset password'} disabled={isSubmitting} />
      </div>
    </form>
  );
};


// Says what is still theirs before the account is turned off
const Deactivate = ({ user, onDone, onCancel }) => {

  const { result } = useHistory(`${urls.usersAPI}/${user.id}/assigned`);
  const [busy, setBusy] = useState(false);

  if (!result) return <Loading />;

  const { tickets, visits, onCall } = result;
  const nothing = !tickets.length && !visits.length && !onCall.length;

  const confirm = async () => {
    setBusy(true);
    if (await send(`${urls.usersAPI}/${user.id}/deactivate`, 'POST')) {
      toast.success(`${user.first_name} ${user.last_name} is deactivated.`);
      await onDone();
    }
    setBusy(false);
  };

  return (
    <div className="alert alert-warning" role="alert">
      <p className="mb-2">Deactivate {user.first_name} {user.last_name}? They are signed out and can't log in. Their past work keeps their name.</p>
      {nothing ?
        <p className="mb-2">Nothing is waiting on them.</p>
        :
        <>
          <p className="mb-1">These are still theirs, and stay that way until someone else takes them:</p>
          <ul>
            {tickets.map(t => <li key={`t${t.id}`}>Open ticket #{t.id} {t.title}</li>)}
            {visits.map(v => <li key={`v${v.id}`}>Calendar entry on {v.scheduled_date}{v.reason && `: ${v.reason}`}</li>)}
            {onCall.map(w => <li key={`c${w.id}`}>On call the week of {w.start_date}</li>)}
          </ul>
        </>
      }
      <div className="text-end">
        <button type="button" className="btn btn-sm btn-outline-secondary me-2" disabled={busy} onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={confirm}>{busy ? 'Deactivating...' : 'Yes, deactivate'}</button>
      </div>
    </div>
  );
};


// One account, and what can be done with it
const UserDetails = ({ id, onChanged }) => {

  const { result, reload } = useHistory(`${urls.usersAPI}/${id}`);
  const [doing, setDoing] = useState(''); // 'edit', 'password' or 'deactivate'
  const me = useSelector(store => store.auth.user);

  if (!result) return <Loading />;
  const user = result.user;
  const own = user.id === me.id;
  const locked = user.role === 'SYSADMIN' && me.role !== 'SYSADMIN';
  const active = String(user.status).toLowerCase() === 'active';

  const changed = async () => {
    await reload();
    await onChanged();
    setDoing('');
  };

  const reactivate = async () => {
    if (!await send(`${urls.usersAPI}/${user.id}/reactivate`, 'POST')) return;
    toast.success(`${user.first_name} ${user.last_name} can log in again.`);
    await changed();
  };

  if (doing === 'edit') return <UserForm user={user} onSaved={changed} onCancel={() => setDoing('')} />;

  return (
    <>
      <div className="mb-3">
        <div><span className="text-muted">Role:</span> {roleTitle(user.role)}{['1', 'true'].includes(String(user.is_technician)) && ' · Technician'}</div>
        <div><span className="text-muted">Access:</span> {accessName(user)}</div>
        {user.job_title && <div><span className="text-muted">Job title:</span> {user.job_title}</div>}
        <div><span className="text-muted">Status:</span> {active ? 'Active' : 'Inactive'}</div>
        <div><span className="text-muted">Last signed in:</span> {user.last_login ? new Date(user.last_login).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never'}</div>
        <div className="mt-2">
          <Line label="Work email" value={user.work_email} />
          <Line label="Work phone" value={user.work_phone}>{user.work_phone}{user.extension && ` ext. ${user.extension}`}</Line>
          <Line label="Cell phone" value={user.cell_phone} />
          <Line label="Personal email" value={user.personal_email} />
        </div>
        {user.notes && <div className="mt-2"><RichTextDisplay value={user.notes} /></div>}
      </div>

      {doing === 'password' && <ResetPassword user={user} onDone={() => setDoing('')} />}
      {doing === 'deactivate' && <Deactivate user={user} onDone={changed} onCancel={() => setDoing('')} />}

      {locked ?
        <p className="text-muted">Only a System Administrator can change this account.</p>
        :
        !doing &&
        <>
          <div className="d-flex flex-wrap gap-2">
            <Buttontabi type="button" buttonClass="logo btn-sm" title="Edit details" onClick={() => setDoing('edit')} />
            {!own && <Buttontabi type="button" buttonClass="logo btn-sm" title="Reset password" onClick={() => setDoing('password')} />}
            {!own && (active ?
              <button type="button" className="btn btn-sm btn-outline-danger ms-auto" onClick={() => setDoing('deactivate')}>Deactivate</button>
              :
              <button type="button" className="btn btn-sm btn-outline-secondary ms-auto" onClick={reactivate}>Reactivate</button>)}
          </div>
          {own && <p className="text-muted mt-2">This is your account. Change your password from the menu under your name.</p>}
        </>
      }
    </>
  );
};

export default UserDetails;
