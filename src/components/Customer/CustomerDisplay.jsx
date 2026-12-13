import CustomerButtons from './CustomerButtons.jsx'
import CustomerBasic from './CustomerBasic.jsx'
import CustomerAddressDisplay from './CustomerAddressDisplay.jsx'
import ContactTable from '../Tables/ContactTable.jsx'
import EquipmentTable from '../Tables/EquipmentTable.jsx'
import LicenseTable from '../Tables/LicenseTable.jsx'
import PicturesCarousel from './PicturesCarousel.jsx'
import CustomerTicketTable from '../Tables/CustomerTicketTable.jsx'
import FirewallDisplay from './FirewallDisplay.jsx'
import Servers from './Servers.jsx'
import CustomerVendors from './CustomerVendors.jsx'

const CustomerDisplay = ({handleRowClick, custId, onShowFirewalls, active}) => {


  return (
    <>
      <CustomerBasic/>

      <CustomerAddressDisplay recordType={"customer"} custId={custId}/>

      <FirewallDisplay onShowDetails={onShowFirewalls} />
      <Servers />
      <ContactTable/>
      <CustomerTicketTable handleRowClick={handleRowClick}/>
      <EquipmentTable/>
      <LicenseTable/>
      <CustomerVendors active={active} />
      <PicturesCarousel/>
    </>
  )
}


export default CustomerDisplay