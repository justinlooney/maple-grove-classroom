// Rotating notebook prompts for the second reading question, matched to the kind of text.
// The rotation avoids repeats within a week and cycles through every prompt across the year.
const P = (q, rubric, model) => ({q, rubric, model});
const story = [
  P('Write a question about today’s selection. Answer it with evidence, or name the evidence you still need.', 'Ask a real question and connect it to a specific detail.', 'Quote a short phrase or point to a specific action. Explain why it answers the question or leaves room for another interpretation.'),
  P('Find a word or phrase you were not sure about. What clues in the nearby sentences help you figure out its meaning?', 'Name the word, quote a nearby clue and give a meaning that fits.', 'Copy the word, quote the clue around it, then give a meaning and test it by rereading the sentence with your meaning in place.'),
  P('What does a character want in today’s reading, and what gets in the way? Point to the moment that shows it.', 'Name the want, the obstacle and a detail that shows each.', 'Name the character and the goal, then quote or point to the action or words that show the goal and the problem.'),
  P('How does the setting shape what happens or how a character feels? Use one detail from the text.', 'Connect a setting detail to an event or feeling.', 'Name a place or time detail from the text and explain what it causes or how it changes a character’s mood.'),
  P('Choose a sentence where the author’s word choice creates a feeling or a picture. Quote it and name the feeling.', 'Quote exact words and explain the effect of one word choice.', 'Copy the sentence, underline the strongest word in your notebook and explain the feeling or picture it creates.'),
  P('Summarize today’s reading in two sentences: what happened, and why it matters.', 'Keep to the most important events and say why they matter.', 'Sentence one tells the key events in order. Sentence two explains why they matter to the character or the story.'),
  P('Predict what will happen next. Give one clue from the text that supports your prediction.', 'Make a prediction that a text clue could support.', 'State the prediction, quote or point to the clue, and explain how the clue leads to your prediction.'),
  P('Who is telling this part of the story? How might it change if another character told it?', 'Identify the narrator and imagine one specific change.', 'Name who is narrating, then describe one detail another character would notice, leave out or feel differently about.'),
  P('What lesson or big idea might the author be building? Point to one detail that hints at it.', 'State an idea in a full sentence and support it with a detail.', 'Write the idea as a sentence, not one word, and explain how an event or character choice points toward it.'),
  P('Describe a picture you made in your mind while reading. Which words helped you see it?', 'Describe the mental picture and quote the words behind it.', 'Describe what you pictured, then quote two or three words from the text that built that picture.'),
  P('What caused an important event in today’s reading, and what was its effect?', 'Link a cause to an effect with text evidence.', 'Name the event, point to what caused it and explain what happened because of it.'),
  P('Connect today’s reading to an earlier chapter or another story you know. How is it alike or different?', 'Make a specific comparison with a detail from each.', 'Name both texts, give one detail from each and explain what the comparison shows.')
];
const poetry = [
  P('Choose a line that sounds good read aloud. What sound pattern do you hear (rhyme, repetition, rhythm), and how does it help the poem?', 'Quote the line and name a sound pattern and its effect.', 'Copy the line, name the pattern and explain how it adds to the mood or meaning.'),
  P('Which image in the poem is easiest to picture? Quote it and describe what you see.', 'Quote an image and describe it in your own words.', 'Copy the image and describe the picture it makes, adding what it makes you feel.'),
  P('Who is the speaker of the poem, and how do they feel about the subject? Point to the words that show it.', 'Describe the speaker’s feeling with a quoted clue.', 'Name the speaker if you can, state the feeling and quote the words that show it.'),
  P('Why might the poet have chosen this title? Connect the title to a line in the poem.', 'Connect the title to a specific line.', 'Repeat the title, quote a line it connects to and explain the connection.'),
  P('Write a question about today’s poem. Answer it with evidence, or name the evidence you still need.', 'Ask a real question and connect it to a specific line.', 'Quote a short phrase and explain why it answers the question or leaves room for another reading.'),
  P('Find a word in the poem that is unfamiliar or used in a surprising way. What do you think it means here?', 'Name the word, quote its line and give a meaning that fits.', 'Copy the word and its line, then explain what it means in this poem.'),
  P('Does the mood of the poem change? Point to the line where it shifts, or explain how it stays the same.', 'Describe the mood and locate a shift or a steady detail.', 'Name the mood at the start and end, and quote the line where it changes or holds.'),
  P('Compare the two texts this week. What does one help you notice about the other?', 'Use a detail from each text.', 'Name both texts, give one detail from each and explain what reading them together shows.')
];
const informational = [
  P('What is the main idea of today’s text? Give two details that support it.', 'State the main idea and two supporting details.', 'Write the main idea as a sentence, then list two details in your own words that support it.'),
  P('Why did the author write this text: to inform, explain, persuade or describe? What clues tell you?', 'Name a purpose and give a clue from the text.', 'Name the purpose and point to the words, structure or facts that reveal it.'),
  P('How is the text organized: in order, cause and effect, compare and contrast, or problem and solution? Show how you know.', 'Name the structure and point to signal words or sections.', 'Name the structure and quote signal words such as because, first or however.'),
  P('Find a word that belongs to this subject. What does it mean, and how did the text help you understand it?', 'Define the word using a clue from the text.', 'Copy the word, quote the clue and write a meaning in your own words.'),
  P('Write a question about today’s text. Answer it with evidence, or name the evidence you still need.', 'Ask a real question and connect it to a specific detail.', 'Point to a fact or sentence and explain why it answers the question or what is still missing.'),
  P('What does a heading, picture, chart or caption add that the paragraphs do not? If there is none, what visual would help?', 'Explain what a text feature adds or would add.', 'Name the feature and explain the information or understanding it gives a reader.'),
  P('Which fact surprised you most? Explain why, and say what you still wonder.', 'Quote or paraphrase a fact, explain the surprise and ask a follow-up.', 'Name the fact accurately, explain why it surprised you and write one question you could research.'),
  P('Compare the two texts this week. Where do they agree, and what does one include that the other leaves out?', 'Use a detail from each text.', 'Name both texts, give a shared point and one difference, with a detail from each.')
];
const kind = genre => /poetry/i.test(genre) ? poetry : /informational/i.test(genre) ? informational : story;
export function readingPrompt(week, weekday, genre) {
  const list = kind(genre);
  let i = (week * 5 + weekday) % list.length;
  // The last prompt in the poetry and informational lists compares two texts, so save it for later in the week.
  if (list !== story && i === list.length - 1 && weekday === 0) i = 0;
  return list[i];
}
