// How the app treats a field nobody has filled in

export const isBlank = value => value === null || value === undefined || String(value).trim() === '';

// Spread into useReactTable: empty cells show a dash, and a column stays searchable
// even when its first row happens to be empty
export const tableDefaults = {
    defaultColumn: {
        cell: info => isBlank(info.getValue()) ? '—' : info.getValue(),
    },
    getColumnCanGlobalFilter: () => true,
};
