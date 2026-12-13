import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import DeleteLink from '../Display/DeleteLink'
import Loading from '../LoadingScreens/Loading.jsx'
import RichTextDisplay from '../RichText/RichTextDisplay'
import VendorForm from '../Forms/VendorForm'
import RecordForm from './RecordForm'
import { Line, PersonDetails } from './ContactLines'
import { linkFields, personFields, webAddress } from './vendorFields'
import { useHistory } from '../History/useHistory'
import { getAllCustomers } from '../../util/helperFunctions'
import urls from '../../util/apiPaths.json'
import CanEdit from '../Display/CanEdit'


// Everything about one vendor: how to reach them, their people, and who uses them
const VendorDetails = ({ id, onChanged, onDeleted }) => {

  const { result, reload } = useHistory(`${urls.vendorAPI}/${id}`);
  // one thing is edited at a time: 'vendor', 'person-new', 'person-4', 'link-new', 'link-7'
  const [editing, setEditing] = useState('');
  const customers = useSelector(state => state.cust.customers);
  const dispatch = useDispatch();

  useEffect(() => {
    getAllCustomers(dispatch).then(results => {
      if (results.status !== 200) { toast.error(`${results.status} - ${results.message}`) }
    });
  }, [dispatch]);

  if (!result) return <Loading />;
  const vendor = result.vendor;
  const links = vendor.customer_vendors.filter(link => link.customer);
  const linked = links.map(link => link.customerId);

  const changed = async () => {
    await reload();
    await onChanged();
  };
  const saved = async () => {
    await changed();
    setEditing('');
  };
  const cancel = () => setEditing('');

  return (
    <>
      {editing === 'vendor' ?
        <VendorForm vendor={vendor} onSaved={saved} onCancel={cancel} />
        :
        <div className="mb-4">
          {vendor.services && <div><span className="text-muted">What they support:</span> {vendor.services}</div>}
          <Line label="Support phone" value={vendor.support_phone} />
          <Line label="Support email" value={vendor.support_email} />
          <Line label="Website" value={vendor.website}>
            <a href={webAddress(vendor.website ?? '')} target="_blank" rel="noreferrer">{vendor.website}</a>
          </Line>
          {vendor.notes && <div className="mt-2"><RichTextDisplay value={vendor.notes} /></div>}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <CanEdit>
              <Buttontabi type="button" buttonClass="logo btn-sm" title="Edit vendor" onClick={() => setEditing('vendor')} />
            </CanEdit>
            <DeleteLink url={`${urls.vendorAPI}/${vendor.id}`} what={vendor.name} label="Delete vendor" onDeleted={onDeleted} />
          </div>
        </div>
      }

      <hr />
      <h5 className="baskerville-font">People</h5>
      {vendor.vendor_contacts.length < 1 && editing !== 'person-new' && <p className="text-muted">No one listed yet.</p>}
      <div className="row row-cols-1 row-cols-md-2 g-3 mb-3">
        {vendor.vendor_contacts.map(person =>
          <div className={editing === `person-${person.id}` ? 'col-12 w-100' : 'col'} key={person.id}>
            {editing === `person-${person.id}` ?
              <RecordForm fields={personFields} record={person} url={`${urls.vendorAPI}/contacts/${person.id}`} method="PUT"
                saved="Contact updated." onSaved={saved} onCancel={cancel} />
              :
              <div className="card h-100">
                <div className="card-body">
                  <PersonDetails person={person} />
                  <div className="d-flex justify-content-end gap-3 mt-2">
                    <CanEdit>
                      <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Edit ${person.name}`} onClick={() => setEditing(`person-${person.id}`)}>Edit</button>
                    </CanEdit>
                    <DeleteLink url={`${urls.vendorAPI}/contacts/${person.id}`} what={person.name} onDeleted={changed} />
                  </div>
                </div>
              </div>
            }
          </div>)}
      </div>
      {editing === 'person-new' ?
        <RecordForm fields={personFields} url={`${urls.vendorAPI}/${vendor.id}/contacts`} saved="Contact added." onSaved={saved} onCancel={cancel} />
        :
        <CanEdit>
          <Buttontabi type="button" buttonClass="logo btn-sm" title="Add person" onClick={() => setEditing('person-new')} />
        </CanEdit>
      }

      <hr />
      <h5 className="baskerville-font">Customers who use them</h5>
      {links.length < 1 && editing !== 'link-new' && <p className="text-muted">No customers linked yet.</p>}
      {links.map(link =>
        editing === `link-${link.id}` ?
          <RecordForm key={link.id} fields={linkFields} record={link} url={`${urls.vendorAPI}/links/${link.id}`} method="PUT"
            saved="Customer link updated." onSaved={saved} onCancel={cancel} />
          :
          <div className="d-flex flex-wrap justify-content-between gap-2 border-bottom py-2" key={link.id}>
            <div>
              <strong>{link.customer.customer_name}</strong>
              <Line label="Account" value={link.account_number} />
              {link.notes && <div className="text-muted">{link.notes}</div>}
            </div>
            <div className="d-flex align-items-start gap-3">
              <CanEdit>
                <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Edit ${link.customer.customer_name}`} onClick={() => setEditing(`link-${link.id}`)}>Edit</button>
              </CanEdit>
              <DeleteLink url={`${urls.vendorAPI}/links/${link.id}`} what={`the link to ${link.customer.customer_name}`} label="Unlink" onDeleted={changed} />
            </div>
          </div>)}
      <div className="mt-3">
        {editing === 'link-new' ?
          <RecordForm url={`${urls.vendorAPI}/${vendor.id}/customers`} saved="Customer linked." onSaved={saved} onCancel={cancel}
            fields={[
              { name: 'customerId', label: 'Customer', type: 'select', required: true, wide: true,
                options: customers.filter(c => !linked.includes(c.id)).map(c => ({ value: c.id, label: c.customer_name })) },
              ...linkFields,
            ]} />
          :
          <CanEdit>
            <Buttontabi type="button" buttonClass="logo btn-sm" title="Link a customer" onClick={() => setEditing('link-new')} />
          </CanEdit>
        }
      </div>
    </>
  );
};

export default VendorDetails;
