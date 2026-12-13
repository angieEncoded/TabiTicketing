import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { useHistory } from '../History/useHistory'
import { getSelectedCustomerData } from '../../util/helperFunctions'
import ServerForm from './ServerForm'
import urls from '../../util/apiPaths.json'

// The form behind the "Add Server" button at the top of a customer
const AddServer = ({ closeComponent }) => {

  const customerId = useSelector(state => state.scust.customer?.id);
  const dispatch = useDispatch();
  // so a virtual machine can name its host
  const { result } = useHistory(`${urls.serverAPI}/customer/${customerId}`);

  const saved = async () => {
    // fetching the customer again is what tells the lists on the page to refresh
    const fetched = await getSelectedCustomerData(customerId, dispatch);
    if (fetched.status !== 200) toast.error(`${fetched.status} - ${fetched.message}`);
    closeComponent();
  };

  if (!result) return null;
  return <ServerForm customerId={customerId} servers={result.servers} onSaved={saved} onCancel={closeComponent} />;
};

export default AddServer;
