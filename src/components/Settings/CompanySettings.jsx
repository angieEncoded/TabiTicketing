import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useHistory } from '../History/useHistory'
import useUploadLimit, { resetUploadLimit, uploadHttpErrorMessage } from '../../hooks/useUploadLimit'
import Loading from '../LoadingScreens/Loading.jsx'
import { loadBranding } from '../../util/branding'
import urls from '../../util/apiPaths.json'

// One picture that saves as soon as it is chosen
const ImageSetting = ({ id, label, help, accept, url, alt, maxHeight, busy, onChoose, onRemove }) => {
  const choose = async event => {
    const chooser = event.target;
    if (!chooser.files[0]) return;
    await onChoose(chooser.files[0]);
    chooser.value = '';
  };

  return (
    <div className="mb-4">
      <label htmlFor={id} className="form-label">{label}</label>
      {url &&
        <div className="mb-2">
          {/* shown on white, as a logo prints */}
          <img src={url} alt={alt} className="bg-white border rounded p-2" style={{ maxHeight, maxWidth: '100%' }} />
        </div>
      }
      <input id={id} type="file" accept={accept} className="form-control" disabled={busy} onChange={choose} />
      <div className="form-text">{help}</div>
      {url &&
        <button type="button" className="btn btn-link btn-sm text-danger p-0 mt-2" disabled={busy} aria-label={`Remove ${alt.toLowerCase()}`} onClick={onRemove}>Remove</button>
      }
    </div>
  );
};

// The company name and logo, and the largest file anyone may upload
const CompanySettings = () => {

  const { result, reload } = useHistory(urls.settingsAPI);
  const { maxMb } = useUploadLimit();
  const [companyName, setCompanyName] = useState('');
  const [limit, setLimit] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!result) return;
    setCompanyName(result.companyName);
    setLimit(result.uploadMaxMb === result.defaultUploadMaxMb ? '' : String(result.uploadMaxMb));
  }, [result]);

  if (!result) return <Loading />;

  const send = async (url, options, saved) => {
    setBusy(true);
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        toast.error(uploadHttpErrorMessage(response, maxMb));
        return;
      }
      const reply = await response.json();
      if (String(reply.status) !== '200') {
        toast.error(reply.message);
        return;
      }
      resetUploadLimit();
      loadBranding();
      await reload();
      toast.success(saved);
    } catch (error) {
      toast.error(`${error.message} - is the server down?`);
    } finally {
      setBusy(false);
    }
  };

  const save = event => {
    event.preventDefault();
    send(urls.settingsAPI, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ companyName, uploadMaxMb: limit === '' ? null : Number(limit) }) }, 'Settings saved.');
  };

  const sendImage = kind => file => {
    const body = new FormData();
    body.append(kind, file);
    return send(`${urls.settingsAPI}/${kind}`, { method: 'POST', body }, kind === 'logo' ? 'Logo saved.' : 'Tab icon saved.');
  };

  const removeImage = kind => () => send(`${urls.settingsAPI}/${kind}`, { method: 'DELETE' }, kind === 'logo' ? 'Logo removed.' : 'Tab icon removed.');

  return (
    <div className="card mb-4">
      <div className="card-body">
        <div className="row g-4">
          <form className="col-12 col-lg-6" onSubmit={save}>
            <div className="mb-3">
              <label htmlFor="company-name" className="form-label">Company name</label>
              <input id="company-name" className="form-control" maxLength={100} value={companyName} onChange={e => setCompanyName(e.target.value)} />
              <div className="form-text">Takes the place of "TabiTicketing" across the site, and heads the billable hours report.</div>
            </div>
            <div className="mb-3">
              <label htmlFor="upload-limit" className="form-label">Largest upload, in megabytes</label>
              <input id="upload-limit" type="number" min="1" max="500" step="1" className="form-control" value={limit}
                placeholder={String(result.defaultUploadMaxMb)} onChange={e => setLimit(e.target.value)} />
              <div className="form-text">Leave blank for the server's own setting ({result.defaultUploadMaxMb} MB). A reverse proxy in front of the app has its own limit, which this can't raise.</div>
            </div>
            <button type="submit" className="btn btn-tabi-logo" disabled={busy}>Save</button>
          </form>

          <div className="col-12 col-lg-6">
            <ImageSetting id="company-logo" label="Logo" alt="Company logo" maxHeight="6rem" url={result.logoUrl}
              accept="image/png,image/jpeg,image/gif" busy={busy} onChoose={sendImage('logo')} onRemove={removeImage('logo')}
              help="A PNG, JPEG or GIF. It replaces TabiTicketing's logo, and saves as soon as you choose it." />
            <ImageSetting id="company-icon" label="Browser tab icon (optional)" alt="Tab icon" maxHeight="3rem" url={result.iconUrl}
              accept=".ico,image/x-icon,image/png,image/jpeg,image/gif" busy={busy} onChoose={sendImage('icon')} onRemove={removeImage('icon')}
              help="Without one, the logo is used. A square picture reads best this small." />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySettings;
