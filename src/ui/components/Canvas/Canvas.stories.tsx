import { Canvas, type CanvasMode } from './index'
import still from '../../../stories/fixtures/still.svg'
export default { title: 'Components/Canvas' }
const story = (mode: CanvasMode) => ({
  render: () => (
    <Canvas mode={mode} label="Холст" image={still} background={mode === 'annotation' ? still : undefined} />
  ),
})
export const Drawing = story('drawing')
export const Whiteboard = story('whiteboard')
export const Annotation = story('annotation')
export const Signature = story('signature')
export const Diagram = story('diagram')
export const Composition = story('composition')
