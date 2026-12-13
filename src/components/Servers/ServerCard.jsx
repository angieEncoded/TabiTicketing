import DeleteLink from '../Display/DeleteLink'
import RichTextDisplay from '../RichText/RichTextDisplay'
import { Line } from '../Vendors/ContactLines'
import { serverTypes, showDay, supportEnds } from './serverInfo'
import { Address, Roles, Warnings } from './ServerParts'
import urls from '../../util/apiPaths.json'
import CanEdit from '../Display/CanEdit'

// A titled column that only appears when something in it is filled in
const Group = ({ title, values, children }) => values.some(Boolean) ?
  <div className="col-12 col-md-6 col-xl-3">
    <div className="fw-semibold border-bottom mb-1">{title}</div>
    {children}
  </div> : null;

// Everything about one server
const ServerCard = ({ server: s, onEdit, onDeleted }) => {

  const physical = s.server_type === 'PHYSICAL';
  const ends = supportEnds(s);

  return (
    <div className={`card mb-2${s.status === 'Retired' ? ' opacity-75' : ''}`}>
      <div className="card-body">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
          <h5 className="card-title mb-0">{s.name}</h5>
          <span className="text-muted">{serverTypes.find(type => type.value === s.server_type)?.label}{s.status === 'Retired' && ' · Retired'}</span>
          <span><Warnings server={s} /></span>
        </div>
        <div className="mb-2"><Roles server={s} /></div>

        <div className="row g-3">
          <Group title="System" values={[s.os, ends, s.domain, s.credentials_location]}>
            <Line label="OS" value={s.os} />
            {ends && <div><span className="text-muted">Support ends:</span> {showDay(ends)}</div>}
            <Line label="Domain" value={s.domain} />
            <Line label="Login kept in" value={s.credentials_location} />
          </Group>
          <Group title="Network" values={[s.internal_ip_address, s.management_address, s.subnet_mask, s.gateway, s.primary_dns, s.secondary_dns, s.external_ip_address]}>
            <Line label="IP" value={s.internal_ip_address} />
            {s.management_address && <div><span className="text-muted">Manage:</span> <Address value={s.management_address} /></div>}
            <Line label="Subnet" value={s.subnet_mask} />
            <Line label="Gateway" value={s.gateway} />
            <Line label="DNS 1" value={s.primary_dns} />
            <Line label="DNS 2" value={s.secondary_dns} />
            <Line label="External IP" value={s.external_ip_address} />
          </Group>
          {physical &&
            <Group title="Hardware" values={[s.vendor, s.model, s.serial_number, s.service_tag, s.purchase_date, s.warranty_expires]}>
              {(s.vendor || s.model) && <div>{[s.vendor, s.model].filter(Boolean).join(' ')}</div>}
              <Line label="Serial" value={s.serial_number} />
              <Line label="Service tag" value={s.service_tag} />
              {s.purchase_date && <div><span className="text-muted">Purchased:</span> {showDay(s.purchase_date)}</div>}
              {s.warranty_expires && <div><span className="text-muted">Warranty:</span> {showDay(s.warranty_expires)}</div>}
            </Group>
          }
          <Group title="Backup" values={[s.backup_software, s.backup_destination, s.backup_schedule]}>
            {s.backup_software && <div><span className="text-muted">By:</span> {s.backup_software}</div>}
            {s.backup_destination && <div><span className="text-muted">To:</span> {s.backup_destination}</div>}
            {s.backup_schedule && <div><span className="text-muted">How often:</span> {s.backup_schedule}</div>}
          </Group>
        </div>

        {s.notes && <details className="mt-2"><summary>Notes</summary><RichTextDisplay value={s.notes} /></details>}

        <div className="d-flex justify-content-end gap-3 mt-2">
          <CanEdit>
            <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Edit ${s.name}`} onClick={onEdit}>Edit</button>
          </CanEdit>
          <DeleteLink url={`${urls.serverAPI}/${s.id}`} what={s.name} onDeleted={onDeleted} />
        </div>
      </div>
    </div>
  );
};

export default ServerCard;
