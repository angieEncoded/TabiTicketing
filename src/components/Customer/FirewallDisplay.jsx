import { useSelector } from 'react-redux'
import FieldValue from '../Display/FieldValue';
import CopyButton from '../Display/CopyButton';


// The quick look on the Home tab. Everything else, and editing, is on the Firewalls tab.
const FirewallDisplay = ({ onShowDetails }) => {

    const firewalls = useSelector(state => state.scust.customer?.firewalls);

    return (
        <>
            <hr></hr>
            <h5 className="text-center baskerville-font mb-3">Firewalls\Routers</h5>

            {firewalls?.length < 1 && <p className="text-center">No Firewalls recorded for this customer.</p>}

            {firewalls?.length >= 1 &&
                <>
                    <div className="table-responsive">
                        <table className="table table-striped align-middle">
                            <thead>
                                <tr>
                                    <th>Purpose</th>
                                    <th>ISP</th>
                                    <th>WebUI Address</th>
                                    <th>Vendor</th>
                                    <th>Model</th>
                                    <th>Firmware</th>
                                </tr>
                            </thead>
                            <tbody>
                                {firewalls.map(firewall => (
                                    <tr key={firewall.id}>
                                        <td><FieldValue value={firewall.purpose} /></td>
                                        <td><FieldValue value={firewall.isp} /></td>
                                        <td>
                                            <FieldValue value={firewall.webui_address} />
                                            <CopyButton value={firewall.webui_address} label="WebUI Address" />
                                        </td>
                                        <td><FieldValue value={firewall.vendor} /></td>
                                        <td><FieldValue value={firewall.model} /></td>
                                        <td><FieldValue value={firewall.firmware_version} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {onShowDetails &&
                        <p className="text-end">
                            <button type="button" className="btn btn-link p-0" onClick={onShowDetails}>See all firewall details</button>
                        </p>
                    }
                </>
            }
        </>
    )
}

export default FirewallDisplay
