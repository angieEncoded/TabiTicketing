import { useState } from 'react'
import Buttontabi from '../components/Button/Buttontabi'
import VendorForm from '../components/Forms/VendorForm'
import HistoryTable from '../components/History/HistoryTable'
import { useHistory } from '../components/History/useHistory'
import LargeModal from '../components/Modal/LargeModal'
import VendorDetails from '../components/Vendors/VendorDetails'
import urls from '../util/apiPaths.json'


const columns = [
  { id: 'name', header: 'Vendor', accessorFn: row => row.name },
  { id: 'services', header: 'What they support', accessorFn: row => row.services ?? '' },
  { id: 'phone', header: 'Support phone', accessorFn: row => row.support_phone ?? '' },
  { id: 'people', header: 'People', accessorFn: row => row.vendor_contacts.map(person => person.name).join(', ') },
];

// Outside companies the team calls on to support customers
const Vendors = () => {

  const { result, reload } = useHistory(urls.vendorAPI);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState(null); // { id, name } of the vendor in the window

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

  // the name in the title follows an edit
  const current = result?.vendors.find(vendor => vendor.id === open?.id) ?? open;

  return (
    <div className="container">
      <div className="text-end my-3">
        <Buttontabi type="button" buttonClass="logo" title="Add vendor" onClick={() => setAdding(true)} disabled={adding} />
      </div>

      {adding && <VendorForm onSaved={added} onCancel={() => setAdding(false)} />}

      <HistoryTable title="Vendor Info" rows={result?.vendors ?? null} columns={columns} onRowClick={setOpen}
        empty="No vendors yet. Add the copier company, the phone people, whoever you call for help." />

      <LargeModal showFormModal={open !== null} hideFormModal={() => setOpen(null)} title={current?.name}>
        {open && <VendorDetails key={open.id} id={open.id} onChanged={reload} onDeleted={deleted} />}
      </LargeModal>
    </div>
  )
}

export default Vendors
