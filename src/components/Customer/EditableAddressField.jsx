import { useForm } from "react-hook-form"
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify';
import Buttontabi from '../Button/Buttontabi';
import { getSelectedCustomerData, getAllCustomers } from "../../util/helperFunctions";
import urls from "../../util/apiPaths.json";


// The edit form for one field of one address. It only exists while that field is being
// edited and has its own useForm, so no values carry over to another field or address.
const AddressFieldForm = ({ address, customerId, name, label, rules, options, onClose }) => {

  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: { [name]: address[name] ?? '' },
  })

  const onSubmit = async (formData) => {

    try {
      const results = await fetch(`${urls.addressAPI}/${address.id}`, {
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

      toast.success(`Successfully updated the address.`);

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

  return (
    <div className="row mb-3">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3 row  align-items-center">
          <div className="col-12 col-md-3">
            <label className="col-form-label">{label}</label>
          </div>
          <div className="col-12 col-md-9">
            {options ?
              <select {...register(name, rules)} className={`form-select${invalid}`} autoFocus={true}>
                {options.map(option => <option key={option.name} value={option.abbreviation}>{option.name}</option>)}
              </select>
              :
              <input {...register(name, rules)} className={`form-control${invalid}`} autoFocus={true}
                placeholder={`${label} (${rules.required ? 'Required' : 'Optional'})`} />
            }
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


// Shows one address field, and swaps to its edit form when the pencil is clicked
const EditableAddressField = ({ isEditing, onEdit, ...formProps }) => {

  if (isEditing) {
    return <AddressFieldForm {...formProps} />
  }

  const { address, name, label } = formProps;

  return (
    <div className="row mb-2">
      <div className="col-lg-4 d-none d-lg-block">{label}</div>
      <div className="col-lg-7">
        <div>{address[name]}</div>
      </div>
      <div className="col-lg-1">
        <i className="las la-edit icon-hover" onClick={onEdit}></i>
      </div>
    </div>
  )
}

export default EditableAddressField
