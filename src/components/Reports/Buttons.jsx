import { useState } from 'react'
import SelectorButtons from '../Button/SelectorButtons'
import TicketReport from './TicketReport'


const reports = [
  { key: 'Monthly', title: 'Billable Hours Report', icon: 'las la-file-invoice-dollar' },
]

const Buttons = () => {

  // which report is being shown
  const [currentComponent, setCurrentComponent] = useState('Empty');

  const closeComponent = () => setCurrentComponent('Empty');

  return (
    <div className="container">
      <SelectorButtons label="Reports" options={reports} selected={currentComponent} onSelect={setCurrentComponent} />

      {currentComponent === 'Monthly' && <TicketReport closeComponent={closeComponent} />}
    </div>
  )
}

export default Buttons
