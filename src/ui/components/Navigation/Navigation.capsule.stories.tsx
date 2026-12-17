import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import type { ComponentType } from "react";
import { Home, Layers3, ShoppingBag, Wrench } from "@/ui/icons";
import { Navigation, type NavigationItem as Item } from "./index";
import type { Props as CapsuleProps } from "./Capsule";

const items: Item[] = [
  { id: "about", title: "О нас", to: "/about", icon: Home },
  { id: "services", title: "Услуги", to: "/services", icon: Wrench },
  {
    id: "catalog",
    title: "Прототипы и мерч",
    to: "/catalog",
    icon: ShoppingBag,
  },
  { id: "digital", title: "Цифровые продукты", to: "/digital", icon: Layers3 },
];

const itemsWithDisabled: Item[] = [
  ...items.slice(0, 2),
  { ...items[2], disabled: true },
  items[3],
];

const meta = {
  title: "Components/Navigation",
  component: Navigation as ComponentType<CapsuleProps>,
  parameters: { layout: "fullscreen" },
  args: {
    items,
    activeId: "catalog",
    preset: "desktop",
    collapsed: false,
    open: false,
    stacked: false,
  },
  argTypes: {
    preset: { control: "radio", options: ["desktop", "compact", "mobile"] },
    activeId: {
      control: "radio",
      options: ["about", "services", "catalog", "digital", null],
    },
    onToggle: { action: "toggle" },
    onNavigate: { action: "navigate" },
    onHoverChange: { action: "hoverChange" },
  },
} satisfies Meta<CapsuleProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ padding: 24, minHeight: 180 }}>
      <Navigation {...args} />
    </div>
  ),
};

export const DesktopExpanded: Story = {
  args: { preset: "desktop", collapsed: false, open: false, stacked: false },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 140 }}>
      <Navigation {...args} />
    </div>
  ),
};

export const DesktopHoverState: Story = {
  name: "Compact / Hovered Item",
  args: { preset: "compact", hoveredId: "services", activeId: "catalog" },
  render: (args) => (
    <div style={{ padding: 'clamp(12px, 2vw, 24px)', minHeight: 140 }}>
      <p
        style={{
          margin: "0 0 12px",
          color: "var(--color-text-muted)",
          fontSize: 'var(--type-compact)',
        }}
      >
        Состояние hover/focus: подпись раскрывается у наведённого пункта.
      </p>
      <Navigation {...args} />
    </div>
  ),
};

export const CompactCollapsedClosed: Story = {
  name: "Compact / Collapsed Closed",
  args: { preset: "compact", collapsed: true, open: false, stacked: false },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 140 }}>
      <Navigation {...args} />
    </div>
  ),
};

export const CompactCollapsedOpen: Story = {
  name: "Compact / Collapsed Open",
  args: { preset: "compact", collapsed: true, open: true, stacked: false },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 140 }}>
      <Navigation {...args} />
    </div>
  ),
};

export const MobileStackedOpen: Story = {
  name: "Mobile / Stacked Open",
  args: {
    preset: "mobile",
    collapsed: true,
    open: true,
    stacked: true,
    activeId: "about",
  },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 360 }}>
      <Navigation {...args} />
    </div>
  ),
};

export const MobileStackedClosed: Story = {
  name: "Mobile / Stacked Closed",
  args: {
    preset: "mobile",
    collapsed: true,
    open: false,
    stacked: true,
    activeId: "about",
  },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 160 }}>
      <Navigation {...args} />
    </div>
  ),
};

export const MobileStackedLastSelected: Story = {
  args: { preset: "mobile", collapsed: true, open: true, stacked: true, activeId: "digital" },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 360 }}><Navigation {...args} /></div>
  ),
};

export const DisabledItem: Story = {
  args: { preset: "desktop", items: itemsWithDisabled, activeId: "about" },
  render: (args) => (
    <div style={{ padding: 24, minHeight: 140 }}>
      <p
        style={{
          margin: "0 0 12px",
          color: "var(--color-text-muted)",
          fontSize: 'var(--type-compact)',
        }}
      >
        Третий пункт отключён (disabled).
      </p>
      <Navigation {...args} />
    </div>
  ),
};

export const Interactive: Story = {
  name: "Interactive / Animations",
  args: { preset: "compact", collapsed: true, activeId: "catalog" },
  render: (args) => {
    function Demo() {
      const [open, setOpen] = useState(false);
      const [hoveredId, setHoveredId] = useState<string | null>(null);
      const [activeId, setActiveId] = useState<string | null>("catalog");
      return (
        <div style={{ padding: 24, minHeight: 180 }}>
          <p
            style={{
              margin: "0 0 12px",
              color: "var(--color-text-muted)",
              fontSize: 'var(--type-compact)',
            }}
          >
            Интерактивный пример: клик по бургеру, hover по пунктам, выбор
            активного пункта.
          </p>
          <Navigation
            {...args}
            open={open}
            hoveredId={hoveredId}
            activeId={activeId}
            onToggle={() => setOpen((v) => !v)}
            onHoverChange={setHoveredId}
            onNavigate={(item) => setActiveId(item.id)}
          />
        </div>
      );
    }
    return <Demo />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Открыть меню" }));
    const about = canvas.getByRole("link", { name: "О нас" });
    await new Promise((resolve) => setTimeout(resolve, 450));
    await expect(about).toBeVisible();
    await userEvent.click(about);
    await expect(about).toHaveAttribute("aria-current", "page");
  },
};

export const InteractiveMobile: Story = {
  name: "Interactive / Mobile Stacked",
  args: { preset: "mobile", collapsed: true, stacked: true, activeId: "about" },
  render: (args) => {
    function Demo() {
      const [open, setOpen] = useState(false);
      const [activeId, setActiveId] = useState<string | null>("about");
      return (
        <div style={{ padding: 24, minHeight: 360 }}>
          <p
            style={{
              margin: "0 0 12px",
              color: "var(--color-text-muted)",
              fontSize: 'var(--type-compact)',
            }}
          >
            Мобильный сценарий: открытие/закрытие бургер-меню, выбор пункта.
          </p>
          <Navigation
            {...args}
            open={open}
            activeId={activeId}
            onToggle={() => setOpen((v) => !v)}
            onNavigate={(item) => {
              setActiveId(item.id);
              setOpen(false);
            }}
          />
        </div>
      );
    }
    return <Demo />;
  },
};

export const DisabledItemState: Story = {
  args: { items: itemsWithDisabled, activeId: 'services', preset: 'desktop', collapsed: false, open: false, stacked: false },

  render: args => (<div
    style={{
      padding: 24,
      minHeight: 180
    }}>
    <Navigation {...args} />
  </div>)
};
