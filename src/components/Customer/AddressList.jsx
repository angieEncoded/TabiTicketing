import { useSelector } from 'react-redux'
import FieldValue from '../Display/FieldValue';
import CopyButton from '../Display/CopyButton';


// The whole address on one line, for pasting into a map or an email
const oneLine = a => [a.street1, a.street2, a.city, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');

// The Addresses tab: a compact list. Editing stays on the Home tab.
const AddressList = () => {

    const addresses = useSelector(state => state.scust.customer?.addresses);

    if (!addresses || addresses.length < 1) {
        return <p className="text-center">No Addresses recorded for this customer. You can add one from the Home tab.</p>;
    }

    return (
        <div className="table-responsive">
            <table className="table table-striped align-middle">
                <thead>
                    <tr>
                        <th>Type</th>
                        <th>Address</th>
                        <th>County</th>
                        <th>Country</th>
                    </tr>
                </thead>
                <tbody>
                    {addresses.map(address => (
                        <tr key={address.id}>
                            <td><FieldValue value={address.type} /></td>
                            <td>
                                {oneLine(address)}
                                <CopyButton value={oneLine(address)} label="address" />
                            </td>
                            <td><FieldValue value={address.county} /></td>
                            <td><FieldValue value={address.country} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default AddressList
