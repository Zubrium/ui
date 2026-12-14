import type { ComponentProps } from 'react'
import {
  Table as SemanticTable,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './semantic'
import { DataTable, type DataTableProps } from './data'
import { omitProps } from '../shared/omit'

export type TableMode = 'semantic' | 'data'
export type TableProps<TData = unknown, TValue = unknown> =
  | ({ mode?: 'semantic' } & ComponentProps<typeof SemanticTable>)
  | ({ mode: 'data' } & DataTableProps<TData, TValue>)

function TableRoot<TData = unknown, TValue = unknown>(props: TableProps<TData, TValue>) {
  if ('mode' in props && props.mode === 'data') return <DataTable {...props} />
  const tableProps = omitProps(props as { mode?: 'semantic' } & ComponentProps<typeof SemanticTable>, ['mode'])
  return <SemanticTable {...tableProps} />
}

const Table = Object.assign(TableRoot, {
  Body: TableBody,
  Caption: TableCaption,
  Cell: TableCell,
  Footer: TableFooter,
  Head: TableHead,
  Header: TableHeader,
  Row: TableRow,
})

export { Table }
