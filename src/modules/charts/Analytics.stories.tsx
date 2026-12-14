import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AnalyticsChart, chartTypes, type ChartKind } from "./index";
const data = [12, 19, 15, 21, 34, 28].map((sales, i) => ({
  day: i + 1,
  sales,
  orders: sales - 5 + (i % 2),
}));
const meta: Meta<{ kind: ChartKind }> = {
  title: "Components/Analytics",
  argTypes: { kind: { control: "select", options: chartTypes } },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Explorer: Story = {
  args: { kind: "composed" },
  render: ({ kind }: { kind: ChartKind }) => (
    <AnalyticsChart
      title="Продажи и заказы"
      kind={kind}
      data={data}
      category="day"
      series={{ sales: { label: "Продажи" }, orders: { label: "Заказы" } }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sales = canvas.getByRole("button", { name: "Продажи" });
    await expect(sales).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(sales);
    await expect(sales).toHaveAttribute("aria-pressed", "false");
  },
};
