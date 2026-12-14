import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { Button } from "../actions/button";
import { Label } from "./label";
import { Switch } from "./switch";

function Demo() {
  const [submitted, setSubmitted] = useState<boolean | null>(null);

  return (
    <form
      className="grid justify-items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).has("notifications"));
      }}
    >
      <div className="flex items-center gap-3">
        <Switch
          id="project-notifications"
          name="notifications"
          defaultChecked
        />
        <Label htmlFor="project-notifications">Уведомления о проекте</Label>
      </div>
      <Button type="submit">Сохранить</Button>
      {submitted !== null && (
        <output className="text-sm">
          {submitted ? "Уведомления включены." : "Уведомления выключены."}
        </output>
      )}
    </form>
  );
}

const meta = {
  title: "Primitives/Forms/Switch",
  component: Switch,
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("switch", { name: "Уведомления о проекте" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Сохранить" }));
    await expect(canvas.getByText("Уведомления выключены.")).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, checked: true, "aria-label": "Уведомления включены" },
};
