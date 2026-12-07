// Publisher-hosted supplementary readings. The classroom exercises below are original.
const grammarPdf = 'https://www.mheducation.com/unitas/school/explore/sites/california/samples/wonders/wonders-grammar-reproducibles-grade-5.pdf';
const writingPdf = 'https://www.coreknowledge.org/wp-content/uploads/2017/01/CKLA_G5U2_Early-American-Civilizations_AB.pdf';
const grammarPage = page => grammarPdf + '#page=' + (page + 8);
const writingPage = page => writingPdf + '#page=' + (page + 6);

// Each skill has a printed page, a demonstration, an oral challenge, and a check.
const grammarTopics = {
 'Complete sentences':[21,22,'Read “Under the shelf.” You can picture a place, but you are still waiting to hear what happened. Add “A marble bounced” and read the whole line again.','Finish “Beside the open window” in two different ways. Give each version someone or something doing an action.','Point to who or what your sentence is about, then to the words that tell what happened.'],
 'Proper nouns':[26,28,'Write “a school” and “Maple Grove School.” One names a kind of place. The other points to one particular school. In “our school in Lakeview,” only the city needs a capital.','Make two pairs like river and Indian River. Read just the specific names to your partner.','Underline the exact name. Check each important word in a name with several parts.'],
 'Action verbs':[51,52,'Start with “The bird went past the fence.” Change went to glided, then darted. Use your hand to show the movement each word suggests.','Write two sentences about one movement. Change only the action verb. Which one gives the reader a clearer picture?','Box the word that tells the action. Say who or what performs it.'],
 'Subject and verb':[52,53,'Put a line under bell in “The bell rings.” Change bell to bells. Read “The bells ring.” The subject changed from one to more than one, so the present-tense verb changed too.','Try “The stack of cards slips.” Now make stack plural. Which word tells you whether the verb should change?','Cover any phrase between the subject and verb. Read those two parts together.'],
 'Quotation marks':[83,84,'Write: Nora said, “Hold the string.” Touch each word Nora actually spoke. The comma separates the speaker’s words from the introduction. The period belongs inside the closing quotation mark.','Imagine a partner saying one short instruction. Say it out loud, then add a speaker tag and write it as dialogue.','Read aloud just what falls inside the quotation marks. Check that the speaker tag stays outside.'],
 'Specific adjectives':[111,112,'Compare “a nice pencil” with “a stubby pencil.” Show its length with your fingers. Stubby gives a reader a detail that nice leaves out.','Describe a classroom object without naming it. Choose two adjectives about its shape, texture, size, or color and let a partner guess.','Draw an arrow from each adjective to its noun. Decide which detail helps the most.'],
 'Pronoun reference':[76,77,'Suppose “The ribbon caught on the hinge. It tore.” Which item tore? Try “The ribbon tore as it caught on the hinge.” Using the name settles the question.','Tell a two-sentence story with two possible owners of a pencil. Replace a confusing pronoun with a name.','For each pronoun, find the noun it points to. Ask whether another noun could fit.'],
 'Verb tense':[56,57,'Write “I hold the compass today.” Yesterday I held it. Tomorrow I will hold it. Point to the word or words that tell time in each version.','Retell one classroom action as if it happened yesterday. Then turn it into a prediction for tomorrow.','Circle the time clue. Check every verb against the time you chose.'],
 'Combining sentences':[16,17,'Read “We stopped. The path was flooded.” Tell which event explains the other. Join them: “We stopped because the path was flooded.”','Make a cause-and-effect pair with two slips of paper. Try because in the middle and Because at the beginning. Read both versions.','Explain what caused what. Check the comma if your sentence opens with the because clause.'],
 'Possessive nouns':[41,42,'Put one book on a desk. Write “the reader’s book.” Put books by two readers and write “the readers’ books.” Ask where the apostrophe went and how many people own the books.','Use “the cover of the notebook” and “the desks of the pupils.” Rewrite each phrase so the owner comes first.','Name the owner and count the owners before you place the apostrophe.'],
 'Precise prepositions':[46,47,'Lay a pencil across a card. Move it beneath the card. The objects are the same. Across and beneath tell your partner two different relationships.','Give a partner directions for placing a paper clip relative to a notebook. Try to make the result repeatable without pointing.','Circle the location word and underline the whole phrase that answers “where?”'],
 'Commas in a series':[8,9,'Make piles labeled paper, string, and tape. In “We used paper, string, and tape,” each spoken pause separates one item from the next.','Write one sentence with three pieces of equipment. Then change it to two items and decide which commas can go.','Count the items. If one item has two words, keep those words together.'],
 'Conjunctions':[11,12,'Compare “The ruler is long, and it is light” with “The ruler is long, but it fits in my bag.” The first adds a fact. The second sets up a contrast.','Choose two true statements about an object. Join them with and. Then change one statement so that but makes better sense.','Read the ideas separately. Say whether the joining word adds, contrasts, or offers a choice.'],
 'Compound subjects':[7,53,'Read “Nora carries the poster” and “Ruth carries the poster.” Point to the shared action. Write “Nora and Ruth carry the poster.”','Put two names on the left of your page. Write an action both people do. Join the names and make the verb agree.','Cover one name and then uncover it. Read your verb with both names again.'],
 'Adverbs':[126,127,'“The door closed” gives an action. In “The door closed slowly,” slowly tells how. Tap your desk softly, then twice. Softly tells how, and twice tells how often.','Choose one action a partner can mime. Give it two different adverbs and describe how the movement changes.','Draw an arrow from your adverb to the word it describes. Explain the information it adds.'],
 'Contractions':[63,87,'Write we are on one card and we’re on another. Cross out the missing a. The apostrophe marks the place where the missing letter would go.','Write I am, she will, and they are on separate lines. Write each contraction, then expand it again to check.','Read your sentence with the two full words. Check the apostrophe against the letters you omitted.'],
 'Pronouns as subjects':[81,82,'Read “Ben and I counted.” Cover “Ben and.” You would still say “I counted.” Now compare “She thanked Ben and me.” After thanked, me works alone too.','Write one sentence where you and a partner do an action. Then write one where someone thanks both of you. Try the cover-up test.','Ask who is doing the action. Check whether the pronoun works when it stands alone.'],
 'Editing punctuation':[1,3,'Read “Where is the chart?” Now read “I wonder where the chart is.” The first asks a question directly. The second tells what the speaker wonders. Read the endings differently.','Write a direct question about this week’s story. Retell it as a statement beginning “I wonder.”','Read the whole line before choosing its end mark. A question word alone cannot decide it.']
};

const grammarDays = [
 ['Repair a first draft','Find a short line from the weekly reader. Change it to try today’s rule. Write the original and your version underneath.'],
 ['Teach your desk partner','Make a pair of examples about the reader. Leave one unfinished, then explain how you would fix it.'],
 ['Compare two versions','Write two versions of a sentence about the scene. Mark the precise change and explain what it does.'],
 ['Edit a classmate’s copy','Invent a sentence about the reader that has one mistake in today’s skill. Show the repair on the next line.'],
 ['Write without the model','Close the example. Write a fresh sentence about the weekly passage. Explain your choice to an absent classmate.']
];

// A different assignment brief for each week's established writing form.
const writingBriefs = [
 'Remember the moment you first heard the bus pull away or pencils rattle. Pick the sound you would put in the opening line.',
 'Help a new student use Nora’s map to find the water crossing. Decide which landmark belongs before the bridge.',
 'Report what Annie saw in the damp towel on two different days. Be specific about the white tip.',
 'Write to a classmate who missed the glider test. Explain why Jamie returned behind the chalk mark.',
 'Should Owen save a headline by itself or with its date? Use a detail about the Discovery clipping to support a choice.',
 'Label Marcus’s lagoon food-chain sketch for someone looking at the arrow between fish and heron.',
 'Imagine you are at the desk when Leah lines up the two maps. Describe the moment you recognize the same river bend.',
 'Give a new weather watcher directions for recording the flag at lunch and at dismissal. Show where a prediction belongs.',
 'Report the three glider landings in Alex’s exhibit. Describe what the group of results shows without inventing a distance.',
 'Write Ben a note that explains how you could share the two equal-size pans. Describe the pieces in each pan.',
 'Which classroom screen should Annie choose to keep pebbles out of a sand sample? Use what the passage says about the holes.',
 'Label the colonial market ledger for a visitor. Explain what the agreement records that a drawing would leave out.',
 'Picture the moment Owen comes back from lunch and looks at the pencil shadow. Describe one change he sees.',
 'Give a new reader directions for comparing the printer’s two letters. Include a way to record where the authors disagree.',
 'Report what the winter courier could see on the route. Keep a conclusion about the trip separate from what the note records.',
 'Write an absent partner a letter explaining how to take part in the three-desk government model.',
 'Should the class present its library petition? Choose a side and explain what one signature can actually show.',
 'Write a label for Leah’s model press and its printed announcement. Tell the visitor what to look at in each object.',
 'Imagine watching Ruth count her change. Tell one moment from the counter, including what the coins looked or sounded like.',
 'Give a new reader directions for marking evidence in the traveler’s diary. Show where to put a question about the muddy wheel.',
 'Report what you can observe in the letter about the stove, the roof, or the pear tree. Identify the line behind your claim.',
 'Write to a friend who missed the stream-table test. Explain where the sand moved from and where it collected.',
 'Which additional voice should the freedom exhibit include? Explain what the two printed sources already show and what remains missing.',
 'Write one label for the newspaper map and the personal letter displayed together. Help a visitor notice what each source adds.',
 'Picture helping at the schoolhouse repair. Tell the moment a family arrives, with one specific contribution.',
 'Show someone how to compare two garden shapes drawn on square paper. Explain exactly what to count.',
 'Report where the three visitors stopped on Ruth’s map. Distinguish the observation from your proposed fix.',
 'Write to the freight clerk about the eighteen crates. Explain how the picture and the words about the layers fit together.',
 'Should Nora preserve the old postmarks when she draws the family route? Support your choice with a feature of the envelope.',
 'Label the class circuit display. Help a visitor find the place where the clip had touched painted metal.',
 'Tell the moment you heard the radio door slam. Let your reader discover the board and box after hearing the sound.',
 'Give a new cook directions for interpreting the note on the ration-era recipe. Work out how much sugar half a batch used.',
 'Report one detail each timeline records about the boycott. Say which events you can learn about from the longer record.',
 'Write to a classmate about the flight log. Explain why Alex put a key next to the wind arrows.',
 'Recommend one way to choose a glider for the narrow strip. Explain why the longest flight alone leaves a question.',
 'Write a label for the first and last pages of Alex’s notebook. Direct the visitor to one physical detail that shows how he used it.'
];

const genres = [
 ['Memory paragraph','Choose one brief moment. Tell what you noticed first and what changed next.','“It was an exciting morning” gives the feeling away. “My hand stayed on the doorknob until I heard my name” lets the reader feel the pause.','The ending should return to the moment, even if it never explains the whole day.'],
 ['Directions','Put the steps in the order a new student can actually carry them out. Start each with an action.','“Go over there” depends on a pointing hand. “Turn left at the bookshelf” supplies both the turn and a landmark.','Cover the title and follow your steps from the beginning. Add the first missing landmark or action.'],
 ['Field report','Write observations first. Put a separate sentence beneath them for anything you infer.','“The water is angry” gives an opinion. “The water carried three leaves past the stick” gives evidence another observer could check.','Underline a detail you could have observed. Circle any explanation that still needs more evidence.'],
 ['Friendly letter','Name the reader in a greeting. Explain one thing that person missed, then sign your name.','Compare “We did it” with “We tested both paper wings after lunch.” An absent reader needs help understanding it.','Read the letter as its recipient. Check the greeting and closing and replace any unexplained it or they.'],
 ['Claim paragraph','Take a position a classmate could question. Answer “What makes you think so?” with a concrete detail.','“I liked the second sketch” gives a preference. “I would use the second sketch because its arrows name both routes” gives a reason a reader can inspect.','Underline the claim and put a box around the evidence. Read the sentence that explains how they connect.'],
 ['Museum label','Name the object in a short heading. Direct a visitor to one detail and explain what it shows.','Try “Folded route map. Follow the worn crease across the river. That is where the traveler kept opening the page.” Each line gives the visitor a job.','Point at the object or picture as you read. Check that a visitor could find the feature you mention.']
];

const writingDays = [
 [187,'Planning','Choose a reader and jot two details. Cross out the one that takes you too far away from the subject.','Give your idea an opening line. Read it aloud, then jot the detail your reader will need next.'],
 [185,'Drafting a paragraph','Read the paragraph on the student resource page. Find where the writer shifts from introducing the topic to developing it.','Draft the piece in your own words. Put a pencil mark beside a place where a reader might want one more detail.'],
 [185,'Developing a detail','Read a supporting sentence on the resource page. In your own draft, choose a point that needs a particular object, sound, action, or measurement.','Write the sentence first as it stood and again with the new detail. Read both to see whether the change helps.'],
 [189,'Revising for a reader','Look at how the rubric distinguishes the opening, body, and ending. Pick one of those parts in your piece to improve.','Move, cut, or rewrite one line. Tell your partner which question your revision answers.'],
 [195,'Editing a final copy','Use the checklist to make two passes. Read once for meaning. Then check one capital, one end mark, and one easily confused spelling.','Write the final piece. Put your best sentence on a fresh line beneath it and tell why you kept it.']
];

// Objects from the weekly reader supply vocabulary for a fresh proofreading check.
const subjects = [
 ['Alex','notebook','notebooks'],['Nora','map','maps'],['Annie','bean','beans'],['Ben','glider','gliders'],
 ['Owen','headline','headlines'],['Marcus','arrow','arrows'],['Leah','map','maps'],['Ruth','flag','flags'],
 ['Alex','flight log','flight logs'],['Nora','pan','pans'],['Annie','screen','screens'],['Leah','ledger','ledgers'],
 ['Owen','pencil','pencils'],['Leah','letter','letters'],['Ben','dispatch','dispatches'],['Marcus','proposal','proposals'],
 ['Nora','petition','petitions'],['Leah','model','models'],['Ruth','ribbon','ribbons'],['Nora','diary','diaries'],
 ['Ben','letter','letters'],['Owen','tray','trays'],['Annie','notice','notices'],['Jamie','newspaper','newspapers'],
 ['Leah','board','boards'],['Marcus','plot','plots'],['Ruth','map','maps'],['Ben','crate','crates'],
 ['Nora','envelope','envelopes'],['Jamie','wire','wires'],['Ruth','script','scripts'],['Leah','recipe','recipes'],
 ['Owen','timeline','timelines'],['Alex','windsock','windsocks'],['Nora','glider','gliders'],['Alex','page','pages']
];
function grammarCheck(title,week,weekday){
 const [name,noun,plural]=subjects[week-1];
 const items={
  'Complete sentences':['Which line could stand alone?', 'The '+noun+' was missing.', 'Under the '+noun+'.', 'Because the '+noun+' was missing.'],
  'Proper nouns':['Which line correctly capitalizes the name?',name+' will bring the '+noun+'.',name.toLowerCase()+' will bring the '+noun+'.',name+' will bring the '+noun[0].toUpperCase()+noun.slice(1)+'.'],
  'Action verbs':['Which word names an action in “'+name+' quietly marks the '+noun+'”?','marks',name,'quietly'],
  'Subject and verb':['Which verb completes “The '+plural+' ___ on display today”?','are','is','was'],
  'Quotation marks':['Which line marks just the speaker’s words as a quotation?',name+' said, “Look at the '+noun+'.”','“'+name+' said, Look at the '+noun+'.”',name+' “said, Look at the '+noun+'.”'],
  'Specific adjectives':['In “the small '+noun+'”, which word gives a size?','small',noun,'the'],
  'Pronoun reference':['Read “'+name+' set the '+noun+' down. It stayed there.” Which word does It stand for?',noun,name,'there'],
  'Verb tense':['Fill in the verb: “Yesterday '+name+' ___ the '+noun+' by the window.”','left','leaves','will leave'],
  'Combining sentences':['Which word shows the reason? “'+name+' checked the '+noun+' again ___ the first note was unclear.”','because','unless','before'],
  'Possessive nouns':['Which phrase names the '+noun+' belonging to one student?', 'the student’s '+noun,'the students’ '+noun,'the students '+noun],
  'Precise prepositions':['In “'+name+' placed a card beneath the '+noun+'”, which word locates the card?', 'beneath','placed','card'],
  'Commas in a series':['Which line clearly lists three things?', 'We saw a '+noun+', a sign, and a drawing.', 'We saw, a '+noun+' a sign and a drawing.', 'We, saw a '+noun+' a sign and a drawing.'],
  'Conjunctions':['Which joining word signals a surprise? “The '+noun+' was old, ___ its label looked new.”','but','and','or'],
  'Compound subjects':['Choose the verb: “'+name+' and a partner ___ the '+noun+' every morning.”','check','checks','is checking'],
  'Adverbs':['In “'+name+' carefully examines the '+noun+'”, which word tells how?', 'carefully','examines',noun],
  'Contractions':['Which contraction fits? “___ ready to show the '+noun+'.” Use we are.','We’re','Were','Where'],
  'Pronouns as subjects':['Which pronoun fits? “'+name+' and ___ will present the '+noun+'.”','I','me','mine'],
  'Editing punctuation':['Which line asks a question directly?', 'Where did '+name+' put the '+noun+'?', 'I wonder where '+name+' put the '+noun+'.','Tell me where '+name+' put the '+noun+'.']
 };
 const [q,answer,b,c]=items[title];
 const choices=[answer,b,c],offset=(week+weekday)%3;
 return {q,answer,choices:choices.slice(offset).concat(choices.slice(0,offset)),hint:grammarTopics[title][4]};
}
const writingCheck = [
 ['Who is the reader for this piece? Write one question that person might have.', 'Name a reader and a question your planned piece can answer.'],
 ['Copy the sentence that carries the main idea of your draft. Name the detail that belongs beside it.', 'Include a sentence from your draft and a related detail.'],
 ['What could someone see, hear, count, or point to in your writing today?', 'Quote a few of your words and identify the exact thing a reader could picture or check.'],
 ['What would your reader have missed in the earlier wording?', 'Identify one piece of information that became clearer after revision.'],
 ['Choose one sentence from your final piece to read to Mrs. Ellis. Why keep that sentence?', 'Quote your own sentence and describe the job it does for your reader.']
];
const writingModels = [
 ['A reader who missed the first bell might ask what I heard when I came in.','“I opened the classroom door just as the bell faded.” The next line will give the sound from inside.','“The small bell rattled twice” lets the reader hear a sound and count the rings.','Adding “in the doorway” tells where I was standing when the sound changed.','“I finally let go of the doorknob.” It closes the moment with a small action.'],
 ['A new pupil might ask where the route begins.','“Begin at the gate facing the road.” The next line points out the first turn.','“Count two windows” gives a reader something easy to check.','Naming the gate prevents a reader from starting at the wrong door.','“Stop when you reach the wooden sign.” It tells my reader when the task is done.'],
 ['A classmate comparing observations might ask when they were made.','“We observed the sample twice.” The times of the observations belong next.','“Three marks beside the line” gives a count that another observer can check.','Adding the time shows which of my two observations happened first.','“By noon the mark had moved.” It records the change I set out to describe.'],
 ['An absent partner might ask what happened while they were away.','“We found a new way to record the test.” I will tell my partner what changed on the record sheet.','“A thumbprint beside the first mark” gives my friend a detail to picture.','Replacing “that thing” with the object’s name tells my friend what I mean.','“Look for the penciled mark when you get back.” It gives the reader something to do.'],
 ['A reader deciding whether to agree might ask what evidence supports my reason.','“I would keep the original beside the copy.” The date on the original helps explain why.','“Two dates appear on the first page” names something the reader could check.','My revision explains how the detail supports the choice instead of simply listing it.','“That date tells us which record came first.” It connects the evidence to my claim.'],
 ['A museum visitor might ask which part of the display to look at first.','“Begin with the folded corner of the sheet.” The line under the fold is the next detail to notice.','“A single red mark in the margin” tells a visitor where to look.','Naming the mark helps the visitor find the feature I describe.','“Trace the crease to the edge.” It invites the visitor to look closely.']
];

export function englishReading(key,week,weekday,lesson){
 if(key==='grammar'){
  const [page,second,example,tryIt,check]=grammarTopics[lesson.title];
  const [phase,transfer]=grammarDays[weekday];
  return {
   book:'Reading Wonders · Grammar Practice, Grade 5', chapter:lesson.title, pages:String(page),pdf:grammarPage(page),
   focus:'Practice and review · p. '+second,focusUrl:grammarPage(second),
   plan:'4 min read the rule · 6 min board example · 8 min practice · 5 min notebook · 2 min check',
   activity:'At the grammar board', extraItems:[grammarCheck(lesson.title,week,weekday)],
   steps:[['Open the grammar page','Read the rule and try the first two printed examples on page '+page+' on scrap paper. Then compare your reasoning with the chalkboard example.'],
    ['Watch Mrs. Ellis',example],['Try it at your desk',tryIt],[phase,transfer+' '+check]]
  };
 }
 if(key!=='composition')throw new RangeError('Unknown English subject '+key);
 const [genre,purpose,example,check]=genres[(week-1)%genres.length];
 const [page,phase,read,write]=writingDays[weekday];
 let focus='Paragraph model · p. 185',focusUrl=writingPage(185);
 if(weekday===1||weekday===2){focus='Writing process · p. 187';focusUrl=writingPage(187)}
 if(genre==='Museum label'){focus='Caption planning sheet · p. 193';focusUrl=writingPage(193)}
 if(genre==='Friendly letter'){focus='Letter punctuation in Wonders · p. 48';focusUrl=grammarPage(48)}
 return {
  book:'Core Knowledge Language Arts · Grade 5 Activity Book',chapter:'Early American Civilizations · '+phase,pages:String(page),pdf:writingPage(page),focus,focusUrl,
  plan:'5 min study the student page · 5 min teacher demonstration · 18 min writing · 5 min revision · 2 min share',
  activity:genre+' workshop',
  extraItems:[{q:writingCheck[weekday][0], rubric:writingCheck[weekday][1],model:writingModels[(week-1)%genres.length][weekday]}],
  steps:[['Use the writing resource',read],['This week’s writing assignment',writingBriefs[week-1]+' '+purpose],
   ['Watch Mrs. Ellis',example],[phase+' at your desk',write+' '+check]]
 };
}
