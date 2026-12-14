import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ImageEditor, imageRecipe } from "./index";
import still from "../demo/still.svg";
const meta = { title: "Media/ImageEditor" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Edit: Story = {
  render: () => (
    <ImageEditor src={still} initial={imageRecipe(800, 450, "Закат")} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const undo = canvas.getByRole("button", { name: "Отменить" });
    await userEvent.click(canvas.getByRole("button", { name: "Повернуть" }));
    await expect(undo).toBeEnabled();
    await userEvent.click(undo);
    await expect(undo).toBeDisabled();
  },
};
