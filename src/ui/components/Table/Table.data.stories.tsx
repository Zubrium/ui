import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/ui/primitives/actions/button";
import { Checkbox } from "@/ui/primitives/forms/checkbox";
import { Table } from "./index";
import { Menu } from "../Menu";
import type { ColumnDef } from "@tanstack/react-table";
const { Trigger: DropdownMenuTrigger, Content: DropdownMenuContent, Item: DropdownMenuItem, Label: DropdownMenuLabel, Separator: DropdownMenuSeparator } = Menu;

type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

const data: Payment[] = [
  {
    id: "m5gr84i9",
    amount: 316,
    status: "success",
    email: "ken99@example.com",
  },
  {
    id: "3u1reuv4",
    amount: 242,
    status: "success",
    email: "Abe45@example.com",
  },
  {
    id: "derv1ws0",
    amount: 837,
    status: "processing",
    email: "Monserrat44@example.com",
  },
  {
    id: "5kma53ae",
    amount: 874,
    status: "success",
    email: "Silas22@example.com",
  },
  {
    id: "bhqecj4p",
    amount: 721,
    status: "failed",
    email: "carmella@example.com",
  },
  { id: "abc123", amount: 120, status: "pending", email: "alex@example.com" },
  { id: "def456", amount: 560, status: "success", email: "maria@example.com" },
];

const columns: ColumnDef<Payment>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="inline-flex items-center gap-2">
        <span className="sr-only">Выбор строк</span>
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={
            table.getIsSomePageRowsSelected() &&
            !table.getIsAllPageRowsSelected()
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Выбрать все"
        />
      </div>
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label={`Выбрать строку ${row.original.email}`}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "status",
    header: "Статус",
    cell: ({ row }) => (
      <div className="capitalize">{row.getValue("status")}</div>
    ),
  },
  {
    accessorKey: "email",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Email <ArrowUpDown className="size-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="lowercase">{row.getValue("email")}</div>,
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-right">Сумма</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      const formatted = new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "USD",
      }).format(amount);
      return <div className="text-right font-medium">{formatted}</div>;
    },
  },
  {
    id: "actions",
    enableHiding: false,
    header: () => <span className="sr-only">Действия</span>,
    cell: ({ row }) => (
      <Menu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" className="size-8 p-0" />}
        >
          <span className="sr-only">Открыть меню</span>
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Действия</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => navigator.clipboard.writeText(row.original.id)}
          >
            Копировать ID платежа
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Посмотреть клиента</DropdownMenuItem>
          <DropdownMenuItem>Посмотреть детали</DropdownMenuItem>
        </DropdownMenuContent>
      </Menu>
    ),
  },
];

const meta = {
  title: "Components/Table",
  component: Table,
  parameters: { layout: "padded" },
} satisfies Meta<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export default meta;
type Story = StoryObj<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const Data: Story = {
  render: () => (
    <Table mode="data"
      columns={columns}
      data={data}
      searchColumn="email"
      searchPlaceholder="Фильтр по email..."
    />
  ),
};

export const WithoutSelection: Story = {
  render: () => {
    const simple: ColumnDef<Payment>[] = [
      { accessorKey: "email", header: "Email" },
      { accessorKey: "status", header: "Статус" },
      { accessorKey: "amount", header: "Сумма" },
    ];
    return (
      <Table mode="data"
        columns={simple}
        data={data}
        showColumnVisibility={false}
        pageSize={5}
      />
    );
  },
};
