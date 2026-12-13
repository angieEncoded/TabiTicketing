import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import Buttontabi from '../Button/Buttontabi'
import { useHistory } from '../History/useHistory'
import { arrange } from '../Servers/serverInfo'
import ServerCard from '../Servers/ServerCard'
import ServerForm from '../Servers/ServerForm'
import ServerTable from '../Servers/ServerTable'
import urls from '../../util/apiPaths.json'
import CanEdit from '../Display/CanEdit'


// A customer's servers: a quick look on the Home tab, and everything about them, with
// editing, on their own tab. `active` says it is the tab on screen.
const Servers = ({ customer, active, summary, onShowDetails }) => {

  const { result, reload } = useHistory(`${urls.serverAPI}/customer/${customer.id}`);
  const [editing, setEditing] = useState(''); // 'new' or a server's id

  // the other copy may have changed things since this was last on screen, and the customer
  // is fetched afresh after something is added from the buttons at the top
  const seen = useRef({ active, customer });
  useEffect(() => {
    if ((active && !seen.current.active) || customer !== seen.current.customer) reload();
    seen.current = { active, customer };
  }, [active, customer]);

  const servers = result?.servers ?? [];

  const saved = async () => {
    await reload();
    setEditing('');
  };

  const card = server => editing === server.id ?
    <ServerForm key={server.id} customerId={customer.id} server={server} servers={servers} onSaved={saved} onCancel={() => setEditing('')} />
    :
    <ServerCard key={server.id} server={server} onEdit={() => setEditing(server.id)} onDeleted={reload} />;

  return (
    <div className="mb-4">
      {summary && <hr></hr>}
      <h5 className="text-center baskerville-font mb-3">Servers</h5>

      {result && servers.length < 1 && <p className="text-center">No Servers recorded for this customer.</p>}

      {summary && servers.length > 0 &&
        <>
          <ServerTable servers={servers} />
          {onShowDetails &&
            <p className="text-end">
              <button type="button" className="btn btn-link p-0" onClick={onShowDetails}>See all server details</button>
            </p>
          }
        </>
      }

      {!summary &&
        <>
          {arrange(servers).map(({ server, machines }) =>
            <div key={server.id} className="mb-3">
              {card(server)}
              {machines.length > 0 &&
                <div className="ms-3 ms-md-4 ps-3 border-start border-3" role="group" aria-label={`Virtual machines on ${server.name}`}>
                  {machines.map(card)}
                </div>
              }
            </div>)}

          {editing === 'new' ?
            <ServerForm customerId={customer.id} servers={servers} onSaved={saved} onCancel={() => setEditing('')} />
            :
            <div className="text-center">
              <CanEdit>
                <Buttontabi type="button" buttonClass="logo btn-sm" title="Add a server" onClick={() => setEditing('new')} />
              </CanEdit>
            </div>
          }
        </>
      }
    </div>
  );
};

// keyed on the customer, so nothing carries over from the last one looked at
const CustomerServers = props => {
  const customer = useSelector(state => state.scust.customer);
  return customer?.id ? <Servers key={customer.id} customer={customer} {...props} /> : null;
};

export default CustomerServers;
