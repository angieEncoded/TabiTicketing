import { useForm } from "react-hook-form"
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import FieldValue from './FieldValue';
import CopyButton from './CopyButton';
import RichTextField from '../RichText/RichTextField';
import RichTextDisplay from '../RichText/RichTextDisplay';
import { getSelectedCustomerData, getAllCustomers } from "../../util/helperFunctions";

const optionValue = option => option.abbreviation ?? option.name;


// The edit form for one field of one record. It only exists while that field is being
// edited and has its own useForm, so no values carry over to another field or record.
const FieldForm = ({ record, url, noun, customerId, name, label, rules, options, type = 'text', onClose }) => {

  const dispatch = useDispatch();
  const current = record[name] ?? '';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: { [name]: current },
  })

  const onSubmit = async (formData) => {

    try {
      const results = await fetch(`${url}/${record.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": 'application/json'
        },
        body: JSON.stringify(formData)
      })

      // if server cannot respond
      if (!results.ok) {
        // !!! TODO - logging here
        toast.error(`${results.status}:${results.statusText}`);
        return;
      }

      const serverResponse = await results.json();

      if (serverResponse.status != "200") {
        toast.error(`Error: ${serverResponse.status} ${serverResponse.message}`)
        return;
      }

      toast.success(`Successfully updated the ${noun}.`);

      // refresh the background customer
      const custResults = await getSelectedCustomerData(customerId, dispatch);
      if (custResults.status !== 200) { toast.error(`${custResults.status} - ${custResults.message}`) }

      // refresh the background table
      const customerTableResults = await getAllCustomers(dispatch);
      if (customerTableResults.status !== 200) { toast.error(`${customerTableResults.status} - ${customerTableResults.message}`) }

      onClose();
    } catch (error) { // will capture if the server is down
      toast.error(`${error.message} - is the server down?`)
    }
  }

  const invalid = errors[name] ? ' is-invalid' : '';

  // a saved value that isn't in the list stays selectable, so saving can't silently change it
  const unlisted = options && current && !options.some(option => optionValue(option) === current);

  let input;
  if (options) {
    input = <select {...register(name, rules)} className={`form-select${invalid}`} aria-label={label} autoFocus={true}>
      {unlisted && <option value={current}>{current}</option>}
      {options.map(option => <option key={option.name} value={optionValue(option)}>{option.name}</option>)}
    </select>
  } else if (type === 'richtext') {
    input = <RichTextField name={name} control={control} label={label} placeholder={`${label}...`} defaultValue={current} />
  } else {
    input = <input type={type} {...register(name, rules)} className={`form-control${invalid}`} aria-label={label} autoFocus={true}
      placeholder={`${label} (${rules?.required ? 'Required' : 'Optional'})`} />
  }

  return (
    <div className="row mb-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3 row  align-items-center">
          <div className="col-12 col-md-3">
            <label className="col-form-label">{label}</label>
          </div>
          <div className="col-12 col-md-9">
            {input}
          </div>
        </div>

        <div className="float-end">
          <Buttontabi type='button' buttonClass={'secondary btn-sm'} title={"Cancel"} onClick={onClose} />
          <Buttontabi type='submit' buttonClass={'logo btn-sm'} title={!isSubmitting ? "Save Edit" : "Submitting..."} disabled={isSubmitting} />
        </div>
      </form>
    </div>
  )
}


// Shows one field, and swaps to its edit form when the pencil is clicked
const EditableField = ({ isEditing, onEdit, copyable, ...formProps }) => {

  if (isEditing) {
    return <FieldForm {...formProps} />
  }

  const { record, name, label, type } = formProps;

  return (
    <div className="row mb-2">
      <div className="col-lg-4 d-none d-lg-block">{label}</div>
      <div className="col-lg-7">
        {type === 'richtext' ?
          <RichTextDisplay value={record[name]} emptyText="Not entered" /> :
          <div>
            <FieldValue value={record[name]} />
            {copyable && <CopyButton value={record[name]} label={label} />}
          </div>
        }
      </div>
      <div className="col-lg-1">
        <i className="las la-edit icon-hover" title={`Edit ${label}`} onClick={onEdit}></i>
      </div>
    </div>
  )
}

export default EditableField
