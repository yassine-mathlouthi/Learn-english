export const settings = {
  countdown: 3,
  practicePace: 30,
}
export const tracks = [
  { id: 'dusk-pass', name: 'Dusk Pass', landscape: '/dusk.png' },
]
export type Prompt = { text: string; hint?: string; answers?: string[] }
export type Mode = 'speed' | 'english'
type PhraseSet = {
  id: string
  name: string
  paceWpm: number
  phrases: number
  prompts: Prompt[]
}

const sentences = [
  'The road ahead was clear, and the city lights were fading in the distance.',
  'We need to reach an agreement before the end of the week.',
  'Despite the heavy traffic, she managed to arrive on time.',
  'Could you clarify what you meant by that last remark?',
  'I rarely get a chance to catch up with old friends these days.',
  'Our proposal takes the latest customer feedback into account.',
  'The sooner we leave, the more time we can spend by the lake.',
  'A reliable estimate depends on the quality of the available data.',
  'It took me a while to get used to working from home.',
  'The unexpected delay gave us an opportunity to reconsider our approach.',
  'Had I known about the strike, I would have booked an earlier flight.',
  'Please let me know whether the revised schedule suits you.',
  'Finding a reasonable balance between cost and quality can be challenging.',
  'We came across a quiet cafe just around the corner from the station.',
  'Unless we address the underlying issue, the problem will persist.',
  'The deadline is flexible, provided that we keep the client informed.',
  'Although the apartment was small, it had a magnificent view.',
  'Several colleagues volunteered to take responsibility for the transition.',
  'Looking back, I wish I had taken their advice more seriously.',
  'The findings are consistent with what we observed last year.',
]
function blank(text: string, hint: string, ...answers: string[]): Prompt {
  return { text, hint, answers }
}
export const modes: Record<Mode, PhraseSet> = {
  speed: {
    id: 'everyday-speed-v1',
    name: 'Speed Race',
    paceWpm: 40,
    phrases: 3,
    prompts: sentences.map((text) => ({ text })),
  },
  english: {
    id: 'everyday-english-v1',
    name: 'English Race',
    paceWpm: 18,
    phrases: 8,
    prompts: [
      blank(
        'We need to _ a decision by Friday.',
        'A common verb beginning with m.',
        'make',
      ),
      blank(
        'The meeting was _ until next week.',
        'Delayed to a later date.',
        'postponed',
        'rescheduled',
        'put off',
        'deferred',
      ),
      blank(
        'She is looking forward _ joining the team.',
        'A two-letter preposition.',
        'to',
      ),
      blank(
        'Please keep me _ of any changes.',
        'Aware of new developments.',
        'informed',
        'notified',
        'advised',
        'apprised',
      ),
      blank(
        'The results fell _ of our expectations.',
        'Below the required level.',
        'short',
      ),
      blank(
        'We should take the weather into _.',
        'Consider it when planning.',
        'account',
        'consideration',
      ),
      blank(
        'I ran _ an old friend at the station.',
        'Met by chance.',
        'into',
        'across',
      ),
      blank(
        'The company aims to _ costs by ten percent.',
        'Make smaller.',
        'reduce',
        'cut',
        'lower',
        'decrease',
        'trim',
      ),
      blank(
        'Her explanation was clear and _.',
        'Brief but complete.',
        'concise',
        'succinct',
        'to the point',
      ),
      blank(
        'The new policy will come into _ in May.',
        'Become legally active.',
        'effect',
        'force',
      ),
      blank(
        'You can borrow my car as _ as you drive carefully.',
        'On condition that.',
        'long',
      ),
      blank('We are running _ of time.', 'Almost none left.', 'out', 'short'),
      blank(
        'Could you _ on your proposal?',
        'Explain in more detail.',
        'elaborate',
        'expand',
      ),
      blank(
        'The issue has yet to be _.',
        'Brought to a solution.',
        'resolved',
        'settled',
        'solved',
        'fixed',
      ),
      blank(
        'I would rather walk _ wait for a bus.',
        'Compare two preferences.',
        'than',
      ),
      blank(
        'The report sheds _ on recent trends.',
        'Makes them easier to understand.',
        'light',
      ),
      blank('They turned _ the offer.', 'Refused it.', 'down'),
      blank(
        'We must comply _ safety regulations.',
        'Preposition after comply.',
        'with',
      ),
      blank(
        'The project is still on _ despite the setback.',
        'Progressing as planned.',
        'track',
        'schedule',
        'course',
      ),
      blank(
        'I was under the _ that you had already left.',
        'A belief that may be wrong.',
        'impression',
        'assumption',
      ),
    ],
  },
}
