import type { ComponentProps } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/ui/primitives/navigation/tabs'
import { NavPanel, getNavPanelPresetSizes, type Props as CapsuleProps, type Item } from './Capsule'
import {
  Sidebar,
  SidebarProvider,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from './SidebarSurface'

type SidebarProps = ComponentProps<typeof Sidebar>
export type NavigationProps =
  | (CapsuleProps & { presentation?: 'capsule' })
  | (SidebarProps & { presentation: 'sidebar' })

function NavigationRoot(props: NavigationProps) {
  const { presentation = 'capsule', ...rest } = props
  if (presentation === 'sidebar') return <Sidebar {...(rest as SidebarProps)} />
  return <NavPanel {...(rest as CapsuleProps)} />
}

const Navigation = Object.assign(NavigationRoot, {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Provider: SidebarProvider,
  Sidebar,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Group: SidebarGroup,
  GroupAction: SidebarGroupAction,
  GroupContent: SidebarGroupContent,
  GroupLabel: SidebarGroupLabel,
  Header: SidebarHeader,
  Input: SidebarInput,
  Inset: SidebarInset,
  Menu: SidebarMenu,
  MenuAction: SidebarMenuAction,
  MenuBadge: SidebarMenuBadge,
  MenuButton: SidebarMenuButton,
  MenuItem: SidebarMenuItem,
  MenuSkeleton: SidebarMenuSkeleton,
  MenuSub: SidebarMenuSub,
  MenuSubButton: SidebarMenuSubButton,
  MenuSubItem: SidebarMenuSubItem,
  Rail: SidebarRail,
  Separator: SidebarSeparator,
  Trigger: SidebarTrigger,
  useSidebar,
  getNavPanelPresetSizes,
})

export { Navigation, getNavPanelPresetSizes, type Item as NavigationItem }
export { Tabs, TabsList, TabsTrigger, TabsContent, type TabsProps } from '@/ui/primitives/navigation/tabs'
