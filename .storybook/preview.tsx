import type { Decorator, Preview } from "@storybook/react-vite";
import { useLayoutEffect, type ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { materialAccents } from "../src/styles/theme";
import { accentNames } from "../src/ui/accentNames";
import "../src/styles/index.css";
import "@fontsource-variable/geist";
import "./preview.css";

function StoryTheme({
  theme,
  palette,
  material,
  accent,
  density,
  typeface,
  children,
}: {
  theme: string;
  palette: string;
  material: string;
  accent: string;
  density: string;
  typeface: string;
  children: ReactNode;
}) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.typeface = typeface;
    root.dataset.density = density;
    root.dataset.material = material;
    root.dataset.accent = accent;
    root.dataset.theme = theme;
    root.dataset.palette = palette;
    root.classList.toggle("dark", theme === "dark");
  }, [theme, palette, material, accent, density, typeface]);

  return children;
}

const withProviders: Decorator = (Story, context) => {
  return (
    <StoryTheme
      typeface={context.globals.typeface ?? "onest"}
      density={context.globals.density ?? "comfortable"}
      material={context.globals.material ?? "soft"}
      accent={context.globals.accent ?? "auto"}
      theme={context.globals.theme ?? "light"}
      palette={context.globals.palette ?? "neutral"}
    >
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    </StoryTheme>
  );
};

const preview: Preview = {
  globalTypes: {
    typeface: {
      description: "Шрифт интерфейса",
      toolbar: {
        title: "Шрифт",
        icon: "paragraph",
        dynamicTitle: true,
        items: [
          { value: "onest", title: "Onest" },
          { value: "geist", title: "Geist" },
          { value: "system", title: "Системный" },
        ],
      },
    },
    density: {
      description: "Плотность интерфейса",
      toolbar: {
        title: "Плотность",
        icon: "listordered",
        dynamicTitle: true,
        items: [
          { value: "compact", title: "Компактно" },
          { value: "comfortable", title: "Комфортно" },
          { value: "spacious", title: "Свободно" },
        ],
      },
    },
    material: {
      description: "Материал выбранных элементов",
      toolbar: {
        title: "Материал",
        icon: "contrast",
        dynamicTitle: true,
        items: [
          { value: "soft", title: "Софт-тач" },
          { value: "tinted", title: "Цветной софт-тач" },
        ],
      },
    },
    accent: {
      description: "Акцент выбранных элементов",
      toolbar: {
        title: "Акцент",
        icon: "paintbrush",
        dynamicTitle: true,
        items: materialAccents.map((value) => ({
          value,
          title: accentNames[value],
        })),
      },
    },
    theme: {
      description: "Светлый или тёмный режим",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    palette: {
      description: "Палитра компонентов",
      toolbar: {
        title: "Palette",
        icon: "paintbrush",
        items: [
          { value: "neutral", title: "Neutral" },
          { value: "onix", title: "ONIX" },
          { value: "custom", title: "Custom tokens" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    density: "comfortable",
    material: "soft",
    accent: "auto",
    theme: "light",
    palette: "neutral",
    viewport: { value: "desktop", isRotated: false },
  },
  tags: ["test"],
  decorators: [withProviders],
  parameters: {
    a11y: { test: "error" },
    layout: "padded",
    options: {
      storySort: {
        method: "alphabetical",
        order: [
          "Foundations",
          "Primitives",
          ["Actions", "Forms", "Navigation", "Overlays", "Feedback", "Display"],
          "Components",
          "Layouts",
        ],
      },
    },
    backgrounds: { disable: true },
    controls: { expanded: true },
    viewport: {
      options: {
        mobile: {
          name: "Mobile",
          styles: { width: "375px", height: "812px" },
          type: "mobile",
        },
        tablet: {
          name: "Tablet",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
        desktop: {
          name: "Desktop",
          styles: { width: "1440px", height: "900px" },
          type: "desktop",
        },
      },
    },
  },
};

export default preview;
