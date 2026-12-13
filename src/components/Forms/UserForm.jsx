
import { useForm } from "react-hook-form"
import { useState, useEffect, use } from "react";
import { useSelector } from 'react-redux';
import Buttontabi from "../Button/Buttontabi";
import regexPatterns from "../../util/regexPatterns";
import { toast } from "react-toastify";
import urls from "../../util/apiPaths.json";
import PhoneInput from 'react-phone-number-input/react-hook-form-input';
import { MIN_PASSWORD_LENGTH } from "../../util/authApi";
import RichTextField from '../RichText/RichTextField';

export const roles = [
  { value: 'SUPPORT', title: 'Customer Support' },
  { value: 'OFFICE', title: 'Office Administration' },
  { value: 'MGMT', title: 'Management' },
  { value: 'SYSADMIN', title: 'System Administration' },
];

const textFields = ['first_name', 'middle_name', 'last_name', 'work_email', 'job_title', 'extension', 'personal_email', 'notes'];
const phones = ['work_phone', 'cell_phone'];
// the phone inputs only understand numbers stored with their country code
const international = value => value?.startsWith('+') ? value : undefined;

// Adds a user, or edits the one given
const UserForm = ({ user, onSaved, onCancel }) => {

  const [isPending, setIsPending] = useState(false);
  const me = useSelector(store => store.auth.user);

  // only a System Administrator hands out that role, and nobody changes their own
  const roleChoices = roles.filter(role => user && user.id === me.id
    ? role.value === user.role
    : role.value !== 'SYSADMIN' || me.role === 'SYSADMIN');

  const defaultValues = user ? {
    ...Object.fromEntries(textFields.map(name => [name, user[name] ?? ''])),
    ...Object.fromEntries(phones.map(name => [name, international(user[name])])),
    role: user.role,
    is_technician: ['1', 'true'].includes(String(user.is_technician)),
  } : { status: 'Active', role: 'SUPPORT' };

  // registration for the react form
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setError,
    formState,
    formState: { errors, isValid, dirtyFields },
  } = useForm({
    mode: 'onChange',
    defaultValues,
  })


  useEffect(() => {
    if (formState.isSubmitSuccessful && !user) {
      reset();
    }
  }, [formState, reset])

  const onSubmit = async (formData) => {

    setIsPending(true); // invoke our spinner

    // confirm_password only exists to catch typos; the server just needs the password
    const { confirm_password, ...formPost } = formData;

    // an emptied phone has to be sent as empty, and one the input couldn't show is left as it was
    if (user) {
      phones.forEach(name => { formPost[name] = dirtyFields[name] ? formData[name] ?? '' : user[name] ?? ''; });
      formPost.salutation = user.salutation ?? '';
    }

    try {

      const results = await fetch(user ? `${urls.usersAPI}/${user.id}` : urls.usersAPI, {
        method: user ? "PUT" : "POST",
        headers: {
          "Content-Type": 'application/json'
        },
        body: JSON.stringify(formPost)
      })

      // if server cannot respond
      if (!results.ok) {
        // !!! TODO - logging here
        setIsPending(false);
        toast.error(`${results.status}:${results.statusText}`);
        return;
      }

      const serverResponse = await results.json();

      // The server may respond with a validation error, capture that here with feedback for the user
      if (serverResponse.error && serverResponse.error.length > 1) {
        // !!! TODO - logging here
        setIsPending(false);
        toast.error(`Server responded with: ${serverResponse.error}`);
        return;
      }

      if (serverResponse.status == "200") {
        toast.success(user ? `Saved ${serverResponse.user.first_name}'s details.` : `Successfully added ${serverResponse.user.first_name}`);
        setIsPending(false);
        await onSaved?.(serverResponse.user);
      } else {
        setIsPending(false);
        setError("root.serverError", { type: serverResponse.status }) // prevent the form from clearing
        toast.error(`${serverResponse.status} ${serverResponse.message}`);
        return;
      }
      
    } catch (error) { // will capture if the server is down
      setIsPending(false)
      toast.error(`${error.status} ${error.message}`)
    }
  }

  return (

    <>

      <div className="form-background mb-5 mx-auto">
        <h2 className="text-center noticaText">{user ? `Edit ${user.first_name} ${user.last_name}` : 'Add a new user'}</h2>
        <hr />

        <form onSubmit={handleSubmit(onSubmit)}>

          <div className="row">

            {/* FIRST COLUMN */}
            <div className="col-12 col-lg-6">

              {/* ================= TECHNICIAN FIRST NAME ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="col-form-label">First Name</label>
                </div>
                <div className="col-12 col-md-9">
                  <input {...register("first_name", {
                    required: true,
                    pattern: regexPatterns.alphaNumeric
                  })}
                    className={errors.first_name && dirtyFields.first_name ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"First Name: (Required)"} autoFocus={true} />
                </div>
              </div>

              {/* ================= TECHNICIAN MIDDLE NAME ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="col-form-label">Middle</label>
                </div>
                <div className="col-12 col-md-9">
                  <input {...register("middle_name", {
                    required: false,
                    pattern: regexPatterns.alphaNumeric
                  })}
                    className={errors.middle_name && dirtyFields.middle_name ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Middle Name: (Optional)"} />
                </div>
              </div>


              {/* ================= TECHNICIAN LAST NAME ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="col-form-label">Last Name</label>
                </div>
                <div className="col-12 col-md-9">
                  <input {...register("last_name", {
                    required: true,
                    pattern: regexPatterns.alphaNumeric
                  })}
                    className={errors.last_name && dirtyFields.last_name ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Last Name: (required)"} />
                </div>
              </div>

              {/* ================= WORK EMAIL ADDRESS ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Work Email</label>
                </div>
                <div className="col-12 col-md-9">
                  <input  {...register('work_email', {
                    required: true,
                    pattern: regexPatterns.email
                  })}
                    className={errors.work_email && dirtyFields.work_email ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Work Email Address (Required)"} />
                </div>
              </div>

              {!user && <>
              {/* ================= INITIAL PASSWORD ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label" htmlFor="user-password">Initial Password</label>
                </div>
                <div className="col-12 col-md-9">
                  <input id="user-password" type="password" autoComplete="new-password" {...register('password', {
                    required: 'An initial password is required.',
                    minLength: { value: MIN_PASSWORD_LENGTH, message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` },
                    maxLength: { value: 256, message: 'Use 256 characters or fewer.' },
                  })}
                    className={errors.password && dirtyFields.password ? 'form-control is-invalid' : 'form-control'}
                    placeholder={`Initial Password (Required, at least ${MIN_PASSWORD_LENGTH} characters)`} />
                  {errors.password && dirtyFields.password
                    ? <div className="invalid-feedback">{errors.password.message}</div>
                    : <div className="form-text">Give this to the user privately. They will choose their own when they first log in.</div>
                  }
                </div>
              </div>

              {/* ================= CONFIRM PASSWORD ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label" htmlFor="user-password-confirm">Confirm Password</label>
                </div>
                <div className="col-12 col-md-9">
                  <input id="user-password-confirm" type="password" autoComplete="new-password" {...register('confirm_password', {
                    required: 'Confirm the password.',
                    validate: (value) => value === watch('password') || 'Passwords do not match.',
                  })}
                    className={errors.confirm_password && dirtyFields.confirm_password ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Confirm Password (Required)"} />
                  {errors.confirm_password && dirtyFields.confirm_password &&
                    <div className="invalid-feedback">{errors.confirm_password.message}</div>
                  }
                </div>
              </div>

              {/* ================= STATUS ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Status:<span className={'text-danger'}></span></label>
                </div>
                <div className="col-12 col-md-9">
                  <select   {...register('status', {
                    required: true,
                    pattern: regexPatterns.alphaNumeric
                  })}
                    className={errors.status && dirtyFields.status ? 'form-select is-invalid' : 'form-select'}>
                    <option value={"Active"}>Active</option>
                    <option value={"Inactive"}>Inactive</option>
                  </select>
                </div>
              </div>

              </>}

              {/* ================= ROLE ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Role:<span className={'text-danger'}></span></label>
                </div>
                <div className="col-12 col-md-9">
                  <select aria-label="Role" {...register('role', {
                    required: true,
                    pattern: regexPatterns.alphaNumeric
                  })}
                    className={errors.status && dirtyFields.status ? 'form-select is-invalid' : 'form-select'}>
                    {roleChoices.map(role => <option key={role.value} value={role.value}>{role.title}</option>)}
                  </select>
                </div>
              </div>

              {/* ================= JOB TITLE ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="col-form-label">Job Title</label>
                </div>
                <div className="col-12 col-md-9">
                  <input {...register("job_title", {
                    required: false,
                    pattern: regexPatterns.alphaNumeric
                  })}
                    className={errors.job_title && dirtyFields.job_title ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Job Title"} />
                </div>
              </div>



            </div>


            {/* SECOND COLUMN  (or below first)*/}
            <div className="col-12 col-lg-6">





              {/* ================= WORK PHONE NUMBER ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Work Phone</label>
                </div>

                <div className="col-12 col-md-9">

                  {user?.work_phone && !international(user.work_phone) && <div className="form-text">Saved as {user.work_phone}</div>}
                  <PhoneInput name="work_phone" control={control} defaultCountry="US" className={errors.primary_phone && dirtyFields.primary_phone ? 'form-control is-invalid' : 'form-control'}  placeholder="Format (908) 888-8177"/>
                  {/* {errors.primary_phone  <span className="text-danger">This field is required</span>} */}

                </div>

              </div>

              {/* ================= EXTENSION ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Extension</label>
                </div>
                <div className="col-12 col-md-9">
                  <input {...register('extension', {
                    required: false,
                    pattern: regexPatterns.extensions
                  })}
                    className={errors.extension && dirtyFields.extension ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Format: 8801 (Optional)"} />
                </div>
              </div>

              {/* ================= CELL PHONE NUMBER ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Cell Phone</label>
                </div>
                <div className="col-12 col-md-9">

                  {user?.cell_phone && !international(user.cell_phone) && <div className="form-text">Saved as {user.cell_phone}</div>}
                  <PhoneInput name="cell_phone" control={control} defaultCountry="US" className={errors.primary_phone && dirtyFields.primary_phone ? 'form-control is-invalid' : 'form-control'}  placeholder="Format (908) 888-8177"/>
                  {/* {errors.primary_phone  <span className="text-danger">This field is required</span>} */}

                </div>
              </div>
              {/* ================= PERSONAL EMAIL ADDRESS ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Personal Email</label>
                </div>
                <div className="col-12 col-md-9">
                  <input  {...register('personal_email', {
                    required: false,
                    pattern: regexPatterns.email
                  })}
                    className={errors.personal_email && dirtyFields.personal_email ? 'form-control is-invalid' : 'form-control'}
                    placeholder={"Personal Email Address (Optional)"} />
                </div>
              </div>

              {/* ================= NOTES FIELD ====================== */}
              <div className="mb-3 row align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label">Notes</label>
                </div>
                <div className="col-12 col-md-9">
                  <RichTextField name="notes" control={control} label="Notes" placeholder="Notes..." />
                </div>
              </div>

              {/* ================= IS TECHNICIAN ====================== */}
              <div className="mb-3 row  align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-check-label me-5" htmlFor="is_technician">Technician?</label>
                </div>
                <div className="col-12 col-md-9">
                  <input id="is_technician" type="checkbox" {...register('is_technician', {
                    required: false,
                  })}
                    className={errors.is_technician && dirtyFields.is_technician ? 'form-check-input is-invalid' : 'form-check-input'}
                    />
                  <div className="form-text">Technicians can add and change records, and work can be assigned to them. Without this, a Customer Support or Office account can only view. Managers and System Administrators can always make changes.</div>

                </div>
              </div>





            </div>
          </div>

          <div className={"text-end"}>
            <div>
              {onCancel ?
                <Buttontabi type='button' buttonClass={'secondary'} title={"Cancel"} onClick={onCancel} />
                :
                <Buttontabi type='button' buttonClass={'secondary'} title={"Clear Form"} onClick={() => reset()} />}
              <Buttontabi type='submit' buttonClass={'logo'} title={!isPending ? "Save User" : "Submitting..."} disabled={isPending || (!user && !isValid)} />
            </div>
          </div>
        </form>

      </div>

    </>
  )
}

export default UserForm



