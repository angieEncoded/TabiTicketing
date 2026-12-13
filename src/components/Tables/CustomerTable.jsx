import { useEffect, useState, useRef } from 'react'
import { customersActions } from '../../store/CustomerSlice.js'
import { selectedCustomerActions } from '../../store/SelectedCustomerSlice.js'
import { contactsActions } from "../../store/ContactSlice.js";
import { toast } from 'react-toastify'
import { useSelector, useDispatch } from 'react-redux'
import Loading from '../LoadingScreens/Loading.jsx'
import LargeModal from "../Modal/LargeModal.jsx"
import COLUMNS from './columns/CustomerColumns.js'
import { useReactTable, getCoreRowModel, flexRender, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
// import CustomerDisplay from './CustomerDisplay.jsx'
import ErrorAlert from "../ErrorAlert/ErrorAlert.jsx"
import{ getAllCustomers } from "../../util/helperFunctions.js";
import {getSelectedCustomerData} from "../../util/helperFunctions.js"
import CustomerDisplay from '../../pages/CustomerDisplay.jsx';
import ModalNavigationWrapper from '../Customer/ModalNavigationWrapper.jsx';
import { tableDefaults } from '../../util/emptyValues';

const CustomerTable = () => {

    const preferredPageSize = 20


    const [errorMessage, setErrorMessage] = useState("");
    const [isPending, setIsPending] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState({});

    // Grab items from the slices
    const customersForTable = useSelector(state => state.cust.customers);
    const selectedCustomerForModal = useSelector(state => state.scust.customer);


    const dispatch = useDispatch();

    // !!! TODO - add default sorting 
    const table = useReactTable({
        ...tableDefaults,
        data: customersForTable,
        columns: COLUMNS,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        globalFilterFn: 'includesString',
                initialState: {
            pagination: {
                pageSize: preferredPageSize
            }
        }
    })

    // Initially populate the data
    useEffect(() => {
        // Wrap in an async
        const getData = async() => {
            try {
                setIsPending(true)
                const results = await getAllCustomers(dispatch); // reach out to the helper function
                if(results.status === 200){
                    setIsPending(false);
                } else {
                    setIsPending(false);
                    toast.error(`${results.status} ${results.message}`)
                }
            } catch (error) {
                setIsPending(false);
                toast.error(error);
            }
        }
        getData();
    }, []);

    const handleRowClick = async (row) => {
        setSelectedCustomer(row.original)
        setShowModal(true); // show the modal with the form
    }

    const closeModal = () => {
        // dispatch(selectedCustomerActions.clearCustomerData()); // clear the data
        setSelectedCustomer({})
        setShowModal(false); // close the modal
    }


    return (
        <>
            {isPending && <Loading />}
            {!isPending && hasError && <ErrorAlert error={errorMessage} />}
            {!isPending && !hasError &&

                <>
                    <LargeModal hideFormModal={closeModal} showFormModal={showModal} title={selectedCustomerForModal.customer_name}>
                        <ModalNavigationWrapper id={selectedCustomer.id} /> 
                    </LargeModal>

                    <hr></hr>
                    {customersForTable && customersForTable.length < 1 && <h3 className="text-center noticaText">There's no customers! Why don't you add some?</h3>}

                    {customersForTable && customersForTable.length >= 1 &&

                        <>

                            <div className="form-background mb-5 mx-auto">
                                <h2 className="text-center noticaText">All Active Customers</h2>

                                <div className="row mb-3 g-3">
                                    <div className='col-auto ms-auto'>
                                        <input className='form-control'
                                            onChange={e => table.setGlobalFilter(String(e.target.value))}
                                            placeholder="Search..."
                                        />
                                    </div>
                                </div>

                                <table className='table table-striped table-hover tabi-hover'>
                                    <thead>
                                        {table.getHeaderGroups().map((hg) => (
                                            <tr key={hg.id}>
                                                {hg.headers.map((header) => (
                                                    <th key={header.id}>
                                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                                    </th>
                                                ))}
                                            </tr>
                                        ))}
                                    </thead>
                                    <tbody>
                                        {table.getRowModel().rows.map((row) => (
                                            <tr key={row.id} onClick={() => handleRowClick(row)}>
                                                {row.getVisibleCells().map((cell) => (
                                                    <td key={cell.id}>
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {/* ITEMS PER PAGE */}
                                <div className="row g-3">


                                    <div className="col">
                                        <div className="row">
                                            <div className="col-auto ms-start">
                                                <div className="mb-3">
                                                    <select className={'form-select'}
                                                        value={table.getState().pagination.pageSize}
                                                        onChange={e => {
                                                            table.setPageSize(Number(e.target.value))
                                                        }}
                                                    >
                                                        {[10, 20, 30, 40, 50].map(pageSize => (
                                                            <option key={pageSize} value={pageSize}>
                                                                {pageSize}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col text-center">
                                        <button className='btn btn-sm btn-tabi-logo mx-1'
                                            onClick={() => table.firstPage()}
                                            disabled={!table.getCanPreviousPage()}
                                        >
                                            {'<<'}
                                        </button>
                                        <button className='btn btn-sm btn-tabi-logo mx-1'
                                            onClick={() => table.previousPage()}
                                            disabled={!table.getCanPreviousPage()}
                                        >
                                            {'<'}
                                        </button>
                                        <button className='btn btn-sm btn-tabi-logo mx-1'
                                            onClick={() => table.nextPage()}
                                            disabled={!table.getCanNextPage()}
                                        >
                                            {'>'}
                                        </button>
                                        <button className='btn btn-sm btn-tabi-logo mx-1'
                                            onClick={() => table.lastPage()}
                                            disabled={!table.getCanNextPage()}
                                        >
                                            {'>>'}
                                        </button>
                                    </div>

                                    <div className="col"></div>





                                </div>
                            </div>
                        </>}

                </>
            }

        </>

    )
}

export default CustomerTable