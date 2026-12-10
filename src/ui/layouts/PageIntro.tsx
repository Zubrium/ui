import { PageIntroStyles } from './PageIntro.styles'
import { Badge } from '@/ui/primitives/display/badge'

export interface PageIntroProps {
  eyebrow: string
  title: string
  description: string
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: PageIntroProps) {
  return (
    <PageIntroStyles data-part="intro">
      <div data-part="heading">
        <Badge variant="outline">{eyebrow}</Badge>
        <h1>{title}</h1>
      </div>
      <p>{description}</p>
    </PageIntroStyles>
  )
}
