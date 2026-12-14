import { useForm } from "react-hook-form"
import { useState, useEffect } from "react";
import Buttontabi from "../Button/Buttontabi";
import regexPatterns from "../../util/regexPatterns";
import formDefaults from "../../util/formDefaults";
import { toast } from "react-toastify";
import { useSelector, useDispatch } from 'react-redux'
import { getSelectedCustomerData } from "../../util/helperFunctions.js";
import urls from "../../util/apiPaths.json";
import RichTextField from '../RichText/RichTextField';
import usePickList from '../../hooks/usePickList';

const FIELDS = ['equipment_type', 'vendor', 'model', 'serial_number', 'service_tag', 'os_type', 'os_version', 'internal_ip_address', 'notes', 'external_ip_address', 'subnet_mask', 'gateway', 'primary_dns', 'secondary_dns', 'tertiary_dns', 'sold_date', 'purchase_date', 'warranty_expires', 'end_of_life', 'install_date'];
const DATES = ['sold_date', 'purchase_date', 'warranty_expires', 'end_of_life', 'install_date'];

const EquipmentForm = ({recordType, closeComponent, record }) => {

    const [isPending, setIsPending] = useState(false);
    const types = usePickList('equipment_type', record?.equipment_type);
    const makes = usePickList('equipment_vendor', record?.vendor);
    const selectedCustomer = useSelector(state => state.scust.customer);
    const dispatch = useDispatch();

    // registration for the react form
    const {
        register,
        handleSubmit,
        control,
        reset,
        clearErrors,
        setError,
        formState,
        formState: { errors, isValid, dirtyFields, isSubmitSuccessful },
    } = useForm({
        mode: 'onChange',
        defaultValues: formDefaults(record, FIELDS, DATES),
    })


    useEffect(() => {
        if (isSubmitSuccessful) {
            reset();
            cancelTask();
        }
    }, [formState, reset])

    const onSubmit = async (formData) => {

        setIsPending(true); // invoke our spinner

        const formPost = {
            ...formData,
        }

        try {

            const results = await fetch(record ? `${urls.equipmentAPI}/${record.id}` : `${urls.equipmentAPI}/${recordType}/${selectedCustomer.id}`, {
                method: record ? "PUT" : "POST",
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify(formPost)
            })

    
            // if server cannot respond
            if (!results.ok) {
                // !!! TODO - logging here
                setIsPending(false);
                setError("root.serverError", { type: "500" }) // keeps the form
                toast.error(`${results.status}:${results.statusText}`);
                return;
            }

            const serverResponse = await results.json();

            // The server may respond with a validation error, capture that here with feedback for the user
            if (serverResponse.error && serverResponse.error.length > 1) {
                // !!! TODO - logging here
                setIsPending(false);
                setError("root.serverError", { type: "500" }) // keeps the form
                toast.error(`Server responded with: ${serverResponse.error}`);
                return;
            }

            if (serverResponse.status == "200") {
                toast.success(record ? 'Changes saved.' : `Successfully added new equipment for ${selectedCustomer.customer_name}`);
 
                // Refresh the selected customer
                if(recordType === 'customer'){
                    const custResults = await getSelectedCustomerData(selectedCustomer.id, dispatch);
                    if (custResults.status !== 200) { toast.error(`${custResults.status} - ${custResults.message}`) }
                } 

                setIsPending(false)
                return;
            } else {
                setIsPending(false);
                setError("root.serverError", { type: "500" }) // keeps the form
                toast.error(`${serverResponse.status} ${serverResponse.message}`);
                return;
            }
        } catch (error) { // will capture if the server is down
            setIsPending(false)
            setError("root.serverError", { type: "500" }) // keeps the form
            toast.error(`${error.message} - is the server down?`)
        }
    }

    const cancelTask = () => {
        reset();
        closeComponent();
    }







  return (
    
        <>

                <div className="form-background mb-5 mx-auto">
                    <form onSubmit={handleSubmit(onSubmit)}>


            <div className="row">

                {/* FIRST COLUMN */}
                <div className="col-12 col-lg-6">

                        {/* ================= EQUIPMENT TYPE ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Equipment Type</label>
                            </div>
                            <div className="col-12 col-md-9">
                                {types &&
                                  <select {...register('equipment_type', { required: true })} 
                                  defaultValue={record?.equipment_type ?? 'Laptop'} className={errors.equipment_type && dirtyFields.equipment_type ? 'form-select is-invalid' : 'form-select'}>
                                    {types.map(name => <option key={name} value={name}>{name}</option>)}
                                  </select>
                                }
                            </div>
                        </div>

                        {/* ================= EQUIPMENT VENDOR ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Equipment Vendor</label>
                            </div>
                            <div className="col-12 col-md-9">
                                {makes &&
                                  <select {...register('vendor', { required: true })} 
                                  defaultValue={record?.vendor ?? 'Dell'} className={errors.vendor && dirtyFields.vendor ? 'form-select is-invalid' : 'form-select'}>
                                    {makes.map(name => <option key={name} value={name}>{name}</option>)}
                                  </select>
                                }
                            </div>
                        </div>

                        {/* ================= EQUIPMENT MODEL ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Model</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('model', { required: true })} 
                                className={errors.model && dirtyFields.model ? 'form-control is-invalid' : 'form-control'} placeholder={"Model: (Required)"} />
                            </div>
                        </div>
                        {/* ================= SERIAL NUMBER ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Serial Number</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('serial_number', { required: true })} className={errors.serial_number && dirtyFields.serial_number ? 'form-control is-invalid' : 'form-control'} placeholder={"Serial Number: (Required)"} />
                            </div>
                        </div> 

                         {/* ================= PRODUCT NUMBER/SERVICE TAG ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">PN/Service Tag</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('service_tag', { required: false })} className={errors.service_tag && dirtyFields.service_tag ? 'form-control is-invalid' : 'form-control'} placeholder={"Product Number/Service Tag:(Optional)"} />
                            </div>
                        </div> 

                        {/* ================= OS TYPE ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">OS Type</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('os_type', { required: false })} className={errors.os_type && dirtyFields.os_type ? 'form-control is-invalid' : 'form-control'} placeholder={"OS Type: (Optional)"} />
                            </div>
                        </div>

                        {/* ================= OS\Firmware VERSION ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">OS/Firmware Version</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('os_version', { required: false })} className={errors.os_version && dirtyFields.os_version ? 'form-control is-invalid' : 'form-control'} placeholder={"OS/Firmware Version: (Optional)"} />
                            </div>
                        </div>


                        {/* ================= INTERNAL IP ADDRESS ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Internal IP Address</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('internal_ip_address', { required: false })} className={errors.internal_ip_address && dirtyFields.internal_ip_address ? 'form-control is-invalid' : 'form-control'} placeholder={"Internal IP Address: (Optional)"} />
                            </div>
                        </div>
                        {/* ================= NOTES FIELD ====================== */}
                        <div className="mb-3 row align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Notes</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <RichTextField name="notes" control={control} label="Notes" placeholder="Notes..." />
                            </div>
                        </div>

                </div>

                {/* SECOND COLUMN  (or below first)*/}
                <div className="col-12 col-lg-6">

                        {/* ================= EXTERNAL IP ADDRESS ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">External IP Address</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('external_ip_address', { required: false })} className={errors.external_ip_address && dirtyFields.external_ip_address ? 'form-control is-invalid' : 'form-control'} placeholder={"External IP Address: (Optional)"} />
                            </div>
                        </div>

                        {/* ================= SUBNET MASK ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Subnet Mask</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('subnet_mask', { required: false })} className={errors.subnet_mask && dirtyFields.subnet_mask ? 'form-control is-invalid' : 'form-control'} placeholder={"Subnet Mask: (Optional)"} />
                            </div>
                        </div>       
                        
                         {/* ================= GATEWAY ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Gateway</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('gateway', { required: false })} className={errors.gateway && dirtyFields.gateway ? 'form-control is-invalid' : 'form-control'} placeholder={"Gateway: (Optional)"} />
                            </div>
                        </div>                                            

                         {/* ================= PRIMARY DNS ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Primary DNS</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('primary_dns', { required: false })} className={errors.primary_dns && dirtyFields.primary_dns ? 'form-control is-invalid' : 'form-control'} placeholder={"Primary DNS: (Optional)"} />
                            </div>
                        </div>     

                         {/* ================= SECONDARY DNS ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Secondary DNS</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('secondary_dns', { required: false })} className={errors.secondary_dns && dirtyFields.secondary_dns ? 'form-control is-invalid' : 'form-control'} placeholder={"Secondary DNS: (Optional)"} />
                            </div>
                        </div>    

                         {/* ================= TERTIARY DNS ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Tertiary DNS</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input {...register('tertiary_dns', { required: false })} className={errors.tertiary_dns && dirtyFields.tertiary_dns ? 'form-control is-invalid' : 'form-control'} placeholder={"Tertiary DNS: (Optional)"} />
                            </div>
                        </div> 

                        {/* =================  SOLD DATE ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Sold Date</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input type="date" {...register('sold_date', { required: false, pattern: regexPatterns.date })} className={errors.sold_date && dirtyFields.sold_date ? 'form-control is-invalid' : 'form-control'} />
                            </div>
                        </div>

                        {/* =================  PURCHASE DATE ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Purchase Date</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input type="date" {...register('purchase_date', { required: false, pattern: regexPatterns.date })} className={errors.purchase_date && dirtyFields.purchase_Date ? 'form-control is-invalid' : 'form-control'}/>
                            </div>
                        </div>
 
                        {/* =================  WARRANTY EXPIRES ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Warranty Expires</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input type="date" {...register('warranty_expires', { required: false, pattern: regexPatterns.date })} className={errors.warranty_expires && dirtyFields.warranty_expires ? 'form-control is-invalid' : 'form-control'}/>
                            </div>
                        </div>

                        {/* =================  END OF LIFE DATE ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">End of Life</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input type="date" {...register('end_of_life', { required: false, pattern: regexPatterns.date })} className={errors.end_of_life && dirtyFields.end_of_life ? 'form-control is-invalid' : 'form-control'} />
                            </div>
                        </div>

                        {/* =================  INSTALL DATE ====================== */}
                        <div className="mb-3 row  align-items-center">
                            <div className="col-12 col-md-3">
                                <label className="form-label">Install Date</label>
                            </div>
                            <div className="col-12 col-md-9">
                                <input type="date" {...register('install_date', { required: false, pattern: regexPatterns.date })} className={errors.install_date && dirtyFields.install_date ? 'form-control is-invalid' : 'form-control'} />
                            </div>
                        </div>



                </div>
            </div>





                        <div className={"text-end"}>
                            <div>
                                <Buttontabi type='button' buttonClass={'warning float-start'} title={record ? "Cancel" : "Cancel and close"} onClick={() => cancelTask()} />
                                {!record && <Buttontabi type='button' buttonClass={'secondary'} title={"Clear Form"} onClick={() => reset()} />}
                                <Buttontabi type='submit' buttonClass={'logo'} title={!isPending ? record ? "Save changes" : "Save Equipment" : "Submitting..."} disabled={!isValid && !errors.root} />
                            </div>
                        </div>
                    </form>
                </div>
        
        </>
  )
}

export default EquipmentForm