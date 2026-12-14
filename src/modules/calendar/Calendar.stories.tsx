import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Calendar, Scheduler, type Appointment } from "./index";
const meta = { title: "Components/Planning" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {
  render: function Example() {
    const [date, set] = useState<Date>();
    return <Calendar expandable mode="single" selected={date} onSelect={set} />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "На весь экран" });
    await userEvent.click(trigger);
    const dialog = page.getByRole("dialog", { name: "Календарь" });
    await expect(dialog).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Свернуть" }));
    await expect(dialog).not.toHaveAttribute("open");
    await expect(trigger).toHaveFocus();
  },
};
export const Schedule: Story = {
  render: function Example() {
    const [events, set] = useState<Appointment[]>([
      {
        id: "1",
        title: "Презентация",
        start: "2026-12-14T09:00:00Z",
        end: "2026-12-14T10:00:00Z",
        allDay: false,
        zone: "Europe/Moscow",
      },
    ]);
    return (
      <Scheduler
        events={events}
        initialDate="2026-12-14"
        zone="Europe/Moscow"
        onEdit={({ action, event, originalStart, scope }) => {
          const row = events.find((e) => e.id === event.id);
          if (row?.rule && scope === "occurrence" && originalStart) {
            const next = events.map((e) =>
              e === row
                ? { ...row, exclude: [...(row.exclude ?? []), originalStart] }
                : e,
            );
            set(
              action === "delete"
                ? next
                : [
                    ...next,
                    { ...event, id: crypto.randomUUID(), rule: undefined },
                  ],
            );
          } else
            set([
              ...events.filter((e) => e.id !== event.id),
              ...(action === "save" ? [event] : []),
            ]);
        }}
      />
    );
  },
};
