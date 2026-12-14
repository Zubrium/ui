import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from "./label";
import { Stack } from "@/ui/layouts";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./select";

const meta = {
  id: "primitives-select",
  title: "Primitives/Forms/Select",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <Stack direction="column" gap="sm">
        <Label htmlFor="platform">Платформа</Label>
        <Select defaultValue="web">
          <SelectTrigger id="platform" aria-label="Платформа">
            <SelectValue placeholder="Выберите платформу" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Продукты</SelectLabel>
              <SelectItem value="web">Web</SelectItem>
              <SelectItem value="mobile">Mobile</SelectItem>
              <SelectItem value="desktop">Desktop</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Stack>
    </div>
  ),
};
