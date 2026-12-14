import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Checkbox, CheckboxGroup } from "./checkbox";
import { Label } from "./label";

const meta = {
  title: "Primitives/Forms/Checkbox",
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <CheckboxGroup defaultValue={["design"]}>
      <div className="flex items-center gap-3">
        <Checkbox id="design" value="design" />
        <Label htmlFor="design">Дизайн</Label>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="frontend" value="frontend" />
        <Label htmlFor="frontend">Frontend</Label>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="docs" value="docs" />
        <Label htmlFor="docs">Документация</Label>
      </div>
    </CheckboxGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const frontend = canvas.getByRole("checkbox", { name: "Frontend" });
    await userEvent.click(frontend);
    await expect(frontend).toHaveAttribute("aria-checked", "true");
  },
};
