import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { useDispatch } from 'react-redux'
import Buttontabi from '../Button/Buttontabi'
import RichTextField from '../RichText/RichTextField'
import LocationPicker from './LocationPicker'
import { getSelectedCustomerData } from '../../util/helperFunctions'
import urls from '../../util/apiPaths.json'

// Changes the title, location and notes of one saved picture
const EditPicture = ({ picture, src, customerId, onClose }) => {

  const dispatch = useDispatch();
  const [title, setTitle] = useState(picture.title ?? '');
  const [location, setLocation] = useState((picture.location ?? '').trim());
  const [busy, setBusy] = useState(false);
  const { handleSubmit, control } = useForm();

  const onSubmit = async ({ notes }) => {
    setBusy(true);
    try {
      const response = await fetch(`${urls.pictureAPI}/${picture.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), location, notes: notes ?? '' }),
      });
      const reply = await response.json();
      if (reply.status !== 200) {
        toast.error(reply.message);
        return;
      }
      toast.success('Picture saved.');
      const custResults = await getSelectedCustomerData(customerId, dispatch);
      if (custResults.status !== 200) { toast.error(`${custResults.status} - ${custResults.message}`) }
      onClose();
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form-background mb-3" onSubmit={handleSubmit(onSubmit)}>
      <div className="text-center mb-3">
        <img src={src} alt={picture.title} className="img-fluid rounded border" style={{ maxHeight: '14rem' }} />
      </div>

      <div className="mb-3 row align-items-center">
        <label className="col-12 col-md-3 form-label" htmlFor="edit-picture-title">Title:</label>
        <div className="col-12 col-md-9">
          <input id="edit-picture-title" className={title.trim() ? 'form-control' : 'form-control is-invalid'} maxLength={255} value={title} onChange={e => setTitle(e.target.value)} />
        </div>
      </div>

      <div className="mb-3 row align-items-center">
        <label className="col-12 col-md-3 form-label" htmlFor="picture-location">Location:</label>
        <div className="col-12 col-md-9">
          <LocationPicker id="picture-location" value={location} onChange={setLocation} disabled={busy} />
        </div>
      </div>

      <div className="mb-3 row align-items-center">
        <div className="col-12 col-md-3">
          <label className="form-label">Notes</label>
        </div>
        <div className="col-12 col-md-9">
          <RichTextField name="notes" control={control} defaultValue={picture.notes} label="Notes" placeholder="Notes..." />
        </div>
      </div>

      <div className="text-end">
        <Buttontabi type="button" buttonClass={'warning float-start'} title="Cancel" disabled={busy} onClick={onClose} />
        <Buttontabi type="submit" buttonClass="logo" title={busy ? 'Saving...' : 'Save changes'} disabled={busy || !title.trim()} />
      </div>
    </form>
  );
};

export default EditPicture;
