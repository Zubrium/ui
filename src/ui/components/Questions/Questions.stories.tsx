import { useState } from 'react'
import { ChoiceCards, RatingScale, SusQuestions } from './index'

export default { title: 'Components/Questions' }
export const Form = {
  render: function Example() {
    const [choices, choose] = useState<string[]>([])
    const [rating, rate] = useState<number>()
    const [sus, setSus] = useState<(number | undefined)[]>([])
    return <div className="ui-question-list">
      <ChoiceCards label="Что помогло?" options={[{ value: 'search', label: 'Поиск' }, { value: 'menu', label: 'Меню' }]}
        value={choices} onChange={choose} multiple />
      <RatingScale label="Насколько удобно?" max={10} value={rating} onChange={rate}
        lowLabel="Сложно" highLabel="Легко" required />
      <SusQuestions value={sus} onChange={setSus} />
    </div>
  },
}
