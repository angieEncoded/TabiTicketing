import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import Buttontabi from '../Button/Buttontabi'
import { authenticationActions } from '../../store/AuthenticationSlice'
import { changePassword, logout, MIN_PASSWORD_LENGTH } from '../../util/authApi'


// Shown instead of the app when the password was set by someone else
const SetNewPassword = () => {

  const user = useSelector(store => store.auth.user);
  const dispatch = useDispatch();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm();

  const submit = async ({ current_password, new_password }) => {
    setServerError('');
    const result = await changePassword(current_password, new_password);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    dispatch(authenticationActions.userUpdated({ ...user, must_change_password: false }));
  };

  const leave = async () => {
    const result = await logout();
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    dispatch(authenticationActions.logout());
  };

  const field = (name, label, autoComplete, rules) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input id={name} type="password" autoComplete={autoComplete} className={`form-control${errors[name] ? ' is-invalid' : ''}`} {...register(name, rules)} />
      {errors[name] && <div className="invalid-feedback">{errors[name].message}</div>}
    </div>
  );

  return (
    <div className="container contain-small-forms">
      <h2 className="text-center noticaText mb-3">Choose your password</h2>
      <p className="text-center">Welcome, {user.first_name}. The password you signed in with was set for you, so please replace it with one only you know.</p>
      <form className="form-background" noValidate onSubmit={handleSubmit(submit)}>
        <input type="text" autoComplete="username" value={user.work_email} hidden readOnly />
        {field('current_password', 'Temporary password', 'current-password', { required: 'Enter the password you just signed in with.' })}
        {field('new_password', `New password (at least ${MIN_PASSWORD_LENGTH} characters)`, 'new-password', {
          required: 'Enter a new password.',
          minLength: { value: MIN_PASSWORD_LENGTH, message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` },
          maxLength: { value: 256, message: 'Use 256 characters or fewer.' },
        })}
        {field('confirm_password', 'Confirm new password', 'new-password', {
          validate: value => value === getValues('new_password') || 'Passwords do not match.',
        })}
        {serverError && <div className="alert alert-danger py-2" role="alert">{serverError}</div>}
        <div className="d-flex justify-content-between">
          <button type="button" className="btn btn-link btn-sm p-0" onClick={leave}>Log out</button>
          <Buttontabi type="submit" buttonClass="logo" title={isSubmitting ? 'Saving...' : 'Save password'} disabled={isSubmitting} />
        </div>
      </form>
    </div>
  );
};

export default SetNewPassword;
