import { useForm } from "react-hook-form"
import { useEffect, useState } from "react";
import Buttontabi from "../Button/Buttontabi";
import { toast } from "react-toastify";
import { useSelector, useDispatch } from 'react-redux'
import { getSelectedCustomerData } from "../../util/helperFunctions.js";
import urls from "../../util/apiPaths.json";
import useUploadLimit, { uploadHttpErrorMessage } from "../../hooks/useUploadLimit.js";
import RichTextField from '../RichText/RichTextField';
import LocationPicker from '../Pictures/LocationPicker';

const titleFrom = fileName => fileName.replace(/\.[^.]+$/, '').slice(0, 255);
const pictures = count => count === 1 ? '1 picture' : `${count} pictures`;

// A small look at a chosen file, so titles can be matched to pictures
const Preview = ({ file }) => {
    const [url, setUrl] = useState('');

    useEffect(() => {
        const made = URL.createObjectURL(file);
        setUrl(made);
        return () => URL.revokeObjectURL(made);
    }, [file]);

    return <img src={url || undefined} alt="" className="rounded border flex-shrink-0" style={{ width: '4rem', height: '4rem', objectFit: 'cover' }} />;
};

// Any number of pictures from one place. Each is sent on its own, so one that fails
// doesn't take the others with it, and each only has to fit under the upload limit.
const PictureForm = ({ recordType, closeComponent }) => {

    const { maxMb } = useUploadLimit();
    const selectedCustomer = useSelector(state => state.scust.customer);
    const dispatch = useDispatch();
    const [chosen, setChosen] = useState([]); // { key, file, title, problem }
    const [location, setLocation] = useState('');
    const [sending, setSending] = useState(null); // { number, of }
    const { handleSubmit, control, reset } = useForm();

    const tooBig = item => item.file.size > maxMb * 1024 * 1024;
    const ready = chosen.length > 0 && chosen.every(item => item.title.trim() && !tooBig(item));

    const change = (key, changes) => setChosen(items => items.map(item => item.key === key ? { ...item, ...changes } : item));
    const drop = key => setChosen(items => items.filter(item => item.key !== key));

    // choosing again adds to what is already there
    const choose = event => {
        const files = [...event.target.files];
        setChosen(items => [...items, ...files.map(file => ({ key: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, file, title: titleFrom(file.name) }))]);
        event.target.value = '';
    };

    // the reason it was refused, or null if it was saved
    const send = async (item, notes) => {
        const formData = new FormData();
        formData.append('title', item.title.trim());
        formData.append('location', location);
        formData.append('notes', notes ?? '');
        formData.append('customer_name', selectedCustomer.customer_name);
        formData.append('picture_file', item.file);

        try {
            const response = await fetch(`${urls.pictureAPI}/${recordType}/${selectedCustomer.id}`, { method: 'POST', body: formData });
            if (!response.ok) return uploadHttpErrorMessage(response, maxMb);
            const reply = await response.json();
            return String(reply.status) === '200' ? null : reply.message;
        } catch (error) {
            return `${error.message} - is the server down?`;
        }
    };

    const onSubmit = async ({ notes }) => {
        if (!ready || sending) return;
        let failed = 0;
        for (const [index, item] of chosen.entries()) {
            setSending({ number: index + 1, of: chosen.length });
            const problem = await send(item, notes);
            if (problem) {
                failed++;
                change(item.key, { problem });
            } else {
                drop(item.key);
            }
        }
        setSending(null);

        const saved = chosen.length - failed;
        if (saved) {
            toast.success(`Added ${pictures(saved)} for ${selectedCustomer.customer_name}`);
            if (recordType === 'customer') {
                const custResults = await getSelectedCustomerData(selectedCustomer.id, dispatch);
                if (custResults.status !== 200) { toast.error(`${custResults.status} - ${custResults.message}`) }
            }
        }
        // anything that failed stays on the form to try again
        if (failed) toast.error(`${pictures(failed)} not saved.`);
        else closeComponent();
    };

    const clear = () => {
        reset();
        setChosen([]);
        setLocation('');
    };

    return (
        <div className="form-background mb-5 mx-auto">
            <form onSubmit={handleSubmit(onSubmit)}>

                <div className="mb-3 row align-items-center">
                    <label className="col-12 col-md-3 form-label" htmlFor="picture-files">Pictures:</label>
                    <div className="col-12 col-md-9">
                        <input id="picture-files" type="file" multiple accept="image/jpeg,image/png,image/gif" className="form-control" disabled={Boolean(sending)} onChange={choose} />
                        <div className="form-text">JPEG, PNG or GIF, up to {maxMb} MB each. Choose as many as you like.</div>
                    </div>
                </div>

                {chosen.length > 0 &&
                    <ul className="list-group mb-3">
                        {chosen.map(item =>
                            <li className="list-group-item d-flex align-items-center gap-3" key={item.key}>
                                <Preview file={item.file} />
                                <div className="flex-grow-1">
                                    <input className={item.title.trim() ? 'form-control' : 'form-control is-invalid'} maxLength={255} aria-label={`Title for ${item.file.name}`} placeholder="Title (required)"
                                        value={item.title} disabled={Boolean(sending)} onChange={event => change(item.key, { title: event.target.value })} />
                                    {(tooBig(item) || item.problem) &&
                                        <div className="small text-danger mt-1">{tooBig(item) ? `That file is larger than the ${maxMb} MB upload limit.` : item.problem}</div>}
                                </div>
                                <button type="button" className="btn-close" aria-label={`Leave out ${item.file.name}`} disabled={Boolean(sending)} onClick={() => drop(item.key)} />
                            </li>)}
                    </ul>
                }

                <div className="mb-3 row align-items-center">
                    <label className="col-12 col-md-3 form-label" htmlFor="picture-location">Location:</label>
                    <div className="col-12 col-md-9">
                        <LocationPicker id="picture-location" value={location} onChange={setLocation} disabled={Boolean(sending)} />
                    </div>
                </div>

                <div className="mb-3 row align-items-center">
                    <div className="col-12 col-md-3">
                        <label className="form-label">Notes</label>
                    </div>
                    <div className="col-12 col-md-9">
                        <RichTextField name="notes" control={control} label="Notes" placeholder="Notes..." />
                    </div>
                </div>

                {chosen.length > 1 && <p className="small text-muted">The location and notes go on every picture above.</p>}

                <div className="text-end">
                    <Buttontabi type='button' buttonClass={'warning float-start'} title={"Cancel and close"} disabled={Boolean(sending)} onClick={closeComponent} />
                    <Buttontabi type='button' buttonClass={'secondary'} title={"Clear Form"} disabled={Boolean(sending)} onClick={clear} />
                    <Buttontabi type='submit' buttonClass={'logo'} disabled={!ready || Boolean(sending)}
                        title={sending ? `Saving ${sending.number} of ${sending.of}...` : chosen.length > 1 ? `Save ${chosen.length} Pictures` : 'Save Picture'} />
                </div>
            </form>
        </div>
    )
}

export default PictureForm
