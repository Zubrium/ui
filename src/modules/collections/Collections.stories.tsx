import { Sunrise, Sun, Sunset, Moon, FileText } from "lucide-react";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  PagedList,
  Carousel,
  Pagination,
  InfiniteScroll,
  VirtualList,
  type LoadPage,
} from "./index";
const meta: Meta<{
  visible: number;
  loop: boolean;
  vertical: boolean;
}> = { title: "Components/Collections" };
export default meta;
type Story = StoryObj<typeof meta>;
const items = Array.from({ length: 10000 }, (_, i) => "Документ № " + (i + 1));
const renderItem = (text: string) => (
  <div className="px-4 py-3 flex items-center gap-3 text-sm">
    <FileText size={17} className="text-muted-foreground" />
    {text}
  </div>
);
const getKey = (s: string) => s;
export const Slides: Story = {
  args: { visible: 1, loop: false, vertical: false },
  render: (args: { visible: number; loop: boolean; vertical: boolean }) => (
    <Carousel
      {...args}
      label="Периоды"
      slides={["Утро", "День", "Вечер", "Ночь"].map((s, i) => {
        const Icon = [Sunrise, Sun, Sunset, Moon][i];
        return (
          <div
            key={s}
            className="grid place-items-center content-center gap-3 h-56 bg-card text-3xl font-semibold"
          >
            <Icon
              size={56}
              strokeWidth={1.4}
              style={{ color: "var(--color-chart-" + (i + 1) + ")" }}
            />
            {s}
            <small className="text-sm font-normal">
              {["06:00", "12:00", "18:00", "00:00"][i]}
            </small>
          </div>
        );
      })}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Далее" }));
    await expect(
      canvas.getByRole("button", { name: "Слайд 2" }),
    ).toHaveAttribute("aria-pressed", "true");
  },
};
export const Pages = {
  render: function Example() {
    const [page, set] = useState(1);
    return <Pagination page={page} total={500} onPageChange={set} />;
  },
};
const loadPage: LoadPage<string> = async ({ mode, ...query }) => {
  if (mode !== "cursor") throw Error();
  const n = "cursor" in query ? Number(query.cursor ?? 0) : 0;
  return {
    mode: "cursor",
    items: items.slice(n, n + 12),
    nextCursor: n < 48 ? String(n + 12) : null,
    previousCursor: null,
  };
};
export const Infinite = {
  render: () => (
    <InfiniteScroll
      loadPage={loadPage}
      queryKey="items"
      getKey={getKey}
      renderItem={renderItem}
    />
  ),
};
export const Virtual = {
  render: () => (
    <VirtualList items={items} renderItem={renderItem} getKey={getKey} />
  ),
};

export const RemotePages = {
  render: function Example() {
    const [page, set] = useState(1);
    return (
      <PagedList
        page={page}
        pageSize={5}
        queryKey="results"
        getKey={getKey}
        renderItem={renderItem}
        onPageChange={set}
        loadPage={async () => ({
          mode: "page",
          total: items.length,
          items: items.slice((page - 1) * 5, page * 5),
          hasNext: page * 5 < items.length,
        })}
      />
    );
  },
};
