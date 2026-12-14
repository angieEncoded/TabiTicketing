import React from 'react'
import { useSelector } from 'react-redux'
import Card from 'react-bootstrap/Card';
import ListGroup from 'react-bootstrap/ListGroup';
import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-toastify';
import DeleteLink from '../Display/DeleteLink';
import { useCanEdit } from '../Display/CanEdit';
import EquipmentForm from '../Forms/EquipmentForm';
import urls from '../../util/apiPaths.json';
import FieldValue from '../Display/FieldValue';


const EquipmentCards = () => {

    const selectedCustomer = useSelector(state => state.scust.customer)
    const canEdit = useCanEdit();
    const [editingId, setEditingId] = useState(null);
    const [clipboard, setClipboard] = useState(false);

    // handle these two timers with a reference
    const clipTimer = useRef(null);

    // Clean up any residuals on the clipboard
    useEffect(() => {

        // unmount callback to clean up some timer stuff
        return () => {
            if (clipTimer.current != null) {
                window.clearTimeout(clipTimer)
            }
        }
    }, [])


    const copyToClipboard = (card, value) => {

        setClipboard(card)

        clipTimer.current = setTimeout(() => {
            setClipboard(false);
        }, 3000);
        toast.success("Copied!");
        navigator.clipboard.writeText(value);

        return;
    }

    const editing = selectedCustomer?.equipment?.find(entry => entry.id === editingId);
    if (editing) {
        return (
            <>
                <h5 className="text-center baskerville-font mb-3">Edit equipment</h5>
                <EquipmentForm key={editing.id} recordType="customer" record={editing} closeComponent={() => setEditingId(null)} />
            </>
        );
    }

    return (
        <>
            


        <h5 className="text-center baskerville-font mb-3">Equipment</h5>

        {selectedCustomer.equipment?.length < 1 && <p className="text-center">No Equipment recorded for this customer.</p>}



            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                {selectedCustomer.equipment?.map(equipment => (
                    <div className="col" key={equipment.id}>
                        <Card>
                            <Card.Body>
                                <Card.Title>{equipment.vendor} {equipment.model}</Card.Title>
                                <Card.Subtitle className="mb-2 text-muted">{equipment.equipment_type} - {equipment.serial_number}</Card.Subtitle>

                                <hr></hr>
                                <ListGroup variant="flush">
                                    <ListGroup.Item><strong>Internal IP: </strong><FieldValue value={equipment.internal_ip_address} />
                                        {equipment.internal_ip_address &&
                                            <>
                                                {clipboard && clipboard === `internal_ip${equipment.id}` ?
                                                    <span className="text-success">
                                                        <i className="las la-check mx-2"></i>
                                                    </span> :
                                                    <span className={"text-primary"}>
                                                        <i className="lar la-copy tabi-hover mx-2"
                                                            onClick={() => copyToClipboard(`internal_ip${equipment.id}`, equipment.internal_ip_address)}>
                                                        </i></span>}
                                            </>
                                        }


                                    </ListGroup.Item>
                                    <ListGroup.Item><strong>External IP: </strong><FieldValue value={equipment.external_ip_address} />
                                        {equipment.external_ip_address &&
                                            <>
                                                {clipboard && clipboard === `external_ip${equipment.id}` ?
                                                    <span className="text-success">
                                                        <i className="las la-check mx-2"></i>
                                                    </span> :
                                                    <span className={"text-primary"}>
                                                        <i className="lar la-copy tabi-hover mx-2"
                                                            onClick={() => copyToClipboard(`external_ip${equipment.id}`, equipment.external_ip_address)}>
                                                        </i></span>}
                                            </>
                                        }
                                    </ListGroup.Item>
                                    <ListGroup.Item><strong>Gateway:</strong> <FieldValue value={equipment.gateway} /></ListGroup.Item>
                                    <ListGroup.Item><strong>Subnet:</strong> <FieldValue value={equipment.subnet_mask} /></ListGroup.Item>
                                </ListGroup>


                                <div className="d-flex justify-content-end gap-3 mt-2">
                                    {canEdit &&
                                        <button type="button" className="btn btn-link btn-sm p-0" aria-label={`Edit ${equipment.vendor} ${equipment.model}`} onClick={() => setEditingId(equipment.id)}>Edit</button>}
                                    <DeleteLink url={`${urls.equipmentAPI}/${equipment.id}`} what={`${equipment.vendor} ${equipment.model}`} customerId={selectedCustomer.id} />
                                </div>

                            </Card.Body>
                        </Card>
                    </div>
                ))}
            </div>







        </>


    )
}

export default EquipmentCards