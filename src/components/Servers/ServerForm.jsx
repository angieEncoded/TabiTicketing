import RecordForm from '../Vendors/RecordForm'
import { serverFields } from './serverInfo'
import urls from '../../util/apiPaths.json'

// Adds a server to a customer, or edits the one given
const ServerForm = ({ customerId, server, servers, onSaved, onCancel }) => (
  <RecordForm fields={serverFields(server, servers)} record={server ?? { server_type: 'PHYSICAL', status: 'Active' }}
    url={server ? `${urls.serverAPI}/${server.id}` : `${urls.serverAPI}/customer/${customerId}`} method={server ? 'PUT' : 'POST'}
    saved={server ? 'Server updated.' : 'Server added.'} onSaved={onSaved} onCancel={onCancel} />
);

export default ServerForm;
