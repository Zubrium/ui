'use client'

import * as React from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  type RowSelectionState,
  type OnChangeFn,
} from '@tanstack/react-table'
import { ChevronDownIcon } from 'lucide-react'
import { Button } from '@/ui/primitives/actions/button'
import { Input } from '@/ui/primitives/forms/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/primitives/display/table'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/ui/primitives/overlays/dropdown-menu'
import { cn } from '@/lib/utils'

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  /** Column id used by the quick search input. */
  searchColumn?: string
  searchPlaceholder?: string
  /** Show column visibility toggle. */
  showColumnVisibility?: boolean
  /** Show pagination controls. */
  showPagination?: boolean
  pageSize?: number
  className?: string
  emptyText?: string
  onRowSelectionChange?: (rows: TData[]) => void
}

function DataTable<TData, TValue>({
  columns,
  data,
  searchColumn,
  searchPlaceholder = 'Фильтр...',
  showColumnVisibility = true,
  showPagination = true,
  pageSize = 10,
  className,
  emptyText = 'Нет данных.',
  onRowSelectionChange,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})

  const handleRowSelectionChange: OnChangeFn<RowSelectionState> = (updater) => {
    setRowSelection((prev) => (typeof updater === 'function' ? updater(prev) : updater))
  }

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table API is intentionally non-memoizable
  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: handleRowSelectionChange,
    state: { sorting, columnFilters, columnVisibility, rowSelection },
    initialState: { pagination: { pageSize } },
  })

  React.useEffect(() => {
    if (!onRowSelectionChange) return
    onRowSelectionChange(table.getFilteredSelectedRowModel().rows.map((r) => r.original))
  }, [rowSelection, onRowSelectionChange, table])

  const searchCol = searchColumn ? table.getColumn(searchColumn) : null

  return (
    <div className={cn('w-full min-w-0', className)} data-slot="data-table">
      {(searchCol || showColumnVisibility) && (
        <div className="flex flex-wrap items-center gap-3 py-4">
          {searchCol ? (
            <Input
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={(searchCol.getFilterValue() as string) ?? ''}
              onChange={(event) => searchCol.setFilterValue(event.target.value)}
              className="min-w-40 max-w-sm flex-1"
            />
          ) : <div />}
          {showColumnVisibility ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" className="ml-auto" />}>
                Колонки <ChevronDownIcon className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      )}
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}
                  aria-sort={header.column.getIsSorted() === 'asc' ? 'ascending' :
                    header.column.getIsSorted() === 'desc' ? 'descending' : undefined}
                >
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={Math.max(1, table.getVisibleLeafColumns().length)} className="h-24 text-center">
                {emptyText}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {showPagination ? (
        <div className="flex flex-wrap items-center justify-end gap-2 py-4">
          <div role="status" className="min-w-40 flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} из {table.getFilteredRowModel().rows.length} строк выбрано.
          </div>
          <div className="space-x-2">
            <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
              Назад
            </Button>
            <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              Далее
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export { DataTable }
export type { ColumnDef } from '@tanstack/react-table'
