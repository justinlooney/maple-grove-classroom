// A quick oral or written correction at the board, separate from filed notebook work.
export function boardPractice(topic, week, weekday) {
 const pupil=['Jamie','Annie','Marcus','Ruth','Owen','Nora','Ben'][(week+weekday)%7];
 const thing=['shell','ruler','ticket','map','pencil','stamp','ribbon'][(week*2+weekday)%7];
 const sentence=pupil+' found the '+thing+'.';
 const tasks={
  'Complete sentences':['Which line could stand alone?','Beside the '+thing+'.',sentence,'The second line names someone and tells what that person did.'],
  'Proper nouns':['Choose the correctly capitalized line.',pupil+' lives in florida.',pupil+' lives in Florida.','Florida is the name of a particular state.'],
  'Action verbs':['Which word names what someone did in “'+sentence+'”?',thing,'found','Found tells what '+pupil+' did.'],
  'Subject and verb':['Finish the sentence: “The boxes of chalk ___ on the shelf.”','belongs','belong','Boxes is the subject. The words of chalk come between the subject and verb.'],
  'Quotation marks':['Which line puts only the speaker’s words inside quotation marks?', '“I found the '+thing+', said '+pupil+'.”','“I found the '+thing+',” said '+pupil+'.','The words said '+pupil+' tell who spoke.'],
  'Specific adjectives':['Which description lets a reader picture the surface?','a nice '+thing,'a scratched '+thing,'Scratched describes a mark you could see.'],
  'Pronoun reference':['In “'+pupil+' found a '+thing+' and put it away,” what does it stand for?',pupil,'the '+thing,'The object that was put away was the '+thing+'.'],
  'Verb tense':['Finish the line: “Yesterday '+pupil+' ___ the '+thing+' on the shelf.”','leaves','left','Yesterday places the action in the past.'],
  'Combining sentences':['Choose the word that gives a reason: “'+pupil+' kept the '+thing+' ___ it was a gift.”','until','because','The gift explains why the item was kept.'],
  'Possessive nouns':['Which phrase names the '+thing+' belonging to one teacher?','the teachers '+thing,'the teacher’s '+thing,'One teacher owns it, so the apostrophe goes before the s.'],
  'Precise prepositions':['Which word locates the '+thing+' in “The '+thing+' lay beneath the bench”?','lay','beneath','Beneath locates the object in relation to the bench.'],
  'Commas in a series':['Which list clearly separates its three supplies?', 'Bring paper string and tape.', 'Bring paper, string, and tape.','The commas mark where one item ends and the next begins.'],
  'Conjunctions':['Connect the contrast: “The box was light, ___ the lid was hard to lift.”','so','but','But marks the surprise in the second part.'],
  'Compound subjects':['Which verb fits “'+pupil+' and the teacher ___ turns reading”?','takes','take','Two people joined by and take a plural verb.'],
  'Adverbs':['In “'+pupil+' carefully packed the '+thing+',” which word tells how?', 'packed','carefully','Carefully describes the way the packing was done.'],
  'Contractions':['Choose the contraction for “they are bringing the '+thing+'.”','Their bringing the '+thing+'.','They’re bringing the '+thing+'.','The apostrophe in they’re marks the missing a in are.'],
  'Pronouns as subjects':['Which sentence uses a subject pronoun?',pupil+' and me carried the box.',pupil+' and I carried the box.','Try the sentence with one person: I carried the box.'],
  'Editing punctuation':['Which ending fits a direct question?','Where did '+pupil+' leave the '+thing+'.','Where did '+pupil+' leave the '+thing+'?','The speaker is asking where, so the sentence ends with a question mark.']
 };
 const [q,wrong,right,hint]=tasks[topic];
 return {q, choices:(week+weekday)%2?[right,wrong]:[wrong,right],answer:right,hint};
}
