import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useReactTable, getCoreRowModel, flexRender, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
import Loading from '../LoadingScreens/Loading.jsx'
import LargeModal from '../Modal/LargeModal.jsx'
import TicketDisplay from '../Ticket/TicketDisplay.jsx'
import urls from '../../util/apiPaths.json'
import { tableDefaults } from '../../util/emptyValues';


const COLUMNS = [
    {
        id: 'date',
        header: 'Date',
        accessorFn: row => new Date(row.createdAt).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }),
    },
    { header: 'What it was about', accessorKey: 'title' },
    {
        header: 'Taken by',
        accessorFn: row => row.user ? `${row.user.first_name} ${row.user.last_name}` : 'UNASSIGNED',
    },
    {
        header: 'Time',
        accessorFn: row => `${Math.floor(row.ticket_time / 60)}h ${row.ticket_time % 60}m`,
    },
    {
        header: 'State',
        accessorFn: row => row.status === 'CLOSED' ? 'Closed' : 'Open',
    },
];


const NonBillableCallsTable = () => {

    const [calls, setCalls] = useState([]);
    const [isPending, setIsPending] = useState(true);
    const [ticketId, setTicketId] = useState(null);

    const loadCalls = useCallback(async () => {
        try {
            const response = await fetch(`${urls.ticketAPI}/nonbillable`);
            const result = await response.json();
            if (result.status === 200) {
                setCalls(result.tickets);
            } else {
                toast.error(`${result.status} ${result.message}`);
            }
        } catch (error) {
            toast.error(`${error.message} - is the server down?`);
        }
        setIsPending(false);
    }, []);

    useEffect(() => { loadCalls(); }, [loadCalls]);

    const table = useReactTable({
        ...tableDefaults,
        data: calls,
        columns: COLUMNS,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        globalFilterFn: 'includesString',
        // reloading after a ticket is closed shouldn't jump back to page 1
        autoResetPageIndex: false,
        initialState: { pagination: { pageSize: 20 } },
    })

    // the ticket may have changed while it was open, so reload the list
    const closeModal = () => {
        setTicketId(null);
        loadCalls();
    }

    if (isPending) {
        return <Loading />;
    }

    return (
        <>
            <LargeModal showFormModal={ticketId !== null} hideFormModal={closeModal} title="Non-billable Call">
                <TicketDisplay id={ticketId} />
            </LargeModal>

            {calls.length < 1 && <h3 className="text-center noticaText">No non-billable calls yet. When one comes in, log it with Quick Ticket and it will show up here.</h3>}

            {calls.length >= 1 &&
                <div className="form-background mb-5 mx-auto">
                    <h2 className="text-center noticaText">Non-billable Calls</h2>

                    <div className="row mb-3 g-3">
                        <div className='col-auto ms-auto'>
                            <input className='form-control'
                                onChange={e => { table.setGlobalFilter(String(e.target.value)); table.setPageIndex(0); }}
                                placeholder="Search..."
                            />
                        </div>
                    </div>

                    <table className='table table-striped table-hover tabi-hover'>
                        <thead>
                            {table.getHeaderGroups().map((hg) => (
                                <tr key={hg.id}>
                                    {hg.headers.map((header) => (
                                        <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {table.getRowModel().rows.map((row) => (
                                <tr key={row.id} onClick={() => setTicketId(row.original.id)}>
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="text-center">
                        <button className='btn btn-sm btn-tabi-logo mx-1' onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>{'<'}</button>
                        <span className="mx-2">Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span>
                        <button className='btn btn-sm btn-tabi-logo mx-1' onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>{'>'}</button>
                    </div>
                </div>
            }
        </>
    )
}

export default NonBillableCallsTable
