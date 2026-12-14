// Year-end benchmark content. Math problems come from the classroom's own generators
// (fresh numbers on every attempt); reading, grammar and science items are fixed.

// Math skills by strand, as lesson days in the arithmetic book.
export const mathStrands = [
  {name: 'Numbers and operations in base ten', days: [5, 10, 24, 28, 80, 94]},
  {name: 'Fractions', days: [52, 58, 62, 69, 73, 156, 159]},
  {name: 'Measurement and data', days: [103, 107, 112, 137, 153]},
  {name: 'Geometry', days: [117, 123, 142]},
  {name: 'Operations and algebraic thinking', days: [148, 163, 165]}
];
// Grammar items reuse the English book’s daily two-choice edits, spread across the year.
export const grammarDays = [13, 31, 49, 67, 85, 103, 121, 139, 157, 175];

export const passages = [
  {title: 'Lena’s Kite', kind: 'Literary text', text: [
    'Lena had spent three evenings building her kite. She had cut the paper sail from a grocery bag, tied two thin sticks into a cross, and painted a red fish on the front. On Saturday morning she carried it to the park, sure it would be the highest kite in the sky.',
    'It was not. Every time Lena ran, the kite leaped up, spun in a circle and smacked into the grass. After the fifth crash, one of the sticks cracked. Lena sat down hard on the bench and stared at the torn fish.',
    '“That kite looks tired,” said Grandpa, settling beside her with his thermos.',
    '“It’s not tired. It’s broken,” Lena said. “I did everything right, and it still won’t fly.”',
    'Grandpa turned the kite over in his hands. “You did a lot right. The sail is tight and the knots are strong. But a kite with no tail is like a boat with no rudder. Nothing keeps it pointed into the wind.”',
    'Together they splinted the cracked stick with tape. Lena tore strips from an old shirt and knotted them into a long, fluttering tail. Grandpa said to start with too much tail and take some off, rather than the other way around.',
    'The next run, the kite climbed slowly and steadily. It wobbled once, then settled, the red fish swimming against the blue sky. Lena let out more string, and more, until the kite was a small bright dot.',
    '“It still isn’t the highest one,” she said, nodding at a yellow box kite far above.',
    'Grandpa smiled. “No. But it’s the only one in the sky that you fixed yourself.”',
    'Lena held the string tightly and felt the wind tug back, as if the kite were tugging at her too.'],
    questions: [
      ['Why did Lena’s kite keep crashing at first?', 'It had no tail to keep it pointed into the wind', 'The paper sail was too loose', 'The knots came untied', 'There was no wind that day'],
      ['Which word best describes how Lena feels after the fifth crash?', 'Discouraged', 'Proud', 'Bored', 'Frightened'],
      ['What does Grandpa mean when he compares the kite to “a boat with no rudder”?', 'Without a tail, nothing steers or steadies the kite', 'The kite should be flown over water', 'The kite is too heavy to fly', 'Lena should build a boat instead'],
      ['Which sentence best states a theme of the story?', 'Fixing a mistake can matter more than being the best', 'Store-bought kites fly better than homemade ones', 'Grandparents always know the answer', 'It is better to give up when something breaks'],
      ['How does Lena’s attitude change by the end of the story?', 'She is satisfied with the kite she fixed, even though it is not the highest', 'She decides to buy a yellow box kite', 'She becomes angry with Grandpa', 'She stops caring about kites']
    ]},
  {title: 'Engineers with Fur', kind: 'Informational text', text: [
    'Beavers are among the few animals that change the land around them on purpose. Using their strong front teeth, they cut down young trees and branches. A beaver’s front teeth never stop growing, so gnawing wood keeps them from getting too long.',
    'Beavers build dams across streams with sticks, mud and stones. The dam slows the water and backs it up into a pond. Beavers keep working on the dam, patching leaks as soon as they hear running water.',
    'In the pond, a beaver family builds a lodge, a dome-shaped home made of branches and mud. The lodge has an entrance under the water. That keeps out many predators, such as coyotes, that cannot dive. The deep pond also does not freeze all the way to the bottom in winter, so the beavers can still swim out to reach branches they stored underwater.',
    'Beaver ponds help other living things too. They create wetlands where frogs, ducks, fish and insects live. The ponds slow floodwater and soak water into the ground. Not everyone welcomes beavers, though. Their ponds can flood roads and farm fields, so people sometimes have to find ways to live alongside them.'],
    questions: [
      ['What is the main idea of this article?', 'Beavers build dams and ponds that change the land for themselves and others', 'Beavers are dangerous to people', 'Beaver teeth are the strongest in nature', 'Coyotes hunt beavers in winter'],
      ['Why do beavers keep their lodge entrance under water?', 'It keeps out many predators that cannot dive', 'It keeps the lodge warm in summer', 'It makes the lodge easier to find', 'It helps the beavers catch fish'],
      ['According to the article, why do beavers gnaw wood?', 'Their front teeth never stop growing', 'They eat only bark', 'They are building nests for birds', 'They are sharpening their claws'],
      ['What does the word “lodge” mean in this article?', 'A dome-shaped home made of branches and mud', 'A large hotel in the woods', 'A dam across a stream', 'A pile of stored food'],
      ['Why did the author include the last two sentences?', 'To show that beaver ponds can also cause problems for people', 'To explain how beavers build dams', 'To describe what beavers eat', 'To prove that beavers should be removed']
    ]}
];

export const science = [
  ['A student dissolves 20 grams of salt in 200 grams of water. What is the mass of the salt water?', '220 grams', '200 grams', '180 grams', '20 grams'],
  ['Which of these is a chemical change?', 'An iron nail rusting', 'Ice melting', 'Paper being cut', 'Water boiling'],
  ['Which would make the best wire for a circuit?', 'Copper', 'Plastic', 'Rubber', 'Wood'],
  ['The same push is given to an empty cart and a loaded cart. What happens?', 'The empty cart speeds up more', 'The loaded cart speeds up more', 'Both speed up the same amount', 'Neither cart moves'],
  ['Why does the Sun look so much brighter than other stars?', 'It is much closer to Earth', 'It is the largest star in the universe', 'It is the only star that makes light', 'Other stars are made of ice'],
  ['A puddle disappears on a sunny afternoon. Which process caused this?', 'Evaporation', 'Condensation', 'Precipitation', 'Freezing'],
  ['Which statement describes climate rather than weather?', 'Florida summers are usually hot and humid', 'It is raining in Orlando right now', 'Tomorrow will be windy', 'This afternoon reached 91°F'],
  ['Which body system brings oxygen into the body?', 'The respiratory system', 'The skeletal system', 'The digestive system', 'The nervous system'],
  ['A cactus has a thick, waxy stem. How does this help it survive in the desert?', 'It stores water and keeps it from escaping', 'It helps the cactus grow taller quickly', 'It attracts animals to eat it', 'It keeps the cactus warm at night'],
  ['A student tests whether ramp height changes how far a toy car rolls. What should stay the same in every trial?', 'The car and the surface it rolls on', 'The height of the ramp', 'Nothing should stay the same', 'The distance the car rolls'],
  ['What causes day and night on Earth?', 'Earth spinning on its axis', 'Earth moving around the Sun', 'The Moon blocking the Sun', 'Clouds covering the sky'],
  ['Which pair of objects would attract each other?', 'Two balloons with opposite charges', 'Two balloons with the same charge', 'A magnet and a plastic spoon', 'A magnet and a wooden block']
];
