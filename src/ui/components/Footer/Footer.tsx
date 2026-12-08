import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Container } from '@/ui/layouts'
import { Separator } from '@/ui/primitives/separator'
import { FooterStyles } from './Footer.styles'

export interface FooterLink {
  label: string
  href: string
  external?: boolean
}

export interface FooterMenuSection {
  ariaLabel: string
  links: FooterLink[]
}

export interface FooterAction {
  label: string
  href: string
  external?: boolean
}

export interface FooterProps {
  brand: ReactNode
  description?: ReactNode
  menuSections?: FooterMenuSection[]
  action?: FooterAction
  infoLinks?: FooterLink[]
  copyright?: ReactNode
  secondary?: ReactNode
  renderLink?: (link: FooterLink) => ReactNode
}

function DefaultLink({ link }: { link: FooterLink }) {
  const external = link.external ?? /^https?:/.test(link.href)
  return (
    <a
      href={link.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer noopener' : undefined}
    >
      {link.label}
    </a>
  )
}

export function Footer({
  brand,
  description,
  menuSections = [],
  action,
  infoLinks = [],
  copyright,
  secondary,
  renderLink,
}: FooterProps) {
  const Link = renderLink ?? ((link: FooterLink) => <DefaultLink link={link} />)

  return (
    <FooterStyles data-part="footer">
      <Container as="div" data-part="container" innerDataPart="inner">
        <Separator data-part="separator" />
        <div data-part="top">
          <div data-part="brand">
            {brand}
            {description ? <p data-part="description">{description}</p> : null}
          </div>

          {menuSections.length > 0 ? (
            <div data-part="menuSections">
              {menuSections.map((section) => (
                <nav key={section.ariaLabel} aria-label={section.ariaLabel} data-part="menuSection">
                  <ul data-part="links">
                    {section.links.map((link) => (
                      <li key={`${link.href}-${link.label}`}>{Link(link)}</li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          ) : <span />}

          {action ? (
            <a
              data-part="action"
              href={action.href}
              target={(action.external ?? /^https?:/.test(action.href)) ? '_blank' : undefined}
              rel={(action.external ?? /^https?:/.test(action.href)) ? 'noreferrer noopener' : undefined}
            >
              <span>{action.label}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          ) : null}
        </div>
        <Separator data-part="separator" />
        <div data-part="bottom">
          {copyright ? <p data-part="copyright">{copyright}</p> : <span />}
          {infoLinks.length > 0 ? (
            <nav data-part="info" aria-label="Дополнительная информация">
              <ul data-part="infoLinks">
                {infoLinks.map((link) => (
                  <li key={`${link.href}-${link.label}`}>{Link(link)}</li>
                ))}
              </ul>
            </nav>
          ) : null}
          {secondary ? <div data-part="secondary">{secondary}</div> : <span />}
        </div>
      </Container>
    </FooterStyles>
  )
}
