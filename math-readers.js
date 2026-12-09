// Original class activities. The page codes refer to the publisher’s English first-edition books.
const publisher = 'https://www.mathlearningcenter.org/sites/default/files/pdfs/';
const publications = {
  P: ['Bridges Grade 5 Practice Book', 'B5PB-B_0110bw_0.pdf', 44],
  A7: ['Bridges Grade 5 · Place Value', 'SecB5SUP-A7_NumPlVal-201309.pdf', 2],
  A9: ['Bridges Grade 5 · Multiplying Fractions', 'SecB5SUP-A9_NumMultFrac-201304.pdf', 2],
  A11: ['Bridges Grade 5 · Multiplying & Dividing Decimals', 'SecB5SUP-A11_MultDivDecimals.pdf', 2],
  C4: ['Bridges Grade 5 · Geometry', 'SecB5SUP-C4_LineSegRays-201304.pdf', 2],
  E1: ['Bridges Grade 5 · Probability', 'SecB5SUP-E1_DataProbabil-201304.pdf', 2]
};
// A tilde marks a supporting skill when the classroom applies the book’s math in a different setting.
const weeks = [
  ['Place-value chart', 'A7.5 A7.1 9 9 A7.5', [
    'Make four columns for thousands, hundreds, tens and ones. Put 4,052 in them. Cover the 4: how much smaller is the number? Lift your hand to check that you removed 4,000.',
    'Place 7,306 on yesterday’s chart. Read the hundreds column, then explain why you still need an empty tens place when you write the numeral.',
    'Add 2,487 and 326 on a chart. Show each exchange of ten ones for a ten or ten tens for a hundred. Rebuild the two addends to check 2,813.',
    'Write 5,004 above 278. Sketch the exchanges that let you subtract 8 ones. Use addition to check that 4,726 is the difference.',
    'Write the two 6s in 6,460 on separate slips. Label each with its value. How many of the smaller value would make the larger?']],
  ['Comparing and rounding', 'A7.2 16 A7.3 38 A7.6', [
    'Line up 38,209 and 38,290. Box the first place where they disagree. Cover the remaining digits and decide which number is larger.',
    'Mark 6,700 and 6,800 on a line. Draw the midpoint, then put a dot at 6,749. Which hundred is closer? What changes at 6,750?',
    'Place 18,070, 18,700 and 18,007 in order. Read the middle number aloud and tell which place settled the comparison.',
    'A pilot records 8,486 feet. Round it to hundreds, then thousands. Explain why the two answers differ even though the recording stayed the same.',
    'Write four different numbers between 37,900 and 38,100. Trade with a partner and check each other’s increasing order.']],
  ['Adding and subtracting whole numbers', '9 9 9 ~9 ~16', [
    'Stack 3,706 and 2,584. Mark where a group of ten passes to the next column. Estimate in thousands before you check the exact sum.',
    'Find 3,020 minus 768. Mark the value of each changed digit above your columns. Try the inverse operation to see whether your trades worked.',
    'Find the difference between 2,003 and 1,978 by counting up, then subtracting. Which method took fewer steps here?',
    'Imagine a class collection grew from 685 labels to 932. Draw the missing amount as a bar. Add it to 685 to check the new total.',
    'Start with 1,200 library cards, use 315, then receive 90. Write two equations in the order the events happened and label the final count.']],
  ['Arrays and multiplication', '4 21 22 23 31', [
    'Dot six rows of eight seats. Turn the drawing sideways and name both multiplication facts. What changed and what stayed the same?',
    'Sketch seven rows of twelve. Draw a line after the tenth column. Use the two smaller rectangles to find the total.',
    'Build 8 × 15 two ways, splitting the 15 as 10 + 5 and as 8 + 7. Check that the total number of dots stays fixed.',
    'Estimate 28 × 14 first. Draw an array with tens separated from ones on both sides and label all four pieces.',
    'Sketch 16 airplane rows with 12 seats each using a rectangle. Label the dimensions and find the total without drawing every seat.']],
  ['Partial products', '22 23 24 25 ~31', [
    'Build 23 × 14 with four regions. Label 20 × 10, 20 × 4, 3 × 10 and 3 × 4 before adding.',
    'If 6 × 4 = 24, explain why 60 × 40 has a value of 2,400. Draw six tens by four tens to show the units.',
    'Estimate 49 × 21. Work out the exact product and explain which factor made your estimate a little high or low.',
    'Compute 32 × 24 vertically. Draw lines from the two rows of partial products to the matching regions of an array.',
    'Seven notebooks cost 48 cents each. Use 50 cents per notebook as a starting point. What must you subtract to obtain the exact bill?']],
  ['Division and remainders', '35 66 68 64 79', [
    'Deal 52 counters to four equal teams in tens and ones. Draw what each team receives, then multiply to check the deal.',
    'Make a list of useful multiples of 6. Combine two entries to find how many groups of 6 fit into 96.',
    'Divide 89 cards into piles of 7. Multiply the quotient by 7, then add the leftover. Check that the leftover is smaller than 7.',
    'A boat seats 8. Sketch groups for 34 passengers. Explain what the remainder means when everyone must cross.',
    'For 53 ÷ 6, write both the quotient with remainder and a multiplication sentence that recovers 53.']],
  ['Factors and multiples', '2 6 3 102 102', [
    'Make all rectangular arrays possible with 24 dots. Record the two side lengths of each without repeating a turned array.',
    'Start at zero and jump by 7 five times. Label the third landing. Say why 7 is a factor of every landing number.',
    'Try to build two different rectangles with 17 tiles, then with 18 tiles. Count factor pairs to justify your prime or composite label.',
    'List the factors of 18 and 30. Circle the numbers shared by both lists and select the greatest.',
    'Mrs. Ellis has 20 blue counters and 32 white counters. Find the greatest number of identical groups she can make with no leftovers.']],
  ['Weather measurements', '~87 ~88 ~87 ~88 ~136', [
    'Write four noon temperatures: 72, 76, 74, 75 °F. Sort them and calculate the range. A range describes the spread.',
    'Draw a thermometer from 60 to 70 °F. Choose equal intervals of 2 degrees. Mark 66 °F and count intervals up from 60.',
    'Measure the spread of 68, 71, 70 and 68 °F. Change one 68 to 69. Does the range change? Explain which reading still sets its lower end.',
    'The morning is 64 °F and noon is 73 °F. Use nine one-degree jumps to show the change. Give the change in degrees.',
    'Compare days of 71, 73, 75 °F with days of 65, 73, 81 °F. Which set varied more? Use a number from each set as evidence.']],
  ['Flight-log review', '~9 ~31 ~64 9 ~136', [
    'A flight log records 284, 312 and 299 miles. Estimate a total before adding. Decide whether an exact total above 1,000 would make sense.',
    'Show how to pack 14 maps into each of 12 flight kits. Use a rectangle first, then write the matching multiplication sentence.',
    'Divide 87 baggage tags among eight crews. Explain the meaning of the remainder and check your answer by multiplication.',
    'A glider covers 72 feet, 84 feet and 91 feet. Add in two different orders. Compare the totals and estimate to the nearest ten.',
    'Sort distances of 41, 49 and 45 feet. Find the range, then describe what you can and cannot learn about a fourth flight.']],
  ['Parts of a whole', '71 77 73 75 84', [
    'Fold a strip into eight equal pieces. Shade three and name the shaded fraction. Mark the entire strip as one whole.',
    'Fold another strip into six equal parts. Shade five. Show what would go wrong if one part were twice as long as the others.',
    'Shade half a bar, then split every half into three equal parts. Count the shaded sixths and write both names for that length.',
    'Draw equal-length strips for 3/4 and 5/8. Line up their left ends before deciding which amount reaches farther.',
    'Sketch 2/3 and 3/4 of equal wholes. Mark twelfths on both to settle the comparison without using decimals.']],
  ['Equivalent fractions and mixed numbers', '101 105 71 71 71', [
    'Shade six ninths. Group the nine parts into sets of three and rename the shaded portion using the larger pieces.',
    'Show 2/5 on a strip. Split each fifth in two, then in three on a fresh strip. Write the two new names for the same amount.',
    'Draw eleven quarters with strips four quarters long. Ring the complete wholes and name what remains.',
    'Lay out 3 whole bars and another 2/5. Partition each whole into fifths and count without changing the total length.',
    'Draw 18 quarter lengths on a number line. Label the endpoint once as an improper fraction and once as a reduced mixed number.']],
  ['Like denominators', '76 109 108 110 133', [
    'With eighths as your unit, join 3/8 of a ribbon to 2/8. Count the pieces aloud and say why the denominator stays eight.',
    'Draw seven tenths and cross out three tenths. Simplify the remaining four tenths. Show the same result on a second strip.',
    'Find 2 3/5 plus 1 4/5. Gather five fifths to trade for a whole, then check whether your answer is near four.',
    'Take 1 5/6 from 3 1/6. Trade one of the three wholes for six sixths before you subtract.',
    'Invent a measuring question with denominator 8. Solve it using eighths, then check whether the fraction can be reduced.']],
  ['Unlike denominators', '117 127 129 107 129', [
    'Draw a half strip and a thirds strip below it. Find a marking interval that lands exactly on both sets of boundaries.',
    'For 2/3 + 1/4, mark twelfths on one line. Take eight steps, then three more; name the endpoint.',
    'Draw 5/6 of a whole and remove 1/4. Convert both amounts to twelfths so the piece you remove has the right size.',
    'Predict whether 3/8 + 2/3 exceeds one. Use twenty-fourths to see whether your prediction was right.',
    'Find 7/10 − 1/4. Check by adding your difference to 1/4.']],
  ['Mixed numbers', '108 110 108 110 78', [
    'Combine 1 2/3 and 2 1/2 on a number line. Mark the complete wholes as you pass them.',
    'Subtract 1 3/4 from 3 1/2. Rename the halves as quarters, then regroup one whole if needed.',
    'Compare two routes of 2 1/3 miles and 1 5/6 miles. Add in sixths and check that the distance lies between 4 and 5 miles.',
    'Cut 1 2/3 yards from 4 1/6 yards. Sketch the original ribbon, the piece removed and the remainder.',
    'Choose two mixed numbers whose sum is exactly 5. Explain how you chose fractional parts that complete a whole.']],
  ['Fractions of amounts', 'A9.53 A9.51 A9.49 A9.49 A9.53', [
    'Split a 28-mile route into seven equal legs. Shade three legs to find 3/7 of the whole route.',
    'A crate holds 36 oranges. Draw six equal groups. Count four groups and name two ways to write that fraction.',
    'Shade 3/4 of a rectangle across, then 2/3 of it down. Count the overlap out of the entire grid.',
    'Use a diagram to decide whether 1/2 of 2/5 is larger or smaller than 2/5. Explain using the size of the whole.',
    'A plane has flown 5/8 of a 64-mile trip. Work out the distance flown and the miles still to go. Check their sum.']],
  ['Decimal places', '111 A11.59 A11.59 A11.59 14', [
    'On a ten-by-ten square shade 32 hundredths. Write it as a fraction and a decimal. Locate it between 0.3 and 0.4.',
    'Make columns for ones, tenths, hundredths and thousandths. Write 4 ones, 3 tenths and 8 thousandths. Read the zero column aloud.',
    'Compare 0.59 and 0.605. Add a trailing zero to the first number and find the first place where the digits differ.',
    'Choose which is smaller, 0.7 or 0.698. Show both amounts on a line between 0.69 and 0.71.',
    'Mark 1.23 and 1.24 on a line. Place 1.236 between them and choose its nearest hundredth.']],
  ['Adding and subtracting decimals', '112 114 113 116 137', [
    'Line up $1.45 and $0.78 by dollars and cents. Find the total, then confirm it by adding 145 and 78 cents.',
    'For change from $5 after a $3.67 purchase, count up to the next dollar, then to five dollars.',
    'Write 2.4 above 0.067. Add zero placeholders, then add tenths to tenths, hundredths to hundredths and thousandths to thousandths.',
    'Price two items at $2.85 and $1.47. Find change from $10, then check that the change and both prices add to $10.',
    'A clerk records $3.08 as $3.80. Find the size of the error and underline the places where the amounts differ.']],
  ['Fraction and money review', '105 127 111 114 120', [
    'Draw 3/5 on a strip split into tenths. Show how the two fractions name the same portion.',
    'Combine 1/4 and 2/3 of one dollar as fractions of a dollar. Can the exact amount be paid using whole cents? Explain.',
    'Place 0.45 and 0.405 on your place-value chart. Explain which is closer to half a dollar.',
    'Spend $1.35 and $2.48 from a $5 bill. Show both the subtraction and a count-up check.',
    'Write 3/4 dollar in cents and dollars. Add half a dollar, then check the total using only cents.']],
  ['Decimal products', 'A11.67 A11.67 A11.69 A11.67 A11.65', [
    'Ribbon costs $1.25 a yard. Sketch three equal lengths and label the cost of each. Check the total in cents.',
    'Calculate 6 × $2.48 as six copies of two dollars plus six copies of 48 cents. Recombine your two partial products.',
    'Estimate the price of 8 yards at $0.98 each. Find the exact cost by starting with eight dollars and adjusting.',
    'Draw a rectangle 0.4 unit wide and 0.7 unit tall on a hundredths grid. Use the shaded squares to explain the decimal in the product.',
    'Mrs. Ellis buys four folders at $1.35 and receives $4.60 in change. Work backward to the amount she handed over.']],
  ['Decimal division and averages', 'A11.71 A11.73 A11.71 ~93 A11.73', [
    'Six identical pencils cost $2.40. Convert the price to cents, divide, and show the price per pencil in dollars.',
    'A length of 3.6 yards is cut into four equal pieces. Draw 36 tenths. Distribute them evenly before naming one piece in yards.',
    'Five identical maps cost $7.25. Estimate one map’s price before dividing. Multiply the unit price by five to check.',
    'Three walks were 4, 7 and 10 miles. Draw them as stacks of counters and level the stacks. Compare with total divided by three.',
    'Eight small notebooks cost $10.40. Divide once using cents and again using dollars. Explain why the two results describe the same price.']],
  ['Customary measurement', '~48 ~48 ~48 ~99 ~48', [
    'Sketch the inch from 2 to 3. Divide it into four equal spaces. Where would the tip of a pencil 2¾ inches long land?',
    'Draw a 3-foot board and another 5 inches. Show 12 inches on each foot, then find the total in inches.',
    'A runner crosses 6 yards and 2 feet. Make groups of three feet for each yard and add the two extra feet.',
    'A parcel weighs 3 pounds 7 ounces. Use 16 ounces per pound to make a single ounce count.',
    'A shelf is 4 feet 9 inches long. A board is 58 inches long. Convert to the same unit to decide which is longer.']],
  ['Metric measurement', '27 27 ~74 27 27', [
    'Draw a centimeter divided into ten millimeters. Mark 28 millimeters on a longer ruler and record the same length in centimeters.',
    'A strip is 1.36 meters long. Break it into one whole meter and a decimal part, then convert both to centimeters.',
    'Show 1.25 liters as a liter plus a quarter liter. Use 1,000 milliliters per liter to label the two parts.',
    'A package weighs 2,750 grams. Split off complete groups of 1,000 grams and write the mass in kilograms.',
    'Three bottles hold 0.65 L each. Compare their total capacity with a 2,000 mL jug by converting everything to milliliters.']],
  ['Elapsed time', '17 86 17 86 18', [
    'A bus leaves at 8:47. Show the jump to 9:00 first, then the rest of a 38-minute ride. Read the arrival time.',
    'Draw an open number line from 10:38 to 11:16. Mark the hour between them and add the two jumps.',
    'A ride ends at 1:12 p.m. and took 47 minutes. Count backward in two jumps, crossing noon only if you need to.',
    'The bus departs at 11:54 a.m. and arrives at 12:31 p.m. Mark noon and write the duration in minutes.',
    'A visitor departs at 9:52, rides for 44 minutes and waits 15 more. Keep the ride and waiting intervals separate on your line.']],
  ['Angles', 'C4.13 C4.13 C4.13 C4.13 C4.13', [
    'Use a corner of paper as a 90-degree reference. Sketch an angle smaller than the corner and one larger but below a straight angle.',
    'Make a 90-degree angle with two pencils. Open it to about 120 degrees and describe how the angle’s name changes.',
    'Draw a straight line and a ray that splits one side into 65 degrees and a missing angle. Find the partner by subtracting from 180.',
    'Two adjoining angles along a line measure 117 degrees and an unknown amount. Sketch first. Does your partner angle look acute?',
    'Sort 39, 90 and 134 degrees under the names acute, right and obtuse. Explain where 180 degrees belongs.']],
  ['Shape classification', '43 41 42 139 97', [
    'Sketch triangles with sides 4–4–4, 4–4–6 and 4–5–6. Use side lengths to give the most specific name for each.',
    'Draw a square and a nonsquare rectangle. Mark all right angles and matching sides. Which properties do the two figures share?',
    'Draw a quadrilateral with four right angles and two different side lengths. Explain why “rectangle” is more specific here than “quadrilateral.”',
    'Fold or trace a square to locate every line of symmetry. Explain why a fold parallel to one side only works when it passes through the middle.',
    'Compare a 5-by-5 tile and a 5-by-8 tile. Sort them using “has four right angles” and “has four equal sides.”']],
  ['Area and perimeter', '48 45 54 48 46', [
    'Trace one lap around a 6-by-9-foot garden. Label the four distances and compute the fence length in feet.',
    'Draw a rectangle with 4 rows of 7 unit tiles. Explain how a count of tiles gives square units.',
    'A 7-by-8-foot garden loses a 2-by-3-foot corner. Sketch the missing piece before subtracting its area.',
    'Sketch a 2-by-8 rectangle and a 4-by-4 rectangle. Compare the areas and the lengths of fence needed.',
    'A 9-by-6 patio has a 2-by-2 corner unpaved. Find the remaining area by subtraction and by splitting it into two rectangles.']],
  ['Map and measurement review', '~55 ~98 17 48 46', [
    'Sketch a path six squares long on graph paper. Add a key of three miles per square. Label the total distance on the map.',
    'On a map with two miles per square, move three squares east and four north. Count both legs of the trip and convert to miles.',
    'An imaginary flight leaves Lakeview at 10:46 a.m. and lasts 39 minutes. Mark the hour and calculate its arrival time.',
    'A field is 13 yards by 8 yards. Write separate answers for its perimeter and area. Attach the right unit to each.',
    'On a grid, draw a playground 9 feet by 6 feet with a 2-by-4-foot corner removed. Use a second method to verify the area.']],
  ['Volume', '57 65 57 59 60', [
    'Build a box drawing with a floor 3 cubes by 4 cubes. Stack two identical layers and count the unit cubes.',
    'Compare a 2-by-3-by-6 box and a 3-by-3-by-4 box. Predict which holds more, then multiply to check.',
    'Sketch a stack 5 cubes wide, 2 deep and 3 high. Draw just the view from above and label what that view cannot show.',
    'Draw a crate 4 by 5 by 3 inches. State the base area, then use the number of layers to find cubic inches.',
    'A box has a 3-by-4-inch floor and holds 60 cubic inches. Divide by the cubes in one layer to discover its height.']],
  ['Coordinates', '~55 ~98 ~55 ~98 ~98', [
    'Draw and label horizontal x and vertical y axes starting at zero. Travel from the origin to (4, 2) and mark the endpoint.',
    'Start at (3, 2). Move four spaces right, then one up. Record the new ordered pair and explain which number changed first.',
    'Plot (2, 5) and (5, 2). A friend says these are the same point. Use the two dots to explain the x-then-y convention.',
    'Begin at (2, 3). Move to (6, 5) using two straight legs along grid lines. Label how far each leg travels.',
    'The points (2, 4) and (9, 4) mark a straight hallway on a grid. Find its length and explain why the unchanged coordinate matters.']],
  ['Patterns and rules', '33 123 125 124 33', [
    'Write 4, 9, 14, 19 in a row. Show the change between neighbors and use it to predict the next two terms.',
    'Build an input table for “multiply by four, then add one.” Try inputs 0, 1 and 5 and explain the order of operations.',
    'Use the rule 3 × n + 1 for three inputs of your choice. Use the differences between outputs to check the table.',
    'A rule multiplies the input by 5, then adds 1. The output is 36. Undo the steps in reverse to recover the input.',
    'Make a sequence with a constant difference of 6. Erase the third term and show how to recover it using either neighbor.']],
  ['Listening data', '~93 ~94 ~93 ~136 ~94', [
    'The class listens to a radio broadcast for 12, 15, 17 and 12 minutes. Order the data and find the difference between its extremes.',
    'Three listening sessions last 12, 18 and 15 minutes. Move minutes from the longest to the shortest until they are equal. Name the mean.',
    'For 10, 12, 14 and 20 minutes, find the total and divide by the number of sessions. Does the mean have to appear in the list?',
    'Compare 8, 12, 16 minutes with 11, 12, 13 minutes. Find both ranges. Which is more consistent?',
    'Make a line plot for daily listening times of 5, 10, 10, 15 and 15 minutes. Count the dots to recover the number of days.']],
  ['Scaling a recipe', 'A9.49 A9.53 A9.51 A9.53 A9.51', [
    'One batch needs 3/4 cup of milk. Draw three quarters of a cup, split the amount evenly in two and label a half-batch.',
    'One batch needs 2/3 cup of oats. Sketch four batches and group the thirds into as many whole cups as possible.',
    'A recipe feeds four people using 3 cups of flour. Use a table for 4, 8 and 12 servings and find the cups needed for each.',
    'A soup for six people needs 2 cups of beans. Scale it for 18 people. Explain why the servings and beans must grow by the same factor.',
    'Write quantities for half, one and three batches of a recipe using 3/4 cup of rice per batch. Check the answers with repeated addition or halving.']],
  ['Percents', 'A11.65 A11.65 A11.65 A11.65 A11.65', [
    'Draw a ten-by-ten square and shade one row and eight more squares. Express the shaded amount as a fraction and a percent.',
    'Of 32 seats, 8 are filled. Show that the filled share is one quarter, then rename it as an amount per hundred.',
    'Find 75% of 48 by drawing four equal groups and shading three. Compare the answer with half of 48.',
    'A hall holds 80 people and 40 attend. Write the attendance as a fraction, a decimal and a percent.',
    'A 20-dollar kit is marked down by 25%. Calculate the savings and the price paid. State which quantity each number describes.']],
  ['Probability', 'E1.13 E1.14 E1.14 E1.13 E1.15', [
    'A bag has two red and six white counters, identical except for color. Sketch one box for each possible draw and find the red share.',
    'Draw a fair spinner with four equal sectors and shade one. Predict the number of shaded landings in 24 spins and explain why it is only a prediction.',
    'Sketch an eight-sector spinner with three blue sectors. For 40 spins, estimate the number of blue landings. Compare with a spinner that is half blue.',
    'Choose colored counters so that a random draw has a 3/5 chance of red. Add more counters without changing that chance and explain how you did it.',
    'Two groups spun identical spinners ten times. The first recorded 2 blue landings and the second recorded 5. Compare the observed counts. Explain why they may differ.']],
  ['Comparing glider trials', '~93 ~94 ~136 ~136 ~136', [
    'Glider A flies 12, 18 and 21 feet. Calculate the mean flight length. Show how redistributing the total would give three equal flights.',
    'Compare flights of 18, 18 and 24 feet with flights of 19, 20 and 21 feet. Check whether the designs have the same mean.',
    'Glider distances are 21, 24, 17 and 20 feet. Mark them on a number line and measure the range between the extreme points.',
    'Design A flies 10, 15, 20 feet. B flies 13, 15, 17 feet. Compare their ranges and report which design varied less.',
    'For trials of 13, 20, 18 feet and 16, 17, 18 feet, compute both ranges. Give the difference in ranges and the units.']],
  ['Year-end review', '25 127 A11.67 17 60', [
    'Use an area model and a vertical calculation for 27 × 32. Find the same partial products in the two methods.',
    'Choose a common denominator to combine 2/3 and 3/8. Estimate first, then explain whether the exact sum makes sense.',
    'Find the cost of six 75-cent postcards. Write the result both as a whole number of cents and as dollars.',
    'A bus leaves at 12:43 p.m. and arrives at 1:21 p.m. Show the minutes to the next hour, then the minutes after the hour.',
    'Design a box with volume 48 cubic units. Design a different box with the same volume. Include dimensions and explain how you checked both.']]
];

export function bookPage(code) {
  const match = /^(~)?(?:(A7|A9|A11|C4|E1)\.)?(\d+)$/.exec(code);
  const [, related, set, number] = match;
  const [book, file, offset] = publications[set || 'P'];
  return {
    book, related: Boolean(related),
    page: set ? set + '.' + number : number,
    pdf: publisher + file + '#page=' + (Number(number) + offset)
  };
}

export function mathReading(week, weekday, lesson) {
  const [topic, assignments, tasks] = weeks[week - 1];
  const page = bookPage(assignments.split(' ')[weekday]);
  const practiceDirections = page.related
    ? 'Use the linked page as related practice. Choose one example and describe how its diagram, units or calculation can help with today’s classroom problem.'
    : 'Open the linked page. Study a diagram or the first problem, then work through one example on your own paper. Write the page label beside it.';
  return {
    related: page.related, book: page.book, chapter: topic, pages: page.page, pdf: page.pdf,
    focus: 'Publisher’s free fifth-grade activities',
    focusUrl: 'https://www.mathlearningcenter.org/educators/free-resources/lessons-publications/bridges-1st-edition-activities/5',
    plan: '5 min mental warm-up · 10 min teacher example · 10 min book and discussion · 20 min notebook · 5 min exit check',
    activity: 'At the arithmetic table',
    steps: [
      ['Try it on scratch paper', tasks[weekday]],
      [page.related ? 'Connect the book to our lesson' : 'Work with the book', practiceDirections],
      ['Check one answer before the bell', 'Choose a notebook problem you found tricky. ' +
       (lesson?.items?.[0]?.hint ? 'For a reminder of today’s method: ' + lesson.items[0].hint + ' ' : '') +
       'Show a second calculation, diagram or estimate that helps you decide whether your answer is reasonable.']
    ]
  };
}
