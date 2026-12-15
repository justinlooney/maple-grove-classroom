// Your own voice for "Teach me" lessons (optional).
//
// Record a lesson on the recorder page (Parents → Record Teach me lessons). It downloads one
// zip file. Unzip it into docs/audio/teach/, then paste the line it shows you below, e.g.
//     L14: {steps: [1, 2, 3, 4, 5], ext: 'm4a'},
// "steps" lists the steps you recorded; any step you skipped is read by the lesson narrator.
export const voices = {
};
export function voiceFor(id, step) {
  const v = voices[id];
  return v && v.steps.includes(step) ? 'audio/teach/' + id + '-' + step + '.' + v.ext : null;
}
