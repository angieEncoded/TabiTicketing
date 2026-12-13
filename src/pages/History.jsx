import { useState } from 'react'
import SelectorButtons from '../components/Button/SelectorButtons'
import ClosedTickets from '../components/History/ClosedTickets'
import DeletedRecords from '../components/History/DeletedRecords'
import PastVisits from '../components/History/PastVisits'
import NonBillableCallsTable from '../components/Tables/NonBillableCallsTable.jsx'


const histories = [
  { key: 'Closed', title: 'Closed Tickets', icon: 'las la-check-circle', Component: ClosedTickets },
  { key: 'Visits', title: 'Past Visits', icon: 'las la-car', Component: PastVisits },
  { key: 'NonBillable', title: 'Non-billable Calls', icon: 'las la-phone', Component: NonBillableCallsTable },
  { key: 'Deleted', title: 'Recently Deleted', icon: 'las la-trash-restore', Component: DeletedRecords },
]

const History = () => {

  const [selected, setSelected] = useState(''); // nothing is shown until one is picked
  const Component = histories.find(history => history.key === selected)?.Component;

  return (
    <div className="container">
      <SelectorButtons label="History" options={histories} selected={selected} onSelect={setSelected} />
      {Component && <Component />}
    </div>
  )
}

export default History
