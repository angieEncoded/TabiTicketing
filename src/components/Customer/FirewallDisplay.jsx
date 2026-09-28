import { useState } from 'react'
import Loading from '../LoadingScreens/Loading.jsx'
import { toast } from 'react-toastify'
import ErrorAlert from "../ErrorAlert/ErrorAlert.jsx"
import { useSelector, useDispatch } from 'react-redux'
import urls from "../../util/apiPaths.json";
import { getSelectedCustomerData } from "../../util/helperFunctions.js";



// TODO - enter this into the database and query from there, these are just examples
const purpose = [
    { "name": "Primary - Perimeter" },
    { "name": "Secondary - Internal" },
    { "name": "Failover - Perimeter" },
    { "name": "Failover - Internal" },
    { "name": "Other - see notes" },
];

const vendor = [
    { "name": "Watchguard Firebox" },
    { "name": "Watchguard Cloud" },
    { "name": "Dell Sonicwall" },
    { "name": "Cisco" },
    { "name": "Other - See Notes" }
];

const iptype = [
{"name" : "ISP DHCP Reservation"},
{"name" : "Static IP"},
{"name" : "DHCP - Dynamic Addressing"},
{"name" : "Other - See Notes"},
]




const FirewallDisplay = () => {

    const [errorMessage, setErrorMessage] = useState("");
    const [hasError, setHasError] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [editingField, setEditingField] = useState("empty");

    const selectedCustomer = useSelector(state => state.scust.customer);

    const dispatch = useDispatch();

    const swapToEditField = (field) => {
        setEditingField(field);
    }

    const swapToNormalField = () => {
        setEditingField("empty");
    }


    const onSubmit = async (formData) => {

        setIsPending(true); // invoke spinner


        const formPost = {
            ...formData,
            added_by: 'SYSTEM',
            updated_by: 'SYSTEM'
        }


        try {
            const results = await fetch(`${urls.firewallAPI}/${selectedCustomer.firewall.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify(formPost)
            })

            // if server cannot respond
            if (!results.ok) {
                // !!! TODO - logging here
                setIsPending(false);
                setError("root.serverError", { type: "500" }) // prevent the form from clearing
                toast.error(`${results.status}:${results.statusText}`);
                return;
            }

            const serverResponse = await results.json();

            // Successful submit
            if (serverResponse.status == "200") {
                toast.success(`Successfully updated the customer.`);

                // refresh the background customer
                const custResults = await getSelectedCustomerData(selectedCustomer.id, dispatch);
                if (custResults.status !== 200) { toast.error(`${custResults.status} - ${custResults.message}`) }

                // refresh the background table
                const customerTableResults = await getCustomerTableData(dispatch);
                if (customerTableResults.status !== 200) { toast.error(`${customerTableResults.status} - ${customerTableResults.message}`) }

                swapToNormalField();
                setIsPending(false)
                return;
            } else {
                setIsPending(false)
                setError("root.serverError", { type: serverResponse.status }) // prevent the form from clearing
                toast.error(`Error: ${serverResponse.status} ${serverResponse.message}`)
            }
        } catch (error) { // will capture if the server is down
            setIsPending(false)
            setError("root.serverError", { type: "500" }) // prevent the form from clearing
            toast.error(`${error.message} - is the server down?`)
        }
    }



    return (
        <>

            {isPending && <Loading />}
            {!isPending && hasError && <ErrorAlert error={errorMessage} />}
            {!isPending && !hasError &&
                <>
                    <hr></hr>
                    <h5 className="text-center baskerville-font mb-3">Firewalls\Routers</h5>
                    {selectedCustomer?.firewalls && selectedCustomer.firewalls?.length < 1 && <p className="text-center">No Firewalls recorded for this customer.</p>}

                    {selectedCustomer?.firewalls && selectedCustomer.firewalls?.length >= 1 &&


                        <>
                            {selectedCustomer.firewalls.map(firewall => (
                                <div key={firewall.id}>




                                    <div className="row">
                                        <div className="col-12 col-xl-6">






                                            {editingField && editingField === "purpose" ?
                                                <div className="row mb-3">
                                                    <form onSubmit={handleSubmit(onSubmit)}>

                                                        {/* ================= PURPOSE ====================== */}
                                                        <div className="mb-3 row  align-items-center">
                                                            <div className="col-12 col-md-3">
                                                                <label className="col-form-label">Purpose</label>
                                                            </div>
                                                            <div className="col-12 col-md-9">
                                                                <select {...register('purpose', { required: true, pattern: regexPatterns.alphaNumeric })}
                                                                    defaultValue='Primary - Perimeter' className={errors.purpose && dirtyFields.purpose ? 'form-select is-invalid' : 'form-select'}>
                                                                    {/*  NOTE TO SELF CHANGE THIS TO ID WHEN ACTUALLY PULLING FROM DB*/}
                                                                    {purpose.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                                                                </select>
                                                            </div>
                                                            <input type='hidden' {...register("purpose")} defaultValue={firewall.id} />
                                                        </div>

                                                        <div className="float-end">
                                                            <Buttontabi type='button' buttonClass={'secondary btn-sm'} title={"Cancel"} onClick={swapToNormalField} />
                                                            <Buttontabi type='submit' buttonClass={'logo btn-sm'} title={!isPending ? "Save Edit" : "Submitting..."} />
                                                        </div>
                                                    </form>
                                                </div>
                                                :
                                                <div className="row mb-2">
                                                    <div className="col-lg-4 d-none d-lg-block">Purpose</div>
                                                    <div className="col-lg-7">
                                                        <div>{firewall.purpose}</div>
                                                    </div>
                                                    <div className="col-lg-1">
                                                        <i className="las la-edit icon-hover" onClick={() => swapToEditField("purpose")}></i>
                                                    </div>
                                                </div>
                                            }





                                        </div>
                                    </div>



                                </div>








                            ))}
                        </>
                    }
                </>
            }


        </>

    )
}

export default FirewallDisplay