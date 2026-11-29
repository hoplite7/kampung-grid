// The 10 beats of the demo, and what Blocky says at each one.
// Plain words only: a judge who has never seen the app should follow the story.

export interface Beat {
  id: string
  label: string
  caption: string
  mood: 'happy' | 'worried' | 'cheer'
}

export const BEATS: Beat[] = [
  { id: 'start-evening', label: 'Start evening', caption: "It's a normal evening in Block 123. Every neighbour who needs help is already known, so we're ready.", mood: 'happy' },
  { id: 'cyberattack', label: 'Cyberattack', caption: 'A cyberattack has cut the power. Lifts have stopped. Kampung Grid ranks who needs a knock first.', mood: 'worried' },
  { id: 'voice-note', label: 'Voice note arrives', caption: "Mei Ling sends a voice note: Mdm Tan isn't opening her door. Claude turns it into a clear alert.", mood: 'worried' },
  { id: 'assign-helper', label: 'Assign helper', caption: 'Aziz lives two floors below and knows CPR. He gets clear steps in Malay. Her details unlock only for him.', mood: 'happy' },
  { id: 'network-down', label: 'Network down', caption: 'Mobile data just went down. No problem: tasks switch to plain SMS, so every helper still gets them.', mood: 'worried' },
  { id: 'fake-report', label: 'Fake report + rumour', caption: 'Someone sends a fake emergency and a rumour starts. The trust check stops both before anyone is sent the wrong way.', mood: 'worried' },
  { id: 'block-125', label: 'Block 125 in trouble', caption: 'Block 125 has no helper home tonight. Officials send responders where the gap is biggest.', mood: 'worried' },
  { id: 'scdf-arrives', label: 'SCDF arrives', caption: 'SCDF arrives to a one-page brief: who is not reached yet, and who still needs action.', mood: 'happy' },
  { id: 'mdm-tan-reached', label: 'Mdm Tan reached', caption: 'Aziz reached Mdm Tan. No one in the block gets forgotten.', mood: 'cheer' },
  { id: 'after-action', label: 'After-action report', caption: 'Afterwards, the block learns where it was weakest and what to fix before next time.', mood: 'happy' },
]

export function storyStep(done: string[]): { index: number; beat: Beat | null } {
  let index = -1
  BEATS.forEach((b, i) => {
    if (done.includes(b.id)) index = i
  })
  return { index, beat: index >= 0 ? BEATS[index] : null }
}
