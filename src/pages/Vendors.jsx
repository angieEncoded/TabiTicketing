import { useState } from 'react'
import Buttontabi from '../components/Button/Buttontabi'
import VendorForm from '../components/Forms/VendorForm'
import { useHistory } from '../components/History/useHistory'
import Loading from '../components/LoadingScreens/Loading.jsx'
import LargeModal from '../components/Modal/LargeModal'
import { toPlainText } from '../components/RichText/richText'
import { allTags, tagsOf } from '../components/Vendors/tags'
import VendorCard from '../components/Vendors/VendorCard'
import VendorDetails from '../components/Vendors/VendorDetails'
import urls from '../util/apiPaths.json'
import CanEdit from '../components/Display/CanEdit'


// what the search box looks through: the vendor itself, and separately who uses them
const ownWords = vendor => [
  vendor.name, vendor.services, vendor.support_phone, vendor.support_email, vendor.website, toPlainText(vendor.notes),
  ...vendor.vendor_contacts.flatMap(p => [p.name, p.job_title, p.work_phone, p.cell_phone, p.email]),
].filter(Boolean).join(' ').toLowerCase();

const customerWords = vendor => vendor.customer_vendors
  .flatMap(link => [link.customer?.customer_name, link.account_number, link.notes])
  .filter(Boolean).join(' ').toLowerCase();


// Outside companies the team calls on to support customers
const Vendors = () => {

  const { result, reload } = useHistory(urls.vendorAPI);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState(null); // { id, name } of the vendor in the window
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState(''); // '' shows everything

  const added = async ({ vendor }) => {
    await reload();
    setAdding(false);
    // straight into it, to add people and customers
    setOpen(vendor);
  };

  const deleted = async () => {
    setOpen(null);
    await reload();
  };

  const vendors = result?.vendors ?? [];
  const tags = allTags(vendors);
  // the last vendor with the chosen tag may have just been edited or deleted
  const chosen = tags.includes(tag) ? tag : '';

  // every word has to be found somewhere
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = vendors.filter(vendor => {
    if (chosen && !tagsOf(vendor.services).some(t => t.toLowerCase() === chosen.toLowerCase())) return false;
    const everything = `${ownWords(vendor)} ${customerWords(vendor)}`;
    return words.every(word => everything.includes(word));
  });

  // the name in the title follows an edit
  const current = vendors.find(vendor => vendor.id === open?.id) ?? open;

  return (
    <div className="container">
      <h2 className="text-center noticaText my-3">Vendor Info</h2>

      <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
        <input type="search" className="form-control w-auto flex-grow-1" style={{ maxWidth: '26rem' }}
          aria-label="Search vendors" placeholder="Search vendors, people, customers..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <CanEdit>
          <Buttontabi type="button" buttonClass="logo" title="Add vendor" onClick={() => setAdding(true)} disabled={adding} />
        </CanEdit>
      </div>

      {tags.length > 0 &&
        <div className="d-flex flex-wrap gap-2 mb-3" role="group" aria-label="Filter by what they support">
          {['', ...tags].map(value =>
            <button type="button" key={value} aria-pressed={chosen === value}
              className={`btn btn-sm ${chosen === value ? 'btn-secondary' : 'tabi-main-color btn-outline-secondary'}`}
              onClick={() => setTag(value)}>{value || 'All'}</button>)}
        </div>
      }

      {adding && <VendorForm onSaved={added} onCancel={() => setAdding(false)} />}

      {!result && <Loading />}
      {result && vendors.length < 1 && <h3 className="text-center noticaText">No vendors yet. Add the copier company, the phone people, whoever you call for help.</h3>}
      {vendors.length > 0 && shown.length < 1 && <p className="text-center">No vendor matches that.</p>}

      <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3 mb-5">
        {shown.map(vendor =>
          <div className="col" key={vendor.id}>
            <VendorCard vendor={vendor} onOpen={setOpen}
              showAccounts={words.length > 0 && words.some(word => customerWords(vendor).includes(word))} />
          </div>)}
      </div>

      <LargeModal showFormModal={open !== null} hideFormModal={() => setOpen(null)} title={current?.name}>
        {open && <VendorDetails key={open.id} id={open.id} onChanged={reload} onDeleted={deleted} />}
      </LargeModal>
    </div>
  )
}

export default Vendors
