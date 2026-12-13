import { tagsOf } from '../Vendors/tags'
import { webAddress } from '../Vendors/vendorFields'
import CopyButton from '../Display/CopyButton'
import { warningsFor } from './serverInfo'

export const Warnings = ({ server }) => warningsFor(server).map(warning =>
  <span key={warning.text} className={`badge me-1 text-bg-${warning.level}`}>{warning.text}</span>);

export const Roles = ({ server }) => tagsOf(server.roles).map(role =>
  <span key={role} className="badge me-1 text-bg-secondary fw-normal">{role}</span>);

// opens in its own window; copy is there for a terminal or remote tool
export const Address = ({ value }) => value ?
  <>
    <a href={webAddress(value)} target="_blank" rel="noreferrer" className="text-break">{value}</a>
    <CopyButton value={value} label="Management address" />
  </> : null;
