import React, { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import { changePassword, MIN_PASSWORD_LENGTH } from '../../util/authApi';

const ChangePasswordModal = ({ show, onHide }) => {

  const [isPending, setIsPending] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({ mode: 'onTouched' });

  const close = () => {
    reset();
    setServerError('');
    onHide();
  };

  const onSubmit = async ({ current_password, new_password }) => {
    setIsPending(true);
    setServerError('');
    const result = await changePassword(current_password, new_password);
    setIsPending(false);

    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    toast.success('Your password has been changed.');
    close();
  };

  const inputClass = (field) => errors[field] ? 'form-control is-invalid' : 'form-control';

  return (
    <Modal show={show} onHide={close} centered>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="noticaText">Change Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Hidden username field helps password managers save the new password */}
          <input type="text" autoComplete="username" hidden readOnly />

          <div className="mb-3">
            <label htmlFor="cp-current" className="form-label">Current password</label>
            <input id="cp-current" type="password" autoComplete="current-password" className={inputClass('current_password')}
              {...register('current_password', { required: 'Enter your current password.' })} />
            {errors.current_password && <div className="invalid-feedback">{errors.current_password.message}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="cp-new" className="form-label">New password</label>
            <input id="cp-new" type="password" autoComplete="new-password" className={inputClass('new_password')}
              {...register('new_password', {
                required: 'Enter a new password.',
                minLength: { value: MIN_PASSWORD_LENGTH, message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` },
                maxLength: { value: 256, message: 'Use 256 characters or fewer.' },
              })} />
            {errors.new_password
              ? <div className="invalid-feedback">{errors.new_password.message}</div>
              : <div className="form-text">At least {MIN_PASSWORD_LENGTH} characters. A few random words make a strong, memorable password.</div>
            }
          </div>

          <div className="mb-2">
            <label htmlFor="cp-confirm" className="form-label">Confirm new password</label>
            <input id="cp-confirm" type="password" autoComplete="new-password" className={inputClass('confirm_password')}
              {...register('confirm_password', {
                required: 'Confirm your new password.',
                validate: (value) => value === getValues('new_password') || 'Passwords do not match.',
              })} />
            {errors.confirm_password && <div className="invalid-feedback">{errors.confirm_password.message}</div>}
          </div>

          {serverError && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{serverError}</div>}
        </Modal.Body>
        <Modal.Footer>
          <Buttontabi type="button" buttonClass="secondary" title="Cancel" onClick={close} />
          <Buttontabi type="submit" buttonClass="logo" title={isPending ? 'Saving...' : 'Change Password'} disabled={isPending} />
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default ChangePasswordModal;
