import React, { useState } from 'react'
import AddressForm from '../Forms/AddressForm';
import EquipmentForm from '../Forms/EquipmentForm';
import ContactForm from '../Forms/ContactForm';
import LicenseForm from '../Forms/LicenseForm';
import PictureForm from '../Forms/PictureForm';
import TicketForm from '../Forms/TicketForm';
import FirewallForm from '../Forms/FirewallForm';
import AddServer from '../Servers/AddServer';

const CustomerButtons = ({ recordType, openNewTab, onViewTickets }) => {


  // set which component is being shown
  const [currentComponent, setCurrentComponent] = useState("Empty");


  const handleButton = (type) => {
    if (type === 'Address') { setCurrentComponent('Address') }
    if (type === 'Equipment') { setCurrentComponent('Equipment') }
    if (type === 'Firewall') { setCurrentComponent('Firewall') }
    if (type === 'Server') { setCurrentComponent('Server') }
    if (type === 'Contact') { setCurrentComponent('Contact') }
    if (type === 'License') { setCurrentComponent('License') }
    if (type === 'Picture') { setCurrentComponent('Picture') }
    if (type === 'Ticket') { setCurrentComponent('Ticket') }

  }

  const closeComponent = () => {
    setCurrentComponent("Empty")
  }


  return (
    <>

      <div className="ms-start d-grid gap-2 d-md-block mb-3">
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Address')} disabled={currentComponent === 'Address'}>Add Address</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Contact')} disabled={currentComponent === 'Contact'}>Add Contact</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Equipment')} disabled={currentComponent === 'Equipment'}>Add Equipment</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Firewall')} disabled={currentComponent === 'Firewall'}>Add Firewall</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Server')} disabled={currentComponent === 'Server'}>Add Server</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('License')} disabled={currentComponent === 'License'} >Add License</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Picture')} disabled={currentComponent === 'Picture'}>Add Picture</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={() => handleButton('Ticket')} disabled={currentComponent === 'Ticket'} >Add Ticket</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" disabled >Add Project</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" onClick={onViewTickets} disabled={!onViewTickets}>View all Tickets</button>
        <button className="btn btn-sm btn-tabi-logo mx-1 mb-3" disabled>View all Projects</button>
      </div>


      {currentComponent === 'Empty' && <></>}
      {currentComponent === 'Address' && <AddressForm recordType={recordType} closeComponent={closeComponent}></AddressForm>}
      {currentComponent === 'Equipment' && <EquipmentForm recordType={recordType} closeComponent={closeComponent}></EquipmentForm>}
      {currentComponent === 'Firewall' && <FirewallForm recordType={recordType} closeComponent={closeComponent}></FirewallForm>}
      {currentComponent === 'Server' && <AddServer closeComponent={closeComponent} />}
      {currentComponent === 'Contact' && <ContactForm recordType={recordType} closeComponent={closeComponent}></ContactForm>}
      {currentComponent === 'License' && <LicenseForm recordType={recordType} closeComponent={closeComponent}></LicenseForm>}
      {currentComponent === 'Picture' && <PictureForm recordType={recordType} closeComponent={closeComponent}></PictureForm>}
      {currentComponent === 'Ticket' && <TicketForm recordType={recordType} closeComponent={closeComponent} openNewTab={openNewTab}></TicketForm>}

    </>



  )
}

export default CustomerButtons