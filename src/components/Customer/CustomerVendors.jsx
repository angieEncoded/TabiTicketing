import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import Buttontabi from '../Button/Buttontabi'
import DeleteLink from '../Display/DeleteLink'
import RichTextDisplay from '../RichText/RichTextDisplay'
import RecordForm from '../Vendors/RecordForm'
import { Line, PersonDetails } from '../Vendors/ContactLines'
import { linkFields, webAddress } from '../Vendors/vendorFields'
import { useHistory } from '../History/useHistory'
import urls from '../../util/apiPaths.json'
import CanEdit from '../Display/CanEdit'


// The vendors this customer uses, with what someone on the phone with them needs.
// Shown on the customer's home tab and on its own tab; `active` says it is the one on screen.
const Vendors = ({ customerId, active }) => {

  const { result, reload } = useHistory(`${urls.vendorAPI}/customer/${customerId}`);
  const [editing, setEditing] = useState(''); // 'new' or a link's id
  const [vendors, setVendors] = useState([]); // to choose from when linking

  // the other copy, or Vendor Info, may have changed things since this was last on screen
  const wasActive = useRef(active);
  useEffect(() => {
    if (active && !wasActive.current) reload();
    wasActive.current = active;
  }, [active]);

  const links = result?.links ?? [];

  const startLinking = async () => {
    try {
      const fetched = await (await fetch(urls.vendorAPI)).json();
      if (fetched.status !== 200) {
        toast.error(fetched.message);
        return;
      }
      setVendors(fetched.vendors);
      setEditing('new');
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    }
  };

  const saved = async () => {
    await reload();
    setEditing('');
  };

  const linked = links.map(link => link.vendorId);

  return (
    <div className="mb-4">
      <h5 className="text-center baskerville-font mb-3">Vendors</h5>

      {result && links.length < 1 && <p className="text-center">No vendors linked to this customer.</p>}

      <div className="row row-cols-1 row-cols-lg-2 g-3 mb-3">
        {links.map(link => {
          const vendor = link.vendor;
          return (
            <div className={editing === link.id ? 'col-12 w-100' : 'col'} key={link.id}>
              {editing === link.id ?
                <RecordForm fields={linkFields} record={link} url={`${urls.vendorAPI}/links/${link.id}`} method="PUT"
                  saved="Customer link updated." onSaved={saved} onCancel={() => setEditing('')} />
                :
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-1">{vendor.name}</h5>
                    {vendor.services && <div className="text-muted mb-2">{vendor.services}</div>}
                    <Line label="Account" value={link.account_number} />
                    {link.notes && <div className="mb-1">{link.notes}</div>}
                    <Line label="Support phone" value={vendor.support_phone} />
                    <Line label="Support email" value={vendor.support_email} />
                    <Line label="Website" value={vendor.website}>
                      <a href={webAddress(vendor.website ?? '')} target="_blank" rel="noreferrer">{vendor.website}</a>
                    </Line>
                    {vendor.notes && <details className="mt-2"><summary>Vendor notes</summary><RichTextDisplay value={vendor.notes} /></details>}
                    {vendor.vendor_contacts.map(person =>
                      <div className="border-top mt-2 pt-2" key={person.id}><PersonDetails person={person} /></div>)}
                    <div className="d-flex justify-content-end gap-3 mt-2">
                      <CanEdit>
                        <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Edit ${vendor.name} details for this customer`} onClick={() => setEditing(link.id)}>Edit account</button>
                      </CanEdit>
                      <DeleteLink url={`${urls.vendorAPI}/links/${link.id}`} what={`the link to ${vendor.name}`} label="Unlink" onDeleted={reload} />
                    </div>
                  </div>
                </div>
              }
            </div>
          );
        })}
      </div>

      {editing === 'new' ?
        <RecordForm saved="Vendor linked." onSaved={saved} onCancel={() => setEditing('')}
          request={({ vendorId, ...rest }) => [`${urls.vendorAPI}/${vendorId}/customers`, { ...rest, customerId }]}
          fields={[
            {
              name: 'vendorId', label: 'Vendor', type: 'select', required: true, wide: true,
              options: vendors.filter(v => !linked.includes(v.id)).map(v => ({ value: v.id, label: v.services ? `${v.name} (${v.services})` : v.name })),
              hint: 'Not listed? Add them under Vendor Info first.',
            },
            ...linkFields,
          ]} />
        :
        <div className="text-center">
          <CanEdit>
            <Buttontabi type="button" buttonClass="logo btn-sm" title="Link a vendor" onClick={startLinking} />
          </CanEdit>
        </div>
      }
    </div>
  );
};

// keyed on the customer, so nothing carries over from the last one looked at
const CustomerVendors = ({ active }) => {
  const customerId = useSelector(state => state.scust.customer?.id);
  return customerId ? <Vendors key={customerId} customerId={customerId} active={active} /> : null;
};

export default CustomerVendors;
