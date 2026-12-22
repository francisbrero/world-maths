import { ChoiceQuestion } from './ChoiceQuestion'
import { EstimateQuestion } from './EstimateQuestion'
import { FillQuestion } from './FillQuestion'
import { OrderQuestion } from './OrderQuestion'
import { TapQuestion } from './TapQuestion'
import type { QuestionViewProps } from './types'
import './questions.css'

/**
 * The answer area of the challenge step, for any question type. Keyed by question id, so a
 * new question starts with a fresh shuffle, slider or input.
 */
export function QuestionInput(props: QuestionViewProps) {
  const { question } = props
  const key = question.id
  switch (question.type) {
    case 'order':
      return <OrderQuestion key={key} {...props} question={question} />
    case 'estimate':
      return <EstimateQuestion key={key} {...props} question={question} />
    case 'fill':
      return <FillQuestion key={key} {...props} question={question} />
    case 'tap':
      return <TapQuestion key={key} {...props} question={question} />
    default:
      return <ChoiceQuestion key={key} {...props} question={question} />
  }
}
