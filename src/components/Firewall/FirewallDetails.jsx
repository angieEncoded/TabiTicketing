import { useState } from 'react'
import { useSelector } from 'react-redux'
import DeleteLink from '../Display/DeleteLink';
import EditableField from '../Display/EditableField';
import urls from '../../util/apiPaths.json';
import { firewallGroups } from './firewallFields';


// The Firewalls tab: every saved detail of every firewall, each one editable
const FirewallDetails = () => {

    // Which field is open for editing, as `${firewall.id}_${field name}`
    const [editingField, setEditingField] = useState(null);

    const customer = useSelector(state => state.scust.customer);
    const firewalls = customer?.firewalls;

    return (
        <>
            {firewalls?.length < 1 && <p className="text-center">No Firewalls recorded for this customer. You can add one from the Home tab.</p>}

            {firewalls?.map(firewall => (
                <section key={firewall.id} className="mb-4">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <h5 className="baskerville-font mb-0">{firewall.vendor} {firewall.model} <span className="text-muted">- {firewall.purpose}</span></h5>
                        <DeleteLink url={`${urls.firewallAPI}/${firewall.id}`} what={`the ${firewall.vendor} ${firewall.model} firewall`} customerId={customer.id} />
                    </div>
                    <div className="row">
                        {firewallGroups.map(group => (
                            <div className="col-12 col-xl-6 mb-3" key={group.title}>
                                <h6 className="text-tabi-logo">{group.title}</h6>
                                {group.fields.map(field => {
                                    const fieldKey = `${firewall.id}_${field.name}`;
                                    return (
                                        <EditableField
                                            key={fieldKey}
                                            {...field}
                                            record={firewall}
                                            url={urls.firewallAPI}
                                            noun="firewall"
                                            customerId={customer.id}
                                            isEditing={editingField === fieldKey}
                                            onEdit={() => setEditingField(fieldKey)}
                                            onClose={() => setEditingField(null)}
                                        />
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                    <hr />
                </section>
            ))}
        </>
    )
}

export default FirewallDetails
