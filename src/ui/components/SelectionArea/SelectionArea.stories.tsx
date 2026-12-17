import { useState } from 'react'
import { SelectionArea, type NormalRect } from './index'
import landscape from '../../../stories/fixtures/landscape-640.jpeg'
export default { title: 'Components/SelectionArea' }
export const Image = {
  render: function Example() {
    const [rect, select] = useState<NormalRect>({ x: .2, y: .2, width: .3, height: .3 })
    return <SelectionArea label="Выбор области" value={rect} onChange={select} point={{ x: .8, y: .7 }}>
      <img src={landscape} alt="Пейзаж" draggable={false} />
    </SelectionArea>
  },
}
