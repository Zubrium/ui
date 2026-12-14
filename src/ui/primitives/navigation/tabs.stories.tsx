import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";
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
    const indicator = canvasElement.querySelector<HTMLElement>(
      '[data-slot="tabs-indicator"]',
    )!;
    await userEvent.click(canvas.getByRole("tab", { name: "Токены" }));
    await expect(
      canvas.getByText("Цвет и типографику задаёт файл tokens.css."),
    ).toBeVisible();
    await waitFor(() => expect(indicator.dataset.ready).toBe("true"));
    const selected = canvas
      .getByRole("tab", { name: "Токены" })
      .getBoundingClientRect();
    await waitFor(() =>
      expect(
        Math.abs(indicator.getBoundingClientRect().left - selected.left),
      ).toBeLessThan(1),
    );
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{ArrowLeft}");
    const overview = canvas.getByRole("tab", { name: "Токены" });
    await waitFor(() =>
      expect(
        Math.abs(
          indicator.getBoundingClientRect().left -
            overview.getBoundingClientRect().left,
        ),
      ).toBeLessThan(1),
    );
  },
};

export const VerticalRtl: Story = {
  render: () => (
    <Tabs defaultValue="one" dir="rtl" orientation="vertical">
      <TabsList>
        <TabsTrigger value="one">الأول</TabsTrigger>
        <TabsTrigger value="two">الثاني</TabsTrigger>
      </TabsList>
      <TabsContent value="one">الأول</TabsContent>
      <TabsContent value="two">الثاني</TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const indicator = canvasElement.querySelector<HTMLElement>(
      '[data-slot="tabs-indicator"]',
    )!;
    const second = canvas.getByRole("tab", { name: "الثاني" });
    await userEvent.click(second);
    await waitFor(() => expect(indicator.dataset.ready).toBe("true"));
    await waitFor(() =>
      expect(
        Math.abs(
          indicator.getBoundingClientRect().top -
            second.getBoundingClientRect().top,
        ),
      ).toBeLessThan(1),
    );
  },
};

export const ControlledSelection: Story = {
  render: function Controlled() {
    const [value, setValue] = useState("one");
    return (
      <>
        <button onClick={() => setValue("three")}>Перейти к разделу 3</button>
        <Tabs value={value} onValueChange={setValue}>
          <TabsList>
            <TabsTrigger value="one">Раздел 1</TabsTrigger>
            <TabsTrigger value="two">Раздел 2</TabsTrigger>
            <TabsTrigger value="three">Раздел 3</TabsTrigger>
          </TabsList>
          <TabsContent value="one">Первый</TabsContent>
          <TabsContent value="two">Второй</TabsContent>
          <TabsContent value="three">Третий</TabsContent>
        </Tabs>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const indicator = canvasElement.querySelector<HTMLElement>(
      '[data-slot="tabs-indicator"]',
    )!;
    await userEvent.click(
      canvas.getByRole("button", { name: "Перейти к разделу 3" }),
    );
    const selected = canvas.getByRole("tab", { name: "Раздел 3" });
    await waitFor(() =>
      expect(selected).toHaveAttribute("aria-selected", "true"),
    );
    await waitFor(() =>
      expect(
        Math.abs(
          indicator.getBoundingClientRect().left -
            selected.getBoundingClientRect().left,
        ),
      ).toBeLessThan(1),
    );
  },
};
