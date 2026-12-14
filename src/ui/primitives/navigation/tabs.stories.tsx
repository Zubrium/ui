import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../display/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

const meta = {
  id: "primitives-tabs",
  title: "Primitives/Navigation/Tabs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="overview" style={{ maxWidth: 560 }}>
      <TabsList>
        <TabsTrigger value="overview">Обзор</TabsTrigger>
        <TabsTrigger value="tokens">Токены</TabsTrigger>
        <TabsTrigger value="components">Компоненты</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <Card>
          <CardHeader>
            <CardTitle>Обзор</CardTitle>
            <CardDescription>Базовая информация о UI kit.</CardDescription>
          </CardHeader>
          <CardContent>
            Переключайте режим и палитру в панели Storybook.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="tokens">
        <Card>
          <CardHeader>
            <CardTitle>Токены</CardTitle>
            <CardDescription>
              Отступы используют шкалу 4, 8, 16, 24 и 40 пикселей.
            </CardDescription>
          </CardHeader>
          <CardContent>Цвет и типографику задаёт файл tokens.css.</CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="components">
        <Card>
          <CardHeader>
            <CardTitle>Компоненты</CardTitle>
            <CardDescription>
              Откройте нужную группу в каталоге.
            </CardDescription>
          </CardHeader>
          <CardContent>
            Dialog, Select, Tabs, Tooltip, Toast, Table, Skeleton и другие.
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Токены" }));
    await expect(
      canvas.getByText("Цвет и типографику задаёт файл tokens.css."),
    ).toBeVisible();
  },
};
