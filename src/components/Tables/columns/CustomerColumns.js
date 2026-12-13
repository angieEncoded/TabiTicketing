import { createElement } from 'react'
import CopyButton from '../../Display/CopyButton'

// the value with a button to copy it; clicking that doesn't open the customer
const copyable = label => ({ getValue }) => createElement('span', { className: 'text-nowrap' },
    getValue(), createElement(CopyButton, { value: getValue(), label }));

const COLUMNS = [
    {
        header: 'Customer Name',
        accessorKey: 'customer_name',
        sortingFn: 'text',
    },
    {
        header: 'Primary Phone',
        accessorKey: 'primary_phone',
        cell: copyable('phone number'),
        disableFilters: true,
    },
    {
        header: 'County',
        accessorFn: row => row.addresses[0]?.county ?? '',
        sortingFn: 'text',
    },
    {
        header: 'Email',
        accessorKey: 'email',
        cell: copyable('email'),
        disableFilters: true,
    },
    {
        header: 'Billing Address',
        accessorFn: row => row.addresses[0]?.street1 ?? '',
        disableFilters: true,
    },
    {
        header: 'City ',
        accessorFn: row => row.addresses[0]?.city ?? '',
        disableFilters: true,
    },
    {
        header: 'State ',
        accessorFn: row => row.addresses[0]?.state ?? '',
        disableFilters: true,
    },
    {
        header: 'Zip ',
        accessorFn: row => row.addresses[0]?.zip ?? '',
        disableFilters: true,
    }
];

export default COLUMNS