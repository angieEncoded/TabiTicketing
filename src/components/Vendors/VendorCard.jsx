import { Line, PersonDetails } from './ContactLines'
import { webAddress } from './vendorFields'


// One vendor, with everything someone might want to copy. `showAccounts` opens the
// account numbers, for when the search found something in them.
const VendorCard = ({ vendor, onOpen, showAccounts }) => {

  const links = vendor.customer_vendors
    .filter(link => link.customer)
    .sort((a, b) => a.customer.customer_name.localeCompare(b.customer.customer_name));

  return (
    <div className="card h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h5 className="card-title mb-1">{vendor.name}</h5>
          <button type="button" className="tabi-main-color btn btn-sm btn-outline-secondary" aria-label={`Open ${vendor.name}`} onClick={() => onOpen(vendor)}>Open</button>
        </div>
        {vendor.services && <div className="text-muted mb-2">{vendor.services}</div>}
        <Line label="Phone" value={vendor.support_phone} />
        <Line label="Email" value={vendor.support_email} />
        <Line label="Website" value={vendor.website}>
          <a href={webAddress(vendor.website ?? '')} target="_blank" rel="noreferrer">{vendor.website}</a>
        </Line>
        {vendor.vendor_contacts.map(person =>
          <div className="border-top mt-2 pt-2" key={person.id}><PersonDetails person={person} /></div>)}
        {links.length > 0 &&
          // keyed so a search can open it, and it closes again when the search is cleared
          <details className="border-top mt-2 pt-2" key={String(showAccounts)} open={showAccounts}>
            <summary>Customer account numbers ({links.length})</summary>
            {links.map(link =>
              <div className="ms-3 mt-1" key={link.id}>
                <strong>{link.customer.customer_name}</strong>
                {link.account_number ?
                  <Line label="Account" value={link.account_number} />
                  :
                  <div className="text-muted">No account number recorded</div>
                }
                {link.notes && <div className="text-muted">{link.notes}</div>}
              </div>)}
          </details>
        }
      </div>
    </div>
  );
};

export default VendorCard;
