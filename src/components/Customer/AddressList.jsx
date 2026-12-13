import { useSelector } from 'react-redux'
import Card from 'react-bootstrap/Card';
import ListGroup from 'react-bootstrap/ListGroup';
import FieldValue from '../Display/FieldValue';
import CopyButton from '../Display/CopyButton';
import DeleteLink from '../Display/DeleteLink';
import urls from '../../util/apiPaths.json';


const townLine = a => [a.city, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');

// The whole address on one line, for pasting into a map or an email
const oneLine = a => [a.street1, a.street2, townLine(a)].filter(Boolean).join(', ');

// The Addresses tab: one card for each address. Editing stays on the Home tab.
const AddressList = () => {

    const customer = useSelector(state => state.scust.customer);
    const addresses = customer?.addresses;

    if (!addresses || addresses.length < 1) {
        return <p className="text-center">No Addresses recorded for this customer. You can add one from the Home tab.</p>;
    }

    return (
        <>
            <h5 className="text-center baskerville-font mb-3">Addresses</h5>

            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                {addresses.map(address => (
                    <div className="col" key={address.id}>
                        <Card className="h-100">
                            <Card.Body className="d-flex flex-column">
                                <Card.Title className={address.type?.toUpperCase() === 'BILLING' ? 'text-success' : 'text-tabi-logo'}>
                                    <FieldValue value={address.type} />
                                </Card.Title>

                                <hr></hr>
                                <address className="mb-2">
                                    <div>{address.street1}<CopyButton value={oneLine(address)} label="address" /></div>
                                    {address.street2 && <div>{address.street2}</div>}
                                    <div>{townLine(address)}</div>
                                </address>

                                <ListGroup variant="flush">
                                    <ListGroup.Item>County: <FieldValue value={address.county} /></ListGroup.Item>
                                    <ListGroup.Item>Country: <FieldValue value={address.country} /></ListGroup.Item>
                                </ListGroup>

                                <div className="text-end mt-auto pt-2">
                                    <DeleteLink url={`${urls.addressAPI}/${address.id}`} what="the address at" detail={address.street1} customerId={customer.id} />
                                </div>
                            </Card.Body>
                        </Card>
                    </div>
                ))}
            </div>
        </>
    )
}

export default AddressList
