import { EventReplay } from './index'
import landscape from '../../../stories/fixtures/landscape-640.jpeg'
export default { title: 'Components/EventReplay' }
export const Session = {
  render: () => <EventReplay duration={4000} frames={[{ at: 0, src: landscape, alt: 'Пейзаж' }]}
    events={[{ at: 0, kind: 'move', x: .2, y: .3 }, { at: 1000, kind: 'click', x: .6, y: .5 },
      { at: 2000, kind: 'scroll', x: 0, y: .5 }, { at: 3000, kind: 'move', x: .8, y: .7 }]} />,
}
