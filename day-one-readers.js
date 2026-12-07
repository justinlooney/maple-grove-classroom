// These activities and classroom records were written for the simulation.
const c = (q, choices, answer, hint) => ({q, choices, answer, hint});
const w = (q, rubric, model) => ({q, rubric, model});
export const firstReaders = {
 history: {
  title: 'How did a clove reach a kitchen across the world?',
  board: 'Maluku → trading ports → European markets',
  intro: 'Open The Age of Exploration to page 2. Put a scrap of paper on the map on page 5. Today we’re following a clove from the tree where it grew to the kitchen where someone used it.',
  reader: {book:'The Age of Exploration', chapter:'The Spice Islands', pages:'2–9', pdf:'https://www.coreknowledge.org/wp-content/uploads/2017/03/CKHG_G5_U3_AgeExploration_SR.pdf#page=8', focus:'Find the islands on the map · p. 5', focusUrl:'https://www.coreknowledge.org/wp-content/uploads/2017/03/CKHG_G5_U3_AgeExploration_SR.pdf#page=11',
   plan:'5 min warm-up · 10 min reading and map work · 10 min trade activity · 10 min notebook · 5 min exit ticket'},
  passage:'A clove is a flower bud. Growers in the Maluku Islands harvested and dried cloves long before a European ship reached those islands. A grower could sell a sack to someone who knew the local waters. At a port, another merchant might buy it for a longer trip. Asian and Arab merchants connected many of these ports. A European cook could buy cloves without ever meeting the people who grew them.',
  example:'Sketch three boxes and label them grower, port merchant, and distant buyer. Draw arrows to show how the cloves changed hands. Under one arrow write what had to happen on that part of the journey. A map can tell us where two places are. We would need another source, such as a ship’s log, to trace one particular voyage.',
  activity:'Follow one sack',
  steps:[
   ['Locate Maluku','On the book map, find Australia and the Philippines. Trace north from Australia toward the islands of Indonesia. Maluku lies south of the Philippines. Sketch the islands as a group and add a north arrow. A group of islands is an archipelago.'],
   ['Open the merchant’s ledger','Imagine a merchant buys a sack for 4 counters. Boat passage costs 2 and a port fee costs 1. The merchant sells it for 8. Copy all four entries. Circle the two costs beyond the price paid to the grower. These counters are a classroom example.'],
   ['Compare two proposals','One captain proposes buying closer to the growers. Another prefers an established route with familiar ports. Tell your desk partner one possible advantage of each choice. Think about who knew the waters, who paid for the voyage, and who already bought and sold cloves.']
  ],
  items:[
   c('Which description fits Maluku?', ['A port on the European mainland','A group of islands in Southeast Asia','A mountain range in Australia'],'A group of islands in Southeast Asia','Use the map on page 5 to locate the islands.'),
   c('In our ledger, how many counters has the merchant spent before selling the sack?', ['4','7','8'],'7','Add the purchase, passage and port fee.'),
   w('Why might the cook pay more than the grower received? Use one ledger entry.', 'Name one cost and explain how it affects the price.', 'The merchant paid two counters for boat passage. The sale price had to cover moving the sack as well as buying it.'),
   c('Which source would best help trace one particular shipment?', ['A map showing only the islands','A drawing of a clove flower','A ship’s log listing its stops and cargo'],'A ship’s log listing its stops and cargo','Look for a record made during a specific voyage.'),
   w('Exit ticket. Why might a European merchant want a different route, and who was already trading there?', 'Give a motive and name a group whose work made the existing trade possible.', 'A merchant might hope to buy closer to the growers and pay fewer fees. Island growers and Asian traders already supplied cloves through local ports.')
  ]
 },
 science: {
  title:'What is the mystery metal?',
  board:'Prediction → test → observation → conclusion',
  intro:'Turn to page 1 of Investigating Matter. I’ve put three silver-colored blocks on the science table. Two have labels and one has a question mark. How could we figure out which label it belongs with?',
  reader:{book:'Investigating Matter',chapter:'Properties of Matter',pages:'1–6',pdf:'https://www.coreknowledge.org/wp-content/uploads/2019/09/CKSci_G5U1_Matter_SR.pdf#page=7',focus:'Read about magnetism · p. 6',focusUrl:'https://www.coreknowledge.org/wp-content/uploads/2019/09/CKSci_G5U1_Matter_SR.pdf#page=12',
   plan:'5 min predict · 10 min read and discuss · 12 min run tests · 8 min compare results · 5 min exit ticket'},
  passage:'The labels on our first two blocks say plain carbon steel and aluminum. The mystery block is made from one of those two materials. Each block takes up the same space, 10 cubic centimeters. All three look silvery. Copy three column headings into your notebook: sample, response to magnet, and mass in grams. Leave room for all three blocks.',
  example:'If I say “the block moved toward the magnet,” I’m reporting something I saw. If I say “I think this block is steel,” I’m using an observation to make an inference. Before you uncover the results, tell your desk partner which test you think will be more helpful than color and why.',
  activity:'At the science table',
  steps:[
   ['Bring the magnet to each block','You hold the same magnet the same distance from each block. The plain carbon steel moves toward it. The aluminum stays still. The mystery block moves toward it. Record the three observations before using the balance.'],
   ['Put each block on the balance','You zero the balance between samples. The equal-volume steel block reads 78 g, the aluminum reads 27 g, and the mystery block reads 78 g. These are simulated classroom measurements. Record the masses beside the magnet results.'],
   ['Try a larger sample','You swap the 10 cm³ aluminum block for a 30 cm³ block of the same aluminum. It now reads 81 g and still shows no visible attraction. Would comparing masses alone be a good test if you picked blocks of different sizes?']
  ],
  items:[
   c('Which statement is a direct observation from the magnet test?', ['The mystery block moved toward the magnet.','The mystery block must be steel.','Every silvery metal attracts a magnet.'],'The mystery block moved toward the magnet.','Choose something you could see happen.'),
   c('Which condition makes the original mass comparison fair?', ['The names on the labels','The equal volume of the three blocks','The order you weigh them in'],'The equal volume of the three blocks','Think about the amount of space each block takes up.'),
   w('Identify the mystery block. Give one result from each test as evidence.', 'Give a claim, a magnet observation and a mass comparison.', 'I think it is plain carbon steel. It moved toward the magnet like the known steel. At the same volume, both had a mass of 78 g.'),
   c('Why does the larger aluminum block now have a mass of 81 g?', ['It contains more aluminum.','The magnet changed the metal.','It turned into steel.'],'It contains more aluminum.','Compare the volumes before and after the swap.'),
   w('Exit ticket. A friend says, “All shiny metals stick to a magnet.” Which observation would you show them?', 'Name one sample and report what the magnet did.', 'The aluminum was silvery too, but it stayed still when I brought the same magnet near it.')
  ]
 }
};
