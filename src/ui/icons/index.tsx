'use client'

import { forwardRef, type ReactNode, type SVGProps } from 'react'
import { symbolNames, symbolPaths } from './paths'

export type SymbolName = (typeof symbolNames)[keyof typeof symbolNames]
export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  variant?: 'filled' | 'outline'
  size?: number | string
}
export type IconComponent = (props: IconProps) => ReactNode

export const Icon = forwardRef<SVGSVGElement, IconProps & { name: SymbolName }>(function Icon(
  { name, size = 24, variant = 'filled', className, children,
    'aria-hidden': ariaHidden, ...props }, ref,
) {
  const labelled = Boolean(props['aria-label'] || props['aria-labelledby'] || children)
  return (
    <svg ref={ref} viewBox="0 -960 960 960" width={size} height={size} fill="currentColor"
      focusable="false" aria-hidden={ariaHidden ?? (labelled ? undefined : true)}
      className={['ui-icon', className].filter(Boolean).join(' ')} {...props}>
      {children}
      {symbolPaths[name][variant].map((path, index) => <path key={index} d={path} />)}
    </svg>
  )
})

function createIcon(name: SymbolName, vertical = false): IconComponent {
  const Component = forwardRef<SVGSVGElement, IconProps>(function MaterialSymbol(props, ref) {
    if (vertical) {
      return <Icon {...props} name={name} ref={ref} style={{ ...props.style, rotate: '90deg' }} />
    }
    return <Icon {...props} name={name} ref={ref} />
  })
  Component.displayName = name
  return Component
}

// Named Material Symbols
export const ArrowDown = createIcon('arrow_downward')
export const ArrowUp = createIcon('arrow_upward')
export const ArrowUpDown = createIcon('swap_vert')
export const ArrowUpRight = createIcon('north_east')
export const Bold = createIcon('format_bold')
export const Brush = createIcon('brush')
export const Calculator = createIcon('calculate')
export const Calendar = createIcon('calendar_today')
export const CalendarDays = createIcon('calendar_month')
export const Camera = createIcon('photo_camera')
export const ChartNoAxesCombined = createIcon('query_stats')
export const Check = createIcon('check')
export const CheckIcon = createIcon('check')
export const ChevronDown = createIcon('keyboard_arrow_down')
export const ChevronDownIcon = createIcon('keyboard_arrow_down')
export const ChevronLeft = createIcon('chevron_left')
export const ChevronRight = createIcon('chevron_right')
export const ChevronRightIcon = createIcon('chevron_right')
export const ChevronUpIcon = createIcon('keyboard_arrow_up')
export const Circle = createIcon('circle')
export const CircleIcon = createIcon('circle')
export const CloudUpload = createIcon('cloud_upload')
export const CreditCard = createIcon('credit_card')
export const Crop = createIcon('crop')
export const Download = createIcon('download')
export const Ellipsis = createIcon('more_horiz')
export const Eraser = createIcon('ink_eraser')
export const ExternalLink = createIcon('open_in_new')
export const File = createIcon('draft')
export const FileText = createIcon('description')
export const FlipHorizontal2 = createIcon('flip')
export const FlipVertical2 = createIcon('flip', true)
export const Folder = createIcon('folder')
export const Grid2x2 = createIcon('grid_view')
export const GripVertical = createIcon('drag_indicator')
export const Hand = createIcon('pan_tool')
export const Home = createIcon('home')
export const Image = createIcon('image')
export const ImageIcon = createIcon('image')
export const ImageOff = createIcon('hide_image')
export const Images = createIcon('photo_library')
export const Inbox = createIcon('inbox')
export const Italic = createIcon('format_italic')
export const Layers = createIcon('layers')
export const Layers3 = createIcon('layers')
export const Link = createIcon('link')
export const Link2 = createIcon('link')
export const LoaderCircleIcon = createIcon('progress_activity')
export const Mic = createIcon('mic')
export const Minus = createIcon('remove')
export const MinusIcon = createIcon('remove')
export const Monitor = createIcon('monitor')
export const Moon = createIcon('dark_mode')
export const MoreHorizontal = createIcon('more_horiz')
export const MoreHorizontalIcon = createIcon('more_horiz')
export const MousePointer2 = createIcon('near_me')
export const Music2 = createIcon('music_note')
export const PanelLeftIcon = createIcon('side_navigation')
export const Paperclip = createIcon('attach_file')
export const Pause = createIcon('pause')
export const PictureInPicture2 = createIcon('picture_in_picture_alt')
export const PipetteIcon = createIcon('colorize')
export const Play = createIcon('play_arrow')
export const Plus = createIcon('add')
export const Redo2 = createIcon('redo')
export const RotateCcw = createIcon('rotate_left')
export const RotateCw = createIcon('rotate_right')
export const Scan = createIcon('crop_free')
export const Search = createIcon('search')
export const SearchIcon = createIcon('search')
export const Settings = createIcon('settings')
export const ShoppingBag = createIcon('shopping_bag')
export const SkipBack = createIcon('skip_previous')
export const SkipForward = createIcon('skip_next')
export const SlidersHorizontal = createIcon('tune')
export const Smile = createIcon('sentiment_satisfied')
export const Square = createIcon('crop_square')
export const SquareArrowOutUpRight = createIcon('open_in_new')
export const Sun = createIcon('light_mode')
export const Sunrise = createIcon('wb_sunny')
export const Sunset = createIcon('wb_twilight')
export const Trash2 = createIcon('delete')
export const Type = createIcon('title')
export const Undo2 = createIcon('undo')
export const User = createIcon('person')
export const Video = createIcon('videocam')
export const Volume2 = createIcon('volume_up')
export const VolumeX = createIcon('volume_off')
export const Waypoints = createIcon('polyline')
export const Wrench = createIcon('build')
export const X = createIcon('close')
export const XIcon = createIcon('close')
