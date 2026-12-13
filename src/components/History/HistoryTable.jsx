import { useReactTable, getCoreRowModel, flexRender, getPaginationRowModel, getFilteredRowModel } from '@tanstack/react-table'
import Loading from '../LoadingScreens/Loading.jsx'
import { tableDefaults } from '../../util/emptyValues'


// A searchable list, a page at a time. Give columns an accessor that returns '' rather
// than nothing, or the search skips the column.
//   rows       - null while loading
//   onRowClick - makes the rows clickable
const HistoryTable = ({ title, rows, columns, empty, onRowClick }) => {

  const table = useReactTable({
    ...tableDefaults,
    data: rows ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: 'includesString',
    // reloading after something is changed shouldn't jump back to page 1
    autoResetPageIndex: false,
    initialState: { pagination: { pageSize: 20 } },
  });

  if (!rows) return <Loading />;
  if (rows.length < 1) return <h3 className="text-center noticaText">{empty}</h3>;

  return (
    <div className="form-background mb-5 mx-auto">
      <h2 className="text-center noticaText">{title}</h2>

      <div className="row mb-3 g-3">
        <div className="col-auto ms-auto">
          <input className="form-control" aria-label={`Search ${title}`} placeholder="Search..."
            onChange={e => { table.setGlobalFilter(String(e.target.value)); table.setPageIndex(0); }} />
        </div>
      </div>

      <div className="table-responsive">
        <table className={`table table-striped ${onRowClick ? 'table-hover tabi-hover' : 'align-middle'}`}>
          <thead>
            {table.getHeaderGroups().map(group =>
              <tr key={group.id}>
                {group.headers.map(header =>
                  <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}
              </tr>)}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row =>
              <tr key={row.id} onClick={onRowClick && (() => onRowClick(row.original))}>
                {row.getVisibleCells().map(cell =>
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}
              </tr>)}
          </tbody>
        </table>
      </div>

      <div className="text-center">
        <button type="button" className="btn btn-sm btn-tabi-logo mx-1" aria-label="Previous page" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>{'<'}</button>
        <span className="mx-2">Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span>
        <button type="button" className="btn btn-sm btn-tabi-logo mx-1" aria-label="Next page" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>{'>'}</button>
      </div>
    </div>
  )
}

export default HistoryTable
