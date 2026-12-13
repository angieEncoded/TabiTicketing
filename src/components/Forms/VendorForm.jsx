import RecordForm from '../Vendors/RecordForm'
import { vendorFields } from '../Vendors/vendorFields'
import urls from '../../util/apiPaths.json'

// Adds a vendor, or edits the one given
const VendorForm = ({ vendor, onSaved, onCancel }) => (
  <RecordForm fields={vendorFields} record={vendor}
    url={vendor ? `${urls.vendorAPI}/${vendor.id}` : urls.vendorAPI} method={vendor ? 'PUT' : 'POST'}
    saved={vendor ? 'Vendor updated.' : 'Vendor added.'} onSaved={onSaved} onCancel={onCancel} />
);

export default VendorForm
