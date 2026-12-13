import RecordForm from '../Vendors/RecordForm'
import { vendorFields } from '../Vendors/vendorFields'
import { allTags } from '../Vendors/tags'
import { useHistory } from '../History/useHistory'
import urls from '../../util/apiPaths.json'

// Adds a vendor, or edits the one given
const VendorForm = ({ vendor, onSaved, onCancel }) => {

  // to offer what other vendors already support
  const { result } = useHistory(urls.vendorAPI);
  const tags = allTags(result?.vendors ?? []);

  return (
    <RecordForm record={vendor}
      fields={vendorFields.map(field => field.name === 'services' ? { ...field, suggestions: tags } : field)}
      url={vendor ? `${urls.vendorAPI}/${vendor.id}` : urls.vendorAPI} method={vendor ? 'PUT' : 'POST'}
      saved={vendor ? 'Vendor updated.' : 'Vendor added.'} onSaved={onSaved} onCancel={onCancel} />
  );
};

export default VendorForm
