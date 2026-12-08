import styled from 'styled-components'
import { BREAKPOINTS } from '@/styles/breakpoints'

export const FooterStyles = styled.footer`
& {
  margin-top: auto;
  padding-block: var(--space-2xl) var(--space-lg);
  background: color-mix(in srgb, var(--surface-raised) 72%, transparent);
}
& [data-part=inner] { display: flex; flex-direction: column; gap: var(--space-lg); }
& [data-part=separator] { background: var(--onix-hero-divider); }
& [data-part=top] { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) auto; align-items: center; gap: var(--space-xl); padding-block: var(--space-md); }
& [data-part=brand] { display: flex; align-items: center; gap: var(--space-md); --footer-logo-height: var(--space-xl); }
& [data-part=brand] p, & [data-part=bottom] p { margin: 0; }
& [data-part=description] { color: var(--color-text-muted); font-size: var(--font-size-caption); line-height: var(--line-height-body); }
& [data-part=menuSections] { display: flex; flex-wrap: wrap; gap: var(--space-md) var(--space-xl); }
& [data-part=links], & [data-part=infoLinks] { display: flex; flex-wrap: wrap; gap: var(--space-md) var(--space-lg); margin: 0; padding: 0; list-style: none; }
& [data-part=links] a, & [data-part=action], & [data-part=infoLinks] a, & [data-part=secondary] a { color: var(--onix-hero-text-primary); text-decoration: none; transition: color var(--duration-fast) var(--ease-out); }
& [data-part=links] a:hover, & [data-part=action]:hover, & [data-part=infoLinks] a:hover, & [data-part=secondary] a:hover { color: var(--color-accent-hover); }
& [data-part=action] { display: inline-flex; align-items: center; gap: var(--space-sm); font-weight: 600; white-space: nowrap; justify-self: end; }
& [data-part=action] svg { width: var(--font-size-title); height: var(--font-size-title); }
& [data-part=bottom] { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--space-md); color: var(--color-text-muted); font-size: var(--font-size-caption); }
& [data-part=copyright] { margin: 0; }
& [data-part=info] { justify-self: center; }
& [data-part=infoLinks] { gap: var(--space-sm) var(--space-md); }
& [data-part=secondary] { justify-self: end; }
& [data-part=links] a:focus-visible, & [data-part=action]:focus-visible, & [data-part=infoLinks] a:focus-visible, & [data-part=secondary] a:focus-visible { border-radius: var(--radius-sm); outline: var(--border-width) solid var(--color-focus); outline-offset: var(--space-xs); }
@media (max-width: ${BREAKPOINTS.lg}) {
  & [data-part=top] { grid-template-columns: 1fr auto; }
  & [data-part=menuSections] { grid-row: 2; grid-column: 1 / -1; }
  & [data-part=action] { grid-column: 2; grid-row: 1; }
  & [data-part=bottom] { grid-template-columns: 1fr; align-items: flex-start; }
  & [data-part=info], & [data-part=secondary] { justify-self: start; }
}
@media (max-width: ${BREAKPOINTS.sm}) {
  & { padding-block: var(--space-xl) var(--space-md); }
  & [data-part=top] { grid-template-columns: 1fr; gap: var(--space-lg); }
  & [data-part=menuSections], & [data-part=action] { grid-column: auto; grid-row: auto; justify-self: start; }
  & [data-part=links] { gap: var(--space-sm) var(--space-lg); }
}
`
