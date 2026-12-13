import CopyButton from '../Display/CopyButton'
import { arrange } from './serverInfo'
import { Address, Roles, Warnings } from './ServerParts'

// The quick look on the Home tab: what is there, and the addresses to reach it
const ServerTable = ({ servers }) => {

  // a retired server is only still here if something in use runs on it
  const inUse = servers.filter(server => server.status !== 'Retired'
    || servers.some(machine => machine.hostId === server.id && machine.status !== 'Retired'));

  const row = (server, onHost) => (
    <tr key={server.id}>
      <td className={onHost ? 'ps-4' : ''}>
        {onHost && <span className="text-muted me-1" title={`Runs on ${onHost.name}`}>↳</span>}
        <strong>{server.name}</strong>
        <div><Warnings server={server} /></div>
      </td>
      <td><Roles server={server} /></td>
      <td>{server.os}</td>
      <td className="text-nowrap">{server.internal_ip_address}<CopyButton value={server.internal_ip_address} label="IP address" /></td>
      <td><Address value={server.management_address} /></td>
    </tr>
  );

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle">
        <thead>
          <tr><th>Name</th><th>Roles</th><th>OS</th><th>IP address</th><th>Management</th></tr>
        </thead>
        <tbody>
          {arrange(inUse).flatMap(({ server, machines }) => [row(server), ...machines.map(machine => row(machine, server))])}
        </tbody>
      </table>
    </div>
  );
};

export default ServerTable;
