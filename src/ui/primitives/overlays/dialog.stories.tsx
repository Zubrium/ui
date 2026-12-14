import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../actions/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Input } from "../forms/input";
import { Label } from "../forms/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../forms/select";
import { Stack } from "@/ui/layouts";

const meta = {
  id: "primitives-dialog",
  title: "Primitives/Overlays/Dialog",
  component: Dialog,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger render={<Button variant="outline" />}>
        Открыть диалог
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Настройки проекта</DialogTitle>
          <DialogDescription>
            Измените параметры и сохраните результат.
          </DialogDescription>
        </DialogHeader>
        <Stack direction="column" gap="md">
          <Stack direction="column" gap="sm">
            <Label htmlFor="project-name">Название</Label>
            <Input id="project-name" defaultValue="ONIX UI Kit" />
          </Stack>
        </Stack>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Отмена
          </DialogClose>
          <DialogClose render={<Button />}>Сохранить</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const WithSelect: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Открыть настройки
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Настройки проекта</DialogTitle>
          <DialogDescription>
            Выберите, кто сможет открыть проект.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="dialog-access">Доступ</Label>
          <Select
            defaultValue="team"
            items={{ team: "Только команда", link: "По ссылке" }}
          >
            <SelectTrigger id="dialog-access">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="team">Только команда</SelectItem>
              <SelectItem value="link">По ссылке</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <DialogClose render={<Button />}>Готово</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      canvas.getByRole("button", { name: "Открыть настройки" }),
    );
    const dialog = page.getByRole("dialog", { name: "Настройки проекта" });
    await expect(dialog).toHaveAttribute("data-open", "");
    const access = page.getByRole("combobox", { name: "Доступ" });
    await userEvent.click(access);
    await page.findByRole("option", { name: "По ссылке" });
    await userEvent.keyboard("{End}{Enter}");
    await waitFor(() => expect(access).toHaveTextContent("По ссылке"));
    await userEvent.click(page.getByRole("button", { name: "Готово" }));
    await expect(dialog).not.toHaveAttribute("data-open");
  },
};
