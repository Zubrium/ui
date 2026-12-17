import { css, styled } from 'styled-components'

/* Keep the original box metrics for the animated capsule. */
const capsuleSurface = css`
  & {
    border: var(--border-width) solid transparent;
    background-color: var(--surface);
    background-image: var(--nav-stroke);
    box-shadow: var(--nav-shadow-panel);
    corner-shape: var(--ui-corner-shape);
  }
  &[data-corner="round"] {
    corner-shape: round;
  }
  &[data-corner="smooth"] {
    background-clip: padding-box;
  }
`

/** Desktop capsule and the mobile burger anchor. */
export const NavPanelSurface = styled.div`
  ${capsuleSurface}
`

/** Mobile dropdown panel (fixed, stacked items). */
export const NavPanelDropdown = styled.div`
  ${capsuleSurface}
`
