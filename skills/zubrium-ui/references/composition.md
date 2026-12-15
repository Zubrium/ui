# Composition examples

## Page introduction

~~~tsx
import { Section, Stack } from '@zubrium/ui/layouts'
import { Heading, Text, ButtonLink } from '@zubrium/ui/primitives'

<Section minHeight="viewport" headerOffset="header">
  <Stack direction="column" gap="lg">
    <Text variant="label">Workspace</Text>
    <Heading as="h1" size="display">Project overview</Heading>
    <Text variant="lead" color="muted">Choose a project to continue.</Text>
    <Stack direction="row" gap="sm" wrap>
      <ButtonLink render={<a href="/projects" />}>View projects</ButtonLink>
    </Stack>
  </Stack>
</Section>
~~~

## Responsive content

~~~tsx
import { Grid, Stack } from '@zubrium/ui/layouts'
import { Card, CardHeader, CardTitle, CardContent } from '@zubrium/ui/primitives'

<Grid columns={{ base: 1, sm: 2, lg: 3 }} gap="md">
  <Card><CardHeader><CardTitle>Overview</CardTitle></CardHeader>
    <CardContent>Project details</CardContent>
  </Card>
  <Card><CardHeader><CardTitle>Activity</CardTitle></CardHeader>
    <CardContent>Recent changes</CardContent>
  </Card>
</Grid>
~~~

## Dialog

~~~tsx
import { Overlay } from '@zubrium/ui/components'
import { Button, Text } from '@zubrium/ui/primitives'

<Overlay mode="dialog" title="Project settings"
  trigger={<Button variant="outline">Settings</Button>}>
  <Text>Manage project settings here.</Text>
</Overlay>
~~~

## Decorative layers

Use `Anchor isolate` as the containing block. Place decorative content in
`Position position="absolute" inset="none" localLayer="background" clip
pointerEvents="none" aria-hidden="true" inert`. Place content in a sibling
`Position position="relative" localLayer="content"`. Keep controls in the
content layer. Local layers stay within the isolated anchor.
