import { useState } from 'react'
import { Steps } from './index'
import { RatingScale } from '../Questions'
export default { title: 'Components/Steps' }
export const Study = {
  render: function Example() {
    const [current, setCurrent] = useState('task')
    const [rating, rate] = useState<number>()
    const [done, finish] = useState(false)
    return <><Steps current={current} onChange={setCurrent} onComplete={() => finish(true)} steps={[
      { id: 'task', label: 'Задание', content: <p>Найдите нужный раздел.</p> },
      { id: 'rating', label: 'Оценка', validate: () => !!rating,
        content: <RatingScale label="Удобство" value={rating} onChange={rate} /> },
    ]} />{done && <p role="status">Завершено</p>}</>
  },
}
