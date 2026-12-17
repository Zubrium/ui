import { useState } from 'react'
import { BlockList, type EditableBlock } from './index'
import { Input } from '../../primitives/forms/input'
export default { title: 'Components/BlockList' }
export const Editor = {
  render: function Example() {
    const [blocks, setBlocks] = useState<EditableBlock<string>[]>([{ id: 'first', data: 'Задание' }])
    return <BlockList value={blocks} onChange={setBlocks} create={() => ''} render={(block, update) =>
      <Input aria-label="Текст блока" value={block.data} onChange={e => update(e.target.value)} />} />
  },
}
