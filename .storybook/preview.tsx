import type { Decorator, Preview } from '@storybook/react-vite'
import { useLayoutEffect, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import '../src/styles/index.css'
import './preview.css'

function StoryTheme({ theme, palette, children }: { theme: string; palette: string; children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.dataset.palette = palette
    root.classList.toggle('dark', theme === 'dark')
  }, [theme, palette])

  return children
}

const withProviders: Decorator = (Story, context) => {
  return (
    <StoryTheme theme={context.globals.theme ?? 'light'} palette={context.globals.palette ?? 'neutral'}>
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    </StoryTheme>
  )
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Светлый или тёмный режим',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    palette: {
      description: 'Палитра компонентов',
      toolbar: {
        title: 'Palette',
        icon: 'paintbrush',
        items: [
          { value: 'neutral', title: 'Neutral' },
          { value: 'onix', title: 'ONIX' },
          { value: 'custom', title: 'Custom tokens' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    palette: 'neutral',
    viewport: { value: 'desktop', isRotated: false },
  },
  decorators: [withProviders],
  parameters: {
    layout: 'padded',
    options: {
      storySort: { method: 'alphabetical', order: ['Foundations', 'Primitives', ['Actions', 'Forms', 'Navigation', 'Overlays', 'Feedback', 'Display'], 'Components', 'Layouts'] },
    },
    backgrounds: { disable: true },
    controls: { expanded: true },
    viewport: {
      options: {
        mobile: { name: 'Mobile', styles: { width: '375px', height: '812px' }, type: 'mobile' },
        tablet: { name: 'Tablet', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
        desktop: { name: 'Desktop', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
      },
    },
  },
}

export default preview
