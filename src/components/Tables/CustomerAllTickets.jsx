import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import Badge from 'react-bootstrap/Badge'
import ListGroup from 'react-bootstrap/ListGroup'
import { useReactTable, getCoreRowModel, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
import Loading from '../LoadingScreens/Loading.jsx'
import urls from '../../util/apiPaths.json'
import { tableDefaults } from '../../util/emptyValues';
import useTicketLists from '../../hooks/useTicketLists';

const statusColor = { OPEN: 'primary', INPROGRESS: 'info', WAITINGONCUST: 'warning', CLOSED: 'secondary' };
// only the priorities that should catch the eye
const urgent = { HIGH: 'High', CRITICAL: 'Critical' };
const day = value => new Date(value).toLocaleDateString('en-US');

const columnsFor = statusName => [
    { header: 'Ticket#', accessorKey: 'id' },
    { header: 'Title', accessorKey: 'title' },
    { header: 'Status', accessorFn: row => statusName(row.status) },
    { header: 'Priority', accessorKey: 'priority' },
    { header: 'Opened', accessorFn: row => day(row.createdAt) },
    { header: 'Last Touched', accessorFn: row => day(row.updatedAt) },
    { header: 'Time', accessorFn: row => `${Math.floor(row.ticket_time / 60)}h ${row.ticket_time % 60}m` },
    { header: 'Technician', accessorFn: row => row.user ? `${row.user.first_name} ${row.user.last_name}` : 'UNASSIGNED' },
];

const filters = [
    { key: 'all', label: 'All', keep: () => true },
    { key: 'open', label: 'Open', keep: ticket => ticket.status !== 'CLOSED' },
    { key: 'closed', label: 'Closed', keep: ticket => ticket.status === 'CLOSED' },
];

// The Tickets tab: every ticket this customer has ever had. It reloads each time the tab
// is opened, and keeps the filter, search and page while you look at a ticket.
const CustomerAllTickets = ({ customerId, active, onOpenTicket }) => {

    const [tickets, setTickets] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (!active || !customerId) return;
        let stale = false;
        const load = async () => {
            try {
                const response = await fetch(`${urls.ticketAPI}/customer/${customerId}`);
                const result = await response.json();
                if (stale) return;
                if (result.status !== 200) {
                    toast.error(`${result.status} ${result.message}`);
                    setTickets([]);
                    return;
                }
                setTickets(result.tickets);
            } catch (error) {
                if (stale) return;
                toast.error(`${error.message} - is the server down?`);
                setTickets([]);
            }
        };
        load();
        return () => { stale = true; };
    }, [active, customerId]);

    const { statusName } = useTicketLists();
    const columns = useMemo(() => columnsFor(statusName), [statusName]);
    // a fresh array when the names arrive, so rows already worked out are redone
    const shown = useMemo(() => (tickets ?? []).filter(filters.find(f => f.key === filter).keep), [tickets, filter, statusName]);

    const table = useReactTable({
        ...tableDefaults,
        data: shown,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        globalFilterFn: 'includesString',
        autoResetPageIndex: false,
        initialState: { pagination: { pageSize: 15 } },
    });

    if (tickets === null) return <Loading />;

    if (tickets.length < 1) return <p className="text-center">No tickets recorded for this customer.</p>;

    const pages = table.getPageCount();
    const page = table.getState().pagination.pageIndex;

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                <div className="btn-group" role="group" aria-label="Which tickets">
                    {filters.map(f =>
                        <button type="button" key={f.key}
                            className={`btn btn-sm ${filter === f.key ? 'btn-tabi-logo active' : 'btn-outline-secondary'}`}
                            onClick={() => { setFilter(f.key); table.setPageIndex(0); }}>
                            {f.label} ({tickets.filter(f.keep).length})
                        </button>)}
                </div>
                <input className="form-control w-auto" placeholder="Search..." aria-label="Search tickets"
                    onChange={e => { table.setGlobalFilter(e.target.value); table.setPageIndex(0); }} />
            </div>

            <ListGroup className="mb-3">
                {table.getRowModel().rows.map(row => {
                    const ticket = row.original;
                    return (
                        <ListGroup.Item action as="button" type="button" key={ticket.id} onClick={() => onOpenTicket(ticket.id)}>
                            <div className="d-flex flex-wrap align-items-center gap-2">
                                <strong>{ticket.title}</strong>
                                <Badge bg={statusColor[ticket.status] ?? 'info'}>{row.getValue('Status')}</Badge>
                                {urgent[ticket.priority] && <Badge bg="danger">{urgent[ticket.priority]}</Badge>}
                            </div>
                            <div className="small text-muted">
                                #{ticket.id} · opened {row.getValue('Opened')} · {row.getValue('Technician')} · {row.getValue('Time')}
                            </div>
                        </ListGroup.Item>
                    );
                })}
            </ListGroup>
            {table.getRowModel().rows.length < 1 && <p className="text-center">No tickets match.</p>}

            {pages > 1 &&
                <div className="d-flex justify-content-center align-items-center gap-2">
                    <button type="button" className="btn btn-sm btn-tabi-logo" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>{'<'}</button>
                    <span>Page {page + 1} of {pages}</span>
                    <button type="button" className="btn btn-sm btn-tabi-logo" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>{'>'}</button>
                </div>
            }
        </>
    )
}

export default CustomerAllTickets
