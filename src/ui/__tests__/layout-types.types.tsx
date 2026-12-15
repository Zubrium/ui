import { createRef } from 'react'
import { Anchor, Grid, Position, Stack } from '@/ui/layouts'

export function checkLayoutTypes() {
  const link = createRef<HTMLAnchorElement>()
  const button = createRef<HTMLButtonElement>()
  void <Anchor as="section" aria-label="Область" isolate />
  void <Position as="a" href="/page" ref={link} localLayer="foreground" />
  void <Position as="button" ref={button} type="button" layer="popover" />
  void <Grid columns={{ base: 1, md: 2, xl: 4 }} />
  void <Stack direction={{ base: 'column', sm: 'row' }} gap={{ base: 'sm', lg: 'xl' }} />
  // @ts-expect-error Local and global layers cannot be combined.
  void <Position layer="modal" localLayer="content" />
  // @ts-expect-error A responsive value requires a base.
  void <Grid columns={{ md: 2 }} />
  // @ts-expect-error Only supported column counts are accepted.
  void <Grid columns={{ base: 5 }} />
  // @ts-expect-error Anchor renders a button, whose props do not include href.
  void <Anchor as="button" href="/page" />
}
