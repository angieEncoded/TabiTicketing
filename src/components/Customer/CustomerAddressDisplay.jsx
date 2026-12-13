import { useState } from 'react'
import { useSelector } from 'react-redux'
import EditableField from '../Display/EditableField.jsx';
import urls from '../../util/apiPaths.json';
import regexPatterns from '../../util/regexPatterns';
import usStates from '../../util/usStates.json';
import countries from '../../util/countries.json';


const required = { required: true, pattern: regexPatterns.alphaNumeric };
const optional = { required: false, pattern: regexPatterns.alphaNumeric };

// The editable fields, one list for each column on screen
const columns = [
  [
    { name: 'street1', label: 'Street 1', rules: required },
    { name: 'street2', label: 'Street 2', rules: optional },
    { name: 'city', label: 'City', rules: required },
  ],
  [
    { name: 'county', label: 'County', rules: optional },
    { name: 'state', label: 'State', rules: required, options: usStates },
    { name: 'zip', label: 'Zip', rules: { required: true, pattern: regexPatterns.zip } },
    { name: 'country', label: 'Country', rules: optional, options: countries },
  ],
];


const CustomerAddressDisplay = () => {

  // Which field is open for editing, as `${address.id}_${field name}`
  const [editingField, setEditingField] = useState(null);

  const selectedCustomer = useSelector(state => state.scust.customer)
  const addresses = selectedCustomer?.addresses;

  return (
    <>
      <hr></hr>
      <h5 className="text-center baskerville-font mb-3">Addresses</h5>

      {addresses?.length < 1 && <p className="text-center">No Addresses recorded for this customer.</p>}

      {addresses?.map(address => (
        <div key={address.id}>
          <p className={`ms-start baskerville-font mb-3 ${address.type?.toUpperCase() === 'BILLING' ? `text-success` : `text-tabi-logo`}`}>{address.type}</p>
          <div className="row">
            {columns.map((fields, columnIndex) => (
              <div className="col-12 col-xl-6" key={columnIndex}>
                {fields.map(field => {
                  const fieldKey = `${address.id}_${field.name}`;
                  return (
                    <EditableField
                      key={fieldKey}
                      {...field}
                      record={address}
                      url={urls.addressAPI}
                      noun="address"
                      customerId={selectedCustomer.id}
                      isEditing={editingField === fieldKey}
                      onEdit={() => setEditingField(fieldKey)}
                      onClose={() => setEditingField(null)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

export default CustomerAddressDisplay
