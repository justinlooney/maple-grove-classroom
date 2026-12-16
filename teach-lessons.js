// Narrated "Show me" lessons. Each step is spoken and shown as a caption while its picture is drawn.
// Picture types are drawn by teach.js: eq, pv, bars, line, array, area, grid, fgrid, decgrid,
// coord, angle, table, prism and shapes.
const eq = (lines, hi = 'last', o = {}) => ({type: 'eq', lines, hi, ...o});
const PV4 = ['thousands', 'hundreds', 'tens', 'ones'];

export const lessons = {
 L01: {title: 'Place value', steps: [
  {say: 'Every digit in a number has a place. Each place is worth ten times the place to its right.', show: {type: 'pv', heads: PV4, digits: ['', '', '', '']}},
  {say: 'Look at 3,472. The 3 is in the thousands place, so it is worth 3,000.', show: {type: 'pv', heads: PV4, digits: [3, 4, 7, 2], hi: [0], note: '3 thousands = 3,000'}},
  {say: 'The 4 is in the hundreds place, worth 400. The 7 is in the tens place, worth 70. The 2 is 2 ones.', show: {type: 'pv', heads: PV4, digits: [3, 4, 7, 2], hi: [1, 2, 3], note: '400 + 70 + 2'}},
  {say: 'Put the values together and you have expanded form: 3,472 equals 3,000 plus 400 plus 70 plus 2.', show: eq(['3,472', '= 3,000 + 400 + 70 + 2'])},
  {say: 'When a digit moves one place to the left, it is worth ten times as much. Seven tens is 70, but seven hundreds is 700.', show: eq(['7 tens = 70', '7 hundreds = 700', '700 = 10 × 70'])},
  {say: 'Your turn: in 4,815, what is the 4 worth? It is in the thousands place, so it is worth 4,000.', show: {type: 'pv', heads: PV4, digits: [4, 8, 1, 5], hi: [0], note: '4 thousands = 4,000'}}
 ]},
 L02: {title: 'Rounding', steps: [
  {say: 'Rounding finds a nearby number that is easier to work with. Let’s round 47,382 to the nearest thousand.', show: eq(['Round 47,382', 'to the nearest thousand'], 0)},
  {say: 'First find the two thousands it falls between: 47,000 and 48,000.', show: {type: 'line', min: 47000, max: 48000, ticks: 10, labels: [[47000, '47,000'], [48000, '48,000']], points: [[47382, '47,382']]}},
  {say: 'The halfway point is 47,500. Our number, 47,382, comes before halfway.', show: {type: 'line', min: 47000, max: 48000, ticks: 10, labels: [[47000, '47,000'], [47500, '47,500'], [48000, '48,000']], points: [[47382, '47,382']]}},
  {say: 'So it is closer to 47,000. 47,382 rounded to the nearest thousand is 47,000.', show: {type: 'line', min: 47000, max: 48000, ticks: 10, labels: [[47000, '47,000'], [48000, '48,000']], points: [[47382, '47,382']], jumps: [[47382, 47000, 'closer']]}},
  {say: 'A quick check: look at the digit just to the right of the place you are rounding to. Here it is a 3. Less than 5 rounds down; 5 or more rounds up.', show: {type: 'pv', heads: ['ten thousands', 'thousands', 'hundreds', 'tens', 'ones'], digits: [4, 7, 3, 8, 2], hi: [2], note: '3 is less than 5, so round down'}}
 ]},
 L03: {title: 'Adding and subtracting with regrouping', steps: [
  {say: 'To subtract 1,867 from 5,042, line up the places and start with the ones.', show: eq(['  5 0 4 2', '− 1 8 6 7'], -1, {mono: true})},
  {say: 'We can’t take 7 ones from 2 ones. Trade 1 ten for 10 ones. Now there are 3 tens and 12 ones. 12 minus 7 is 5.', show: eq(['  5 0 3 12', '− 1 8 6  7', '        5'], 'last', {mono: true})},
  {say: 'Next the tens: 3 tens minus 6 tens won’t work, and the hundreds place is empty. Trade 1 thousand for 10 hundreds, then 1 hundred for 10 tens.', show: eq(['  4 9 13 12', '− 1 8  6  7'], -1, {mono: true})},
  {say: 'Now subtract each place: 13 minus 6 is 7 tens, 9 minus 8 is 1 hundred, and 4 minus 1 is 3 thousands. The answer is 3,175.', show: eq(['  4 9 13 12', '− 1 8  6  7', '  3 1  7  5'], 'last', {mono: true})},
  {say: 'Check by adding: 3,175 plus 1,867 equals 5,042. It matches, so the subtraction is right.', show: eq(['3,175 + 1,867 = 5,042', 'It matches ✓'])},
  {say: 'Adding works the same way in reverse. When a column adds to 10 or more, carry one to the next place.', show: eq(['  1 1', '  4 6 8', '+ 3 5 7', '  8 2 5'], 'last', {mono: true})}
 ]},
 L04: {title: 'Multiplying with arrays', steps: [
  {say: 'Multiplication counts equal groups. 7 times 13 means 7 rows with 13 in each row.', show: {type: 'array', rows: 7, cols: 13}},
  {say: 'Thirteen is easier to handle in two parts: 10 and 3. Split the array between them.', show: {type: 'array', rows: 7, cols: 13, split: 10}},
  {say: 'The left part is 7 times 10, which is 70. The right part is 7 times 3, which is 21.', show: {type: 'array', rows: 7, cols: 13, split: 10, labels: ['7 × 10 = 70', '7 × 3 = 21']}},
  {say: 'Add the parts: 70 plus 21 is 91. So 7 times 13 is 91.', show: eq(['7 × 13 = 7 × (10 + 3)', '= 70 + 21', '= 91'])},
  {say: 'Bigger numbers split the same way: 6 times 214 is 6 times 200, plus 6 times 10, plus 6 times 4. That is 1,200 plus 60 plus 24, or 1,284.', show: eq(['6 × 214', '= 1,200 + 60 + 24', '= 1,284'])}
 ]},
 L05: {title: 'Multiplying two-digit numbers', steps: [
  {say: 'To multiply 34 by 26, split each number into tens and ones: 34 is 30 and 4, and 26 is 20 and 6.', show: {type: 'area', w: [30, 4], h: [20, 6]}},
  {say: 'Each box is a partial product. The big box is 30 times 20, which is 600.', show: {type: 'area', w: [30, 4], h: [20, 6], cells: [['600']], hi: [0, 0]}},
  {say: '30 times 6 is 180. 4 times 20 is 80. And 4 times 6 is 24.', show: {type: 'area', w: [30, 4], h: [20, 6], cells: [['600', '80'], ['180', '24']]}},
  {say: 'Add all four partial products: 600 plus 180 plus 80 plus 24 is 884.', show: eq(['600 + 180 + 80 + 24', '= 884'])},
  {say: 'The standard algorithm does the same work in two rows: 34 times 6 is 204, and 34 times 20 is 680. 204 plus 680 is 884.', show: eq(['    34', '  × 26', '   204', '+  680', '   884'], 'last', {mono: true})}
 ]},
 L06: {title: 'Long division', steps: [
  {say: 'Let’s divide 1,457 by 6. We work from the left, one place at a time.', show: eq(['1,457 ÷ 6'], 0)},
  {say: '6 doesn’t fit into 1, so look at 14. 6 fits into 14 two times, which is 12. 14 minus 12 leaves 2.', show: eq(['14 ÷ 6 → 2', '2 × 6 = 12', '14 − 12 = 2'])},
  {say: 'Bring down the 5 to make 25. 6 fits into 25 four times, which is 24, leaving 1.', show: eq(['25 ÷ 6 → 4', '4 × 6 = 24', '25 − 24 = 1'])},
  {say: 'Bring down the 7 to make 17. 6 fits two times, which is 12, leaving 5. Nothing is left to bring down, so 5 is the remainder.', show: eq(['17 ÷ 6 → 2', '2 × 6 = 12', '17 − 12 = 5'])},
  {say: 'The quotient is 242 with a remainder of 5. Check: 242 times 6 is 1,452, and 1,452 plus 5 is 1,457.', show: eq(['1,457 ÷ 6 = 242 R 5', '242 × 6 + 5 = 1,457 ✓'])},
  {say: 'The same steps work with a two-digit divisor. Estimate each step with friendly numbers: to divide 126 by 24, think 125 divided by 25, which is about 5.', show: eq(['126 ÷ 24', 'think 125 ÷ 25 = 5'])}
 ]},
 L07: {title: 'Factors, multiples and primes', steps: [
  {say: 'Factors are numbers that multiply to make a number. 24 can be made as 1 times 24, 2 times 12, 3 times 8, and 4 times 6.', show: eq(['1 × 24    2 × 12', '3 × 8      4 × 6'], -1)},
  {say: 'Each factor pair is an array. Here are 4 rows of 6.', show: {type: 'array', rows: 4, cols: 6}},
  {say: 'A prime number has exactly two factors: 1 and itself. 13 is prime. The only array is one row of 13.', show: {type: 'array', rows: 1, cols: 13}},
  {say: 'Multiples are what you get when you skip-count. The multiples of 6 are 6, 12, 18, 24, 30, and so on.', show: {type: 'line', min: 0, max: 36, ticks: 6, labels: [[0, '0'], [6, '6'], [12, '12'], [18, '18'], [24, '24'], [30, '30'], [36, '36']], jumps: [[0, 6, '+6'], [6, 12, '+6'], [12, 18, '+6'], [18, 24, '+6']]}},
  {say: 'The greatest common factor is the largest factor two numbers share. 24 and 36 both have 12 as a factor, and nothing bigger, so their greatest common factor is 12.', show: eq(['24: 1, 2, 3, 4, 6, 8, 12, 24', '36: 1, 2, 3, 4, 6, 9, 12, 18, 36', 'greatest shared factor: 12'], 'last', {size: 20})}
 ]},
 L08: {title: 'Expressions and two-step problems', steps: [
  {say: 'When an expression has more than one operation, the order matters. Do what is inside parentheses first. Then multiply and divide from left to right. Then add and subtract.', show: eq(['1. parentheses', '2. × and ÷, left to right', '3. + and −, left to right'], -1)},
  {say: 'In 5 plus 2 times 4, multiply first: 2 times 4 is 8. Then 5 plus 8 is 13.', show: eq(['5 + 2 × 4', '= 5 + 8', '= 13'])},
  {say: 'Parentheses change the order. In 5 plus 2, times 4, add first: 5 plus 2 is 7. Then 7 times 4 is 28.', show: eq(['(5 + 2) × 4', '= 7 × 4', '= 28'])},
  {say: 'Many word problems have two steps. A box holds 24 pencils. A teacher buys 6 boxes and gives away 35 pencils. How many are left?', show: eq(['6 boxes of 24 pencils', 'gives away 35', 'how many are left?'], -1)},
  {say: 'Step one: 6 times 24 is 144 pencils. Step two: 144 minus 35 is 109. As one expression: 6 times 24, minus 35, equals 109.', show: eq(['6 × 24 = 144', '144 − 35 = 109', '6 × 24 − 35 = 109'])}
 ]},
 L09: {title: 'Mean, median, mode and range', steps: [
  {say: 'Five paper gliders flew 8, 5, 9, 5 and 13 feet. Let’s describe this data.', show: {type: 'line', min: 0, max: 14, ticks: 14, labels: [[0, '0'], [5, '5'], [10, '10'], [14, '14']], points: [[5, '5 (twice)'], [8, '8'], [9, ''], [13, '13']]}},
  {say: 'The range is the spread: the largest value minus the smallest. 13 minus 5 is 8 feet.', show: eq(['range = 13 − 5', '= 8 feet'])},
  {say: 'The median is the middle value when the data are in order: 5, 5, 8, 9, 13. The middle one is 8.', show: eq(['5, 5, 8, 9, 13', 'median = 8'])},
  {say: 'The mean shares the total equally. 8 plus 5 plus 9 plus 5 plus 13 is 40. 40 divided by 5 flights is 8 feet.', show: eq(['8 + 5 + 9 + 5 + 13 = 40', '40 ÷ 5 = 8', 'mean = 8 feet'])},
  {say: 'The mode is the value that appears most often. Here, 5 appears twice, so the mode is 5.', show: eq(['5 appears twice', 'mode = 5'])}
 ]},
 L10: {title: 'What fractions mean', steps: [
  {say: 'A fraction names equal parts of a whole. The bottom number tells how many equal parts the whole has. The top number tells how many parts we mean.', show: {type: 'bars', bars: [{parts: 4, shaded: 3, label: '3/4'}]}},
  {say: 'On a number line from 0 to 1, cut the space into 4 equal parts. Three fourths is the third mark.', show: {type: 'line', min: 0, max: 1, ticks: 4, labels: [[0, '0'], [1, '1']], points: [[0.75, '3/4']]}},
  {say: 'To compare 3/5 and 4/8, compare each one with one half.', show: {type: 'bars', bars: [{parts: 5, shaded: 3, label: '3/5'}, {parts: 8, shaded: 4, label: '4/8'}, {parts: 2, shaded: 1, label: '1/2', color: 2}]}},
  {say: '4/8 is exactly one half. 3/5 is more than one half. So 3/5 is greater than 4/8.', show: eq(['4/8 = 1/2', '3/5 > 1/2', 'so 3/5 > 4/8'])},
  {say: 'Another way is a common denominator. 3/5 equals 24/40, and 4/8 equals 20/40. 24 fortieths is more than 20 fortieths.', show: eq(['3/5 = 24/40', '4/8 = 20/40', '24/40 > 20/40'])}
 ]},
 L11: {title: 'Equivalent fractions', steps: [
  {say: 'Equivalent fractions name the same amount using different-sized pieces. 3/4 and 9/12 cover the same part of the bar.', show: {type: 'bars', bars: [{parts: 4, shaded: 3, label: '3/4'}, {parts: 12, shaded: 9, label: '9/12'}]}},
  {say: 'Cut each fourth into 3 equal pieces. There are now 12 pieces, and 9 of them are shaded.', show: {type: 'bars', bars: [{parts: 4, shaded: 3, label: '3/4'}, {parts: 12, shaded: 9, label: '9/12', hi: true}]}},
  {say: 'That is the same as multiplying the top and bottom by 3. Three times 3 is 9, and 4 times 3 is 12.', show: eq(['3/4 = (3 × 3)/(4 × 3)', '= 9/12'])},
  {say: 'To simplify a fraction, divide the top and bottom by a common factor. 18 and 24 can both be divided by 6, so 18/24 equals 3/4.', show: eq(['18 ÷ 6 = 3', '24 ÷ 6 = 4', '18/24 = 3/4'])},
  {say: 'An improper fraction is more than one whole. 11/4 is 8 fourths, which make 2 wholes, plus 3 fourths more. So 11/4 equals 2 and 3/4.', show: {type: 'bars', bars: [{parts: 4, shaded: 4, label: '1'}, {parts: 4, shaded: 4, label: '1'}, {parts: 4, shaded: 3, label: '3/4'}]}}
 ]},
 L12: {title: 'Adding and subtracting like fractions', steps: [
  {say: 'When the pieces are the same size, add or subtract the number of pieces. 3/8 plus 2/8 is 5/8. The denominator stays 8.', show: {type: 'bars', bars: [{parts: 8, shaded: 3, label: '3/8'}, {parts: 8, shaded: 2, label: '2/8'}, {parts: 8, shaded: 5, label: '5/8', hi: true}]}},
  {say: 'Now mixed numbers: 2 and 3/8 plus 1 and 7/8. Add the wholes first: 2 plus 1 is 3.', show: eq(['2 3/8 + 1 7/8', 'wholes: 2 + 1 = 3'])},
  {say: 'Then add the eighths: 3/8 plus 7/8 is 10/8. Ten eighths is one whole and 2/8 more.', show: {type: 'bars', bars: [{parts: 8, shaded: 8, label: '8/8 = 1'}, {parts: 8, shaded: 2, label: '2/8'}]}},
  {say: 'So the total is 3 plus 1 and 2/8, which is 4 and 2/8. That simplifies to 4 and 1/4.', show: eq(['3 + 1 2/8 = 4 2/8', '= 4 1/4'])},
  {say: 'To subtract 2 and 3/4 from 5 and 1/4, you need more fourths. Trade 1 whole for 4/4: 5 and 1/4 becomes 4 and 5/4. Now 4 and 5/4 minus 2 and 3/4 is 2 and 2/4, or 2 and 1/2.', show: eq(['5 1/4 = 4 5/4', '4 5/4 − 2 3/4 = 2 2/4', '= 2 1/2'])}
 ]},
 L13: {title: 'Adding unlike fractions', steps: [
  {say: 'Thirds and fourths are different-sized pieces, so we can’t add 1/3 and 1/4 by counting pieces yet.', show: {type: 'bars', bars: [{parts: 3, shaded: 1, label: '1/3'}, {parts: 4, shaded: 1, label: '1/4'}]}},
  {say: 'Find a common denominator. 12 works, because both 3 and 4 divide into 12.', show: eq(['3 × 4 = 12', 'common denominator: 12'])},
  {say: '1/3 is the same as 4/12, and 1/4 is the same as 3/12.', show: {type: 'bars', bars: [{parts: 12, shaded: 4, label: '1/3 = 4/12'}, {parts: 12, shaded: 3, label: '1/4 = 3/12'}]}},
  {say: 'Now the pieces match. 4/12 plus 3/12 is 7/12.', show: {type: 'bars', bars: [{parts: 12, shaded: 7, label: '7/12', hi: true}]}},
  {say: 'Check with a benchmark: 1/3 plus 1/4 should be a little more than one half, which is 6/12. 7/12 makes sense.', show: {type: 'line', min: 0, max: 1, ticks: 12, labels: [[0, '0'], [0.5, '1/2'], [1, '1']], points: [[7 / 12, '7/12']]}}
 ]},
 L14: {title: 'Multiplying fractions', steps: [
  {say: '4 times 2/3 means 4 groups of 2/3.', show: {type: 'bars', bars: [0, 1, 2, 3].map(() => ({parts: 3, shaded: 2}))}},
  {say: 'Count the shaded thirds: 2, 4, 6, 8. That is 8/3, which is 2 and 2/3.', show: eq(['4 × 2/3 = 8/3', '= 2 2/3'])},
  {say: 'A fraction of a fraction: 1/2 of 3/4. First shade 3/4 of a square, then take half of that shaded part.', show: {type: 'fgrid', rows: 2, cols: 4, a: 3, b: 1, label: 'dark: 3 of 8 equal pieces'}},
  {say: 'The darkest part is 3 of the 8 equal pieces. So 1/2 of 3/4 is 3/8. Multiply the tops, then multiply the bottoms.', show: eq(['1/2 × 3/4', '= (1 × 3)/(2 × 4)', '= 3/8'])},
  {say: 'A fraction of a set works the same way. 2/3 of 12 eggs: split the 12 into 3 equal groups of 4. Two groups make 8 eggs.', show: {type: 'array', rows: 3, cols: 4, groups: 3}}
 ]},
 L15: {title: 'Decimal place value', steps: [
  {say: 'Decimals show parts of one whole. To the right of the decimal point are tenths, hundredths and thousandths.', show: {type: 'pv', heads: ['ones', 'tenths', 'hundredths', 'thousandths'], digits: [2, 4, 1, 5], point: 0, note: '2.415'}},
  {say: 'This square is one whole cut into 100 equal parts. 37 shaded parts is 37 hundredths, written 0.37.', show: {type: 'decgrid', shaded: 37, label: '0.37'}},
  {say: '0.5 and 0.50 are the same amount. 5 tenths fills the same space as 50 hundredths.', show: {type: 'decgrid', shaded: 50, label: '0.5 = 0.50'}},
  {say: 'To compare 0.45 and 0.5, write both with two places: 0.45 and 0.50. 50 hundredths is more, so 0.5 is greater.', show: eq(['0.45 and 0.50', '0.5 is greater'])},
  {say: 'To round 4.648 to the nearest tenth, look at the next digit, the hundredths. It is 4, which is less than 5, so round down to 4.6.', show: {type: 'pv', heads: ['ones', 'tenths', 'hundredths', 'thousandths'], digits: [4, 6, 4, 8], point: 0, hi: [2], note: '4.648 → 4.6'}}
 ]},
 L16: {title: 'Adding and subtracting decimals', steps: [
  {say: 'To add decimals, line up the decimal points so tenths add to tenths and hundredths to hundredths.', show: eq(['  1.341', '+ 0.570', '  1.911'], 'last', {mono: true})},
  {say: 'You can write a zero in an empty place. 0.57 is the same as 0.570, and the zero helps keep the columns straight.', show: eq(['0.57 = 0.570'])},
  {say: 'Money works the same way: 4 dollars 75 plus 2 dollars 60 is 7 dollars 35.', show: eq(['  $4.75', '+ $2.60', '  $7.35'], 'last', {mono: true})},
  {say: 'To subtract 3 dollars 47 from 10 dollars, write 10 dollars as 10.00. Think in cents: 1,000 minus 347 is 653 cents, or 6 dollars 53.', show: eq(['$10.00 − $3.47', '1,000 − 347 = 653 cents', '= $6.53'])},
  {say: 'Estimate to check. 10 dollars minus about 3 dollars 50 is about 6 dollars 50. Our answer is close, so it makes sense.', show: eq(['$10 − $3.50 ≈ $6.50', '$6.53 is close ✓'])}
 ]},
 L17: {title: 'Multiplying decimals', steps: [
  {say: '0.3 times 0.4: on a 10 by 10 grid, shade 3 columns and 4 rows. The overlap is 12 small squares out of 100, or 0.12.', show: {type: 'fgrid', rows: 10, cols: 10, a: 3, b: 4, label: '0.3 × 0.4 = 0.12'}},
  {say: 'For 2.35 times 1.2, estimate first. 2.35 is about 2.4, and 1.2 is a little more than 1, so the answer is a little more than 2.4.', show: eq(['2.35 × 1.2', 'a little more than 2.4'])},
  {say: 'Multiply as if there were no decimal points: 235 times 12 is 2,820.', show: eq(['235 × 12 = 2,820'])},
  {say: 'Count the decimal places in the factors: 2.35 has two, and 1.2 has one. That makes three, so the product is 2.820, or 2.82.', show: eq(['2 places + 1 place = 3 places', '2.820 = 2.82'])},
  {say: 'Check with the estimate: 2.82 is a little more than 2.4. It makes sense.', show: eq(['2.82 ✓'])}
 ]},
 L18: {title: 'Dividing decimals', steps: [
  {say: 'Sharing money equally: 6 yards of ribbon cost 6 dollars 24. Each yard costs 6.24 divided by 6, which is 1 dollar 4 cents.', show: eq(['$6.24 ÷ 6 = $1.04'])},
  {say: 'To divide by a decimal, make the divisor a whole number. For 2.16 divided by 0.18, multiply both numbers by 100.', show: eq(['2.16 ÷ 0.18', '= 216 ÷ 18'])},
  {say: '216 divided by 18 is 12. So 12 pieces that are 0.18 meters long fit in 2.16 meters.', show: eq(['216 ÷ 18 = 12'])},
  {say: 'Multiplying both numbers by the same power of ten doesn’t change the answer, just like making an equivalent fraction.', show: eq(['2.16 / 0.18 = 216 / 18'])},
  {say: 'Check: 12 times 0.18 is 2.16. It matches.', show: eq(['12 × 0.18 = 2.16 ✓'])}
 ]},
 L19: {title: 'Converting measurements', steps: [
  {say: 'To change a big unit into a smaller unit, multiply. One foot is 12 inches.', show: {type: 'table', head: ['feet', 'inches'], rows: [[1, 12], [2, 24], [3, 36], [4, 48]]}},
  {say: '4 feet 7 inches: 4 times 12 is 48 inches, plus 7 more is 55 inches.', show: {type: 'table', head: ['feet', 'inches'], rows: [[1, 12], [2, 24], [3, 36], [4, 48]], hi: 3, note: '48 + 7 = 55 inches'}},
  {say: 'To change a small unit into a bigger unit, divide. 2,875 grams divided by 1,000 is 2.875 kilograms.', show: eq(['1 kilogram = 1,000 grams', '2,875 ÷ 1,000 = 2.875 kg'])},
  {say: 'Metric units go by tens. One meter is 100 centimeters, or 1,000 millimeters.', show: {type: 'table', head: ['meters', 'centimeters', 'millimeters'], rows: [[1, 100, 1000], [2, 200, 2000], [3, 300, 3000]]}},
  {say: 'For liquids: 1 gallon is 4 quarts, 1 quart is 2 pints, and 1 pint is 2 cups. So 1 gallon is 16 cups.', show: {type: 'table', head: ['gallons', 'quarts', 'pints', 'cups'], rows: [[1, 4, 8, 16]], note: '1 gallon = 16 cups'}}
 ]},
 L20: {title: 'Elapsed time', steps: [
  {say: 'A bus leaves at 10:27 and arrives at 12:40. How much time passes? Use a timeline and jump to friendly times.', show: {type: 'line', min: 0, max: 180, ticks: 6, labels: [[0, '10:00'], [60, '11:00'], [120, '12:00'], [180, '1:00']], points: [[27, '10:27'], [160, '12:40']]}},
  {say: 'From 10:27 to 11:00 is 33 minutes.', show: {type: 'line', min: 0, max: 180, ticks: 6, labels: [[0, '10:00'], [60, '11:00'], [120, '12:00'], [180, '1:00']], points: [[27, '10:27'], [160, '12:40']], jumps: [[27, 60, '33 min']]}},
  {say: 'From 11:00 to 12:00 is 60 minutes, and from 12:00 to 12:40 is 40 minutes.', show: {type: 'line', min: 0, max: 180, ticks: 6, labels: [[0, '10:00'], [60, '11:00'], [120, '12:00'], [180, '1:00']], points: [[27, '10:27'], [160, '12:40']], jumps: [[27, 60, '33'], [60, 120, '60'], [120, 160, '40']]}},
  {say: 'Add the jumps: 33 plus 60 plus 40 is 133 minutes, which is 2 hours and 13 minutes.', show: eq(['33 + 60 + 40 = 133 minutes', '= 2 hours 13 minutes'])},
  {say: 'You can also work backward. A trip of 89 minutes ends at 10:39. Jump back 39 minutes to 10:00, then 50 more minutes to 9:10.', show: eq(['10:39 − 39 min = 10:00', '10:00 − 50 min = 9:10', '39 + 50 = 89 ✓'])}
 ]},
 L21: {title: 'Angles and triangles', steps: [
  {say: 'Angles are measured in degrees. A right angle is 90 degrees, like the corner of a sheet of paper.', show: {type: 'angle', deg: 90, label: 'right'}},
  {say: 'An acute angle is smaller than a right angle, less than 90 degrees.', show: {type: 'angle', deg: 40, label: 'acute'}},
  {say: 'An obtuse angle is bigger than a right angle but less than a straight line: between 90 and 180 degrees.', show: {type: 'angle', deg: 130, label: 'obtuse'}},
  {say: 'Angles that make a straight line add up to 180 degrees. If one is 87 degrees, the other is 180 minus 87, which is 93 degrees.', show: {type: 'angle', deg: 87, straight: true}},
  {say: 'The three angles of any triangle add up to 180 degrees. A triangle with one angle over 90 degrees is obtuse. If every angle is under 90, it is acute.', show: eq(['40° + 40° + 100° = 180°', 'one angle over 90°: obtuse'])},
  {say: 'Triangles are also named by their sides: equilateral has all sides equal, isosceles has at least two equal, and scalene has none equal.', show: eq(['equilateral: 3 equal sides', 'isosceles: at least 2 equal', 'scalene: no equal sides'], -1)}
 ]},
 L22: {title: 'Quadrilaterals and solids', steps: [
  {say: 'A quadrilateral has four straight sides. Different families are named by their sides and angles.', show: {type: 'shapes', names: ['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid']}},
  {say: 'A parallelogram has two pairs of parallel sides. A rectangle is a parallelogram with four right angles. A rhombus has four equal sides.', show: {type: 'shapes', names: ['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid'], hi: [1, 2, 3]}},
  {say: 'A square is both a rectangle and a rhombus. It has four right angles and four equal sides.', show: {type: 'shapes', names: ['square', 'rectangle', 'rhombus'], hi: [0], note: 'a square is a rectangle and a rhombus'}},
  {say: 'In this book, a trapezoid has exactly one pair of parallel sides.', show: {type: 'shapes', names: ['trapezoid'], hi: [0], note: 'exactly one pair of parallel sides'}},
  {say: 'Solid shapes: a prism has two matching bases joined by rectangles. A pyramid has one base and triangle faces that meet at a point called the apex. A triangular prism has 2 triangles and 3 rectangles, so 5 faces.', show: eq(['prism: 2 bases + rectangles', 'pyramid: 1 base + triangles', 'triangular prism: 2 + 3 = 5 faces'], 'last', {size: 22})}
 ]},
 L23: {title: 'Perimeter and area', steps: [
  {say: 'Perimeter is the distance around a shape. Area is how many square units cover it. Here is a rectangle 9 units long and 6 units wide.', show: {type: 'grid', w: 9, h: 6}},
  {say: 'To find the perimeter, add all four sides: 9 plus 6 plus 9 plus 6 is 30 units.', show: {type: 'grid', w: 9, h: 6, outline: true}},
  {say: 'To find the area, count rows of squares: 6 rows of 9 is 6 times 9, which is 54 square units.', show: {type: 'grid', w: 9, h: 6, shade: true}},
  {say: 'For an odd-shaped garden, split it into rectangles or subtract a missing corner. A 16 by 12 garden with a 2 by 3 corner cut away has 192 minus 6, which is 186 square feet.', show: eq(['16 × 12 = 192', '2 × 3 = 6', '192 − 6 = 186 sq ft'])},
  {say: 'Area works with fraction sides too. A mat 1 and a half by 2 and a half feet has an area of 3 and 3 fourths square feet.', show: eq(['1½ × 2½ = 3¾ square feet'])}
 ]},
 L24: {title: 'Volume', steps: [
  {say: 'Volume measures how many unit cubes fill a solid. This box is 4 cubes long, 3 cubes deep and 2 cubes high.', show: {type: 'prism', l: 4, w: 3, h: 2}},
  {say: 'One layer is 4 by 3, which is 12 cubes.', show: {type: 'prism', l: 4, w: 3, h: 1, hiLayer: 0, label: '1 layer = 12'}},
  {say: 'There are 2 layers, so the volume is 12 times 2, which is 24 cubic units.', show: {type: 'prism', l: 4, w: 3, h: 2, label: '12 × 2 = 24'}},
  {say: 'That is why volume equals length times width times height, or the area of the base times the height.', show: eq(['V = l × w × h', '= 4 × 3 × 2 = 24'])},
  {say: 'If two boxes are joined, find each volume and add. 3 by 4 by 2 is 24, and 2 by 2 by 1 is 4, so together they are 28 cubic units.', show: eq(['3 × 4 × 2 = 24', '2 × 2 × 1 = 4', '24 + 4 = 28'])}
 ]},
 L25: {title: 'The coordinate grid', steps: [
  {say: 'A coordinate grid has two number lines that meet at zero. That point, zero comma zero, is called the origin.', show: {type: 'coord', points: [[0, 0, '(0, 0)']]}},
  {say: 'To plot 5 comma 4, start at the origin. The first number says go 5 to the right. The second says go 4 up.', show: {type: 'coord', path: [[0, 0], [5, 0], [5, 4]], points: [[5, 4, '(5, 4)']]}},
  {say: 'From 5 comma 4, move 4 right and 4 up to reach 9 comma 8.', show: {type: 'coord', path: [[5, 4], [9, 4], [9, 8]], points: [[5, 4, '(5, 4)'], [9, 8, '(9, 8)']]}},
  {say: 'Along a grid line, the distance is a subtraction. From 5 comma 4 to 9 comma 4 is 9 minus 5, which is 4 units.', show: {type: 'coord', path: [[5, 4], [9, 4]], points: [[5, 4, '(5, 4)'], [9, 4, '(9, 4)']]}},
  {say: 'Points can show data. On a graph of weeks and plant height, the point 2 comma 8 means the plant was 8 inches tall in week 2.', show: {type: 'coord', points: [[1, 4, ''], [2, 8, '(2, 8)', 'below'], [4, 9, '']], path: [[1, 4], [2, 8], [4, 9]]}}
 ]},
 L26: {title: 'Patterns and rules', steps: [
  {say: 'Look at how the outputs change. When the input goes up by 1, what happens to the output?', show: {type: 'table', head: ['input n', 'output'], rows: [[0, 5], [1, 8], [2, 11], [3, 14]]}},
  {say: 'The outputs grow by 3 each time, and when n is zero the output is 5.', show: {type: 'table', head: ['input n', 'output'], rows: [[0, 5], [1, 8], [2, 11], [3, 14]], note: '+3 each step, starts at 5'}},
  {say: 'So the rule is 3 times n, plus 5. Test it: when n is 2, 3 times 2 plus 5 is 11. It matches the table.', show: eq(['rule: 3 × n + 5', 'n = 2: 3 × 2 + 5 = 11 ✓'])},
  {say: 'Now use the rule for a new input. When n is 10, 3 times 10 plus 5 is 35.', show: eq(['n = 10: 3 × 10 + 5 = 35'])},
  {say: 'Compare two patterns. Adding 2 from 0 gives 0, 2, 4, 6. Adding 6 from 0 gives 0, 6, 12, 18. Each term in the second is 3 times the matching term in the first.', show: {type: 'table', head: ['add 2', 'add 6'], rows: [[0, 0], [2, 6], [4, 12], [6, 18]], note: 'second = 3 × first'}}
 ]},
 L27: {title: 'Dividing with unit fractions', steps: [
  {say: '1/3 divided by 2 means split one third into 2 equal parts. Each part is 1/6.', show: {type: 'bars', bars: [{parts: 3, shaded: 1, label: '1/3'}, {parts: 6, shaded: 1, label: '1/6', hi: true}]}},
  {say: 'Check by multiplying: 2 times 1/6 is 2/6, which is 1/3.', show: eq(['2 × 1/6 = 2/6 = 1/3 ✓'])},
  {say: '6 divided by 1/2 asks: how many halves fit in 6? Each whole has 2 halves, so 6 wholes have 12 halves.', show: {type: 'line', min: 0, max: 6, ticks: 12, labels: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']]}},
  {say: 'Check: 12 times 1/2 is 6.', show: eq(['6 ÷ 1/2 = 12', '12 × 1/2 = 6 ✓'])},
  {say: 'A story: you have 3 cups of oats, and each serving uses 1/4 cup. 3 divided by 1/4 is 12 servings.', show: eq(['3 ÷ 1/4 = 12 servings'])}
 ]},
 L29: {title: 'Scaling: bigger or smaller?', steps: [
  {say: 'Multiplying can stretch a number or shrink it. Multiplying 4 by a number greater than 1 makes the product bigger than 4: 3 times 4 is 12.', show: eq(['3 × 4 = 12', '12 > 4'])},
  {say: 'Multiplying by a fraction less than 1 makes the product smaller. Two thirds times 4 means only two thirds of 4, so it must be less than 4.', show: {type: 'line', min: 0, max: 5, ticks: 15, labels: [[0, '0'], [4, '4'], [5, '5']], points: [[8 / 3, '2/3 × 4'], [4, '']]}},
  {say: 'Multiplying by exactly 1 keeps the same size. 4/4 equals 1, so 4/4 times 5 is exactly 5.', show: eq(['4/4 = 1', '4/4 × 5 = 5'])},
  {say: 'Now compare without calculating. Is 7/5 times 6 more or less than 6? 7/5 is more than 1, because 7 is more than 5. So the product is more than 6.', show: eq(['7/5 > 1', 'so 7/5 × 6 > 6'])},
  {say: '7/8 times 12 is less than 12. It is missing one eighth of a full 12. But 1 and 1/8 times 12 is more than 12, because it adds an eighth.', show: {type: 'bars', width: 320, bars: [{parts: 8, shaded: 7, label: '7/8 of 12'}, {parts: 8, shaded: 8, label: '12'}, {parts: 9, shaded: 9, scale: 9 / 8, label: '1 1/8 of 12', hi: true}]}},
  {say: 'Comparing group sizes works the same way. Group B is 3/4 the size of a group of 12. 3/4 is less than 1, so group B is smaller: 3/4 of 12 is 9.', show: {type: 'bars', bars: [{parts: 12, shaded: 12, label: 'A = 12'}, {parts: 12, shaded: 9, label: 'B = 9', hi: true}]}}
 ]},
 L30: {title: 'Reading scales and line graphs', steps: [
  {say: 'A scale is a number line with marks. First find what each space is worth. On this thermometer, the first mark is 78 degrees and each mark is 2 degrees higher.', show: {type: 'line', min: 78, max: 98, ticks: 10, labels: [[78, '78°'], [88, '88°'], [98, '98°']], points: [[78, 'mark 1']]}},
  {say: 'Mark 10 is 9 spaces past the first mark. 9 spaces times 2 degrees is 18 degrees, and 78 plus 18 is 96 degrees.', show: {type: 'line', min: 78, max: 98, ticks: 10, labels: [[78, '78°'], [88, '88°'], [98, '98°']], points: [[78, 'mark 1'], [96, 'mark 10 = 96°']], jumps: [[78, 96, '9 spaces × 2° = 18°']]}},
  {say: 'To describe a change, subtract the start from the end. At breakfast it was 78 degrees and by noon it was 87 degrees. It rose 87 minus 78, which is 9 degrees.', show: eq(['87° − 78° = 9°', 'it rose 9 degrees'])},
  {say: 'A line graph shows how a measurement changes over time. A rain gauge reads 1, 1.5, 1.25 and 2 inches at hours 0, 1, 2 and 3. Each point is (hour, inches).', show: {type: 'coord', size: 10, xUnit: 0.5, yUnit: 0.25, xTitle: 'hour', yTitle: 'inches', points: [[0, 4, '1', 'below'], [2, 6, '1.5'], [4, 5, '1.25', 'below'], [6, 8, '2']], path: [[0, 4], [2, 6], [4, 5], [6, 8]]}},
  {say: 'Read the graph by comparing points. From hour 1 to hour 2 the line goes down, from 1.5 to 1.25 inches: a fall of 0.25 inch. The highest point is at hour 3.', show: {type: 'coord', size: 10, xUnit: 0.5, yUnit: 0.25, xTitle: 'hour', yTitle: 'inches', points: [[2, 6, '1.5'], [4, 5, '1.25', 'below'], [6, 8, 'highest: 2']], path: [[0, 4], [2, 6], [4, 5], [6, 8]]}},
  {say: 'Halfway along a segment, the height is halfway between its ends. Between 1.25 and 2 inches, halfway is 1.625 inches, because 1.25 plus 2 is 3.25, and half of that is 1.625.', show: eq(['(1.25 + 2) ÷ 2', '= 3.25 ÷ 2', '= 1.625 inches'])}
 ]},
 L31: {title: 'Map scales and routes', steps: [
  {say: 'A map key tells what one square stands for. On this map, 1 square stands for 3 miles.', show: {type: 'coord', size: 10, points: [[1, 1, 'start']]}},
  {say: 'A route runs 8 squares east. Each square is 3 miles, so the route is 8 times 3, which is 24 miles.', show: {type: 'coord', size: 10, path: [[1, 1], [9, 1]], points: [[1, 1, 'start'], [9, 1, '8 squares']]}},
  {say: 'A two-leg route goes 8 squares east and then 5 squares north. Count all the squares first: 8 plus 5 is 13 squares.', show: {type: 'coord', size: 10, path: [[1, 1], [9, 1], [9, 6]], points: [[1, 1, 'start'], [9, 6, '8 + 5 = 13 squares']]}},
  {say: 'Then use the scale: 13 squares times 3 miles is 39 miles.', show: eq(['8 + 5 = 13 squares', '13 × 3 = 39 miles'])},
  {say: 'You can also find each leg in miles and add: 24 miles east plus 15 miles north is 39 miles. Both ways agree.', show: eq(['8 × 3 = 24', '5 × 3 = 15', '24 + 15 = 39 miles ✓'])}
 ]},
 L28: {title: 'Percents and chance', steps: [
  {say: 'Percent means out of 100. If 20 of 100 squares are shaded, that is 20 percent.', show: {type: 'decgrid', shaded: 20, label: '20 out of 100 = 20%'}},
  {say: 'One fourth is 25 hundredths, or 25 percent. One half is 50 percent.', show: {type: 'decgrid', shaded: 25, label: '1/4 = 25/100 = 25%'}},
  {say: 'Probability compares the outcomes you want with all possible outcomes. A bag holds 1 red counter and 3 blue ones. The chance of drawing red is 1 out of 4.', show: eq(['1 red, 3 blue', 'chance of red = 1/4'])},
  {say: 'If you draw 40 times, putting the counter back each time, you would expect about 1/4 of 40, or 10 reds. Real results can be a little different.', show: eq(['1/4 × 40 = 10', 'expect about 10 reds'])}
 ]}
};

// Fifth-grade arithmetic lesson day → Show me lesson.
const ranges = [
 [1, 2, 'L01'], [3, 4, 'L03'], [5, 6, 'L01'], [7, 7, 'L02'], [8, 8, 'L01'], [9, 9, 'L02'], [10, 10, 'L01'], [11, 14, 'L03'], [15, 15, 'L08'],
 [16, 18, 'L04'], [19, 19, 'L05'], [20, 20, 'L04'], [21, 25, 'L05'], [26, 30, 'L06'], [31, 34, 'L07'], [35, 35, 'L08'],
 [36, 36, 'L09'], [37, 39, 'L30'], [40, 40, 'L09'], [41, 41, 'L03'], [42, 42, 'L05'], [43, 44, 'L06'], [45, 45, 'L08'], [46, 50, 'L10'], [51, 55, 'L11'], [56, 60, 'L12'],
 [61, 65, 'L13'], [66, 70, 'L12'], [71, 73, 'L14'], [74, 74, 'L29'], [75, 75, 'L14'], [76, 80, 'L15'], [81, 85, 'L16'], [86, 86, 'L12'], [87, 87, 'L10'],
 [88, 88, 'L15'], [89, 90, 'L16'], [91, 95, 'L17'], [96, 98, 'L18'], [99, 99, 'L09'], [100, 100, 'L18'], [101, 101, 'L10'], [102, 110, 'L19'], [111, 115, 'L20'], [116, 121, 'L21'],
 [122, 125, 'L22'], [126, 130, 'L23'], [131, 132, 'L31'], [133, 133, 'L19'], [134, 135, 'L23'], [136, 140, 'L24'], [141, 145, 'L25'], [146, 150, 'L26'], [151, 151, 'L30'], [152, 155, 'L09'],
 [156, 158, 'L27'], [159, 160, 'L14'], [161, 161, 'L28'], [162, 165, 'L08'], [166, 167, 'L28'], [168, 168, 'L29'], [169, 170, 'L08'],
 [171, 174, 'L09'], [175, 175, 'L30'], [176, 176, 'L01'], [177, 177, 'L29'], [178, 178, 'L16'], [179, 179, 'L25'], [180, 180, 'L08']
];
export function lessonForDay(day) { return ranges.find(([a, b]) => day >= a && day <= b)?.[2] || null; }

// ---- Grammar, science and writing ---------------------------------------------------
const w = (t, tag, k) => ({t, tag, k});
const row = (parts, mark) => ({parts, mark});
Object.assign(lessons, {
 G01: {title: 'Complete sentences', steps: [
  {say: 'A complete sentence has two parts. The subject tells who or what the sentence is about. The predicate tells what the subject does or is.', show: {type: 'sent', parts: [w('The folding door', 'subject'), w('rattled open.', 'predicate')]}},
  {say: 'Find the subject by asking who or what. What rattled? The folding door. Find the predicate by asking what it did. It rattled open.', show: {type: 'sent', parts: [w('The folding door', 'subject', 'hi'), w('rattled open.', 'predicate')], note: 'Who or what? → subject'}},
  {say: 'A group of words can paint a picture and still not be a sentence. Under the brass bell has no subject doing anything. The reader is left waiting.', show: {type: 'sent', rows: [row([w('Under the brass bell.', null, 'bad')], '✗')], note: 'Who did what? We don’t know yet.'}},
  {say: 'Add a subject and a predicate, and the thought is complete: Under the brass bell, a mouse slept.', show: {type: 'sent', rows: [row([w('Under the brass bell,'), w('a mouse', 'subject', 'add'), w('slept.', 'predicate', 'add')], '✓')]}},
  {say: 'Your turn: in “Our class map hung by the window,” the subject is our class map, and the predicate is hung by the window.', show: {type: 'sent', parts: [w('Our class map', 'subject'), w('hung by the window.', 'predicate')]}}
 ]},
 G02: {title: 'Fragments and run-ons', steps: [
  {say: 'A fragment is a piece of a sentence. “Because the bus was late” leaves us waiting. What happened because the bus was late?', show: {type: 'sent', rows: [row([w('Because the bus was late.', null, 'bad')], '✗')], note: 'Fragment: the thought is not finished.'}},
  {say: 'Fix a fragment by finishing the thought: Because the bus was late, we missed the bell.', show: {type: 'sent', rows: [row([w('Because the bus was late,'), w('we missed the bell.', null, 'add')], '✓')]}},
  {say: 'A run-on is the opposite problem. Two complete thoughts crash together with no boundary between them.', show: {type: 'sent', rows: [row([w('The bus stopped'), w('we climbed aboard.', null, 'bad')], '✗')], note: 'Run-on: two thoughts, no boundary.'}},
  {say: 'Give each thought its own sentence with a period. Or join them with a comma and a word like and, but or so.', show: {type: 'sent', rows: [row([w('The bus stopped.', null, 'add'), w('We climbed aboard.')], '✓'), row([w('The bus stopped,'), w('and', 'conjunction', 'add'), w('we climbed aboard.')], '✓')]}},
  {say: 'Check yourself: read each sentence alone. If it doesn’t make sense alone, it may be a fragment. If you can stop for breath in the middle, it may be a run-on.', show: {type: 'list', title: 'Check each sentence', items: ['Does it make sense by itself?', 'Does it have a subject and a predicate?', 'Is there only one complete thought,', 'or are two joined with a comma and and, but, or so?']}}
 ]},
 G03: {title: 'Subject–verb agreement', steps: [
  {say: 'The subject and verb must agree. One dog runs. Two dogs run. A singular subject takes a verb ending in s.', show: {type: 'sent', rows: [row([w('The dog', 'subject'), w('runs.', 'verb', 'hi')]), row([w('The dogs', 'subject'), w('run.', 'verb', 'hi')])]}},
  {say: 'Watch out for words between the subject and the verb. In “The box of pencils is on the desk,” the subject is box, not pencils.', show: {type: 'sent', parts: [w('The box', 'subject', 'hi'), w('of pencils'), w('is', 'verb', 'hi'), w('on the desk.')], note: 'One box → is'}},
  {say: 'Cross out the phrase in the middle and the agreement is easy to hear: The box is on the desk.', show: {type: 'sent', parts: [w('The box', 'subject'), w('of pencils', null, 'cut'), w('is', 'verb'), w('on the desk.')]}},
  {say: 'Two subjects joined by and make a plural, so they take the plural verb: Nora and Alex are partners.', show: {type: 'sent', parts: [w('Nora and Alex', 'subject'), w('are', 'verb', 'hi'), w('partners.')], note: 'Two people → are'}},
  {say: 'Your turn: “The pages of the atlas is torn” has a mistake. The subject is pages, which is plural, so it should be: The pages of the atlas are torn.', show: {type: 'sent', rows: [row([w('The pages'), w('of the atlas'), w('is', null, 'bad'), w('torn.')], '✗'), row([w('The pages', 'subject'), w('of the atlas'), w('are', 'verb', 'add'), w('torn.')], '✓')]}}
 ]},
 G04: {title: 'Compound sentences', steps: [
  {say: 'A compound sentence joins two complete thoughts. Each part could stand alone as its own sentence.', show: {type: 'sent', rows: [row([w('The rain stopped.', 'clause')]), row([w('We went outside.', 'clause')])]}},
  {say: 'To join them, use a comma and a coordinating conjunction. The common ones are for, and, nor, but, or, yet and so.', show: {type: 'sent', parts: [w('The rain stopped', 'clause'), w(','), w('so', 'conjunction', 'hi'), w('we went outside.', 'clause')], note: 'clause + , + conjunction + clause'}},
  {say: 'Choose the conjunction that shows how the ideas connect. And adds. But shows a contrast. So shows a result. Or shows a choice.', show: {type: 'table', head: ['Word', 'Shows'], rows: [['and', 'adds an idea'], ['but', 'a contrast'], ['so', 'a result'], ['or', 'a choice']]}},
  {say: 'The comma goes before the conjunction, not after it. “I studied the map, but I still got lost.”', show: {type: 'sent', parts: [w('I studied the map'), w(',', null, 'add'), w('but', 'conjunction'), w('I still got lost.')]}},
  {say: 'Don’t use a comma alone. A comma by itself between two complete thoughts makes a comma splice. Add the conjunction.', show: {type: 'sent', rows: [row([w('I studied the map,'), w('I still got lost.', null, 'bad')], '✗'), row([w('I studied the map,'), w('but', 'conjunction', 'add'), w('I still got lost.')], '✓')]}}
 ]},
 G05: {title: 'Complex sentences', steps: [
  {say: 'A subordinate clause has a subject and a verb but can’t stand alone. It starts with a word like because, when, although, if or after.', show: {type: 'sent', parts: [w('because the creek flooded', 'subordinate clause', 'hi')], note: 'Has a subject and verb, but needs more.'}},
  {say: 'Attach it to a main clause that can stand alone, and you have a complex sentence.', show: {type: 'sent', parts: [w('The bridge closed', 'main clause'), w('because the creek flooded.', 'subordinate clause', 'add')]}},
  {say: 'The subordinate clause can come first. When it does, put a comma after it.', show: {type: 'sent', parts: [w('Because the creek flooded'), w(',', null, 'add'), w('the bridge closed.')], note: 'Clause first → comma'}},
  {say: 'The joining word shows how the ideas relate. Because gives a reason. When gives a time. Although shows a surprise. If gives a condition.', show: {type: 'table', head: ['Word', 'Shows'], rows: [['because', 'a reason'], ['when', 'a time'], ['although', 'a surprise'], ['if', 'a condition']]}},
  {say: 'Your turn: combine “We waited inside” and “the storm passed” using until. We waited inside until the storm passed.', show: {type: 'sent', parts: [w('We waited inside'), w('until', 'conjunction', 'hi'), w('the storm passed.')]}}
 ]},
 G06: {title: 'Keeping verb tense consistent', steps: [
  {say: 'Verb tense tells when something happens. Past tense already happened. Present tense is happening now. Future tense will happen.', show: {type: 'table', head: ['Past', 'Present', 'Future'], rows: [['walked', 'walks', 'will walk'], ['ran', 'runs', 'will run']]}},
  {say: 'When you tell a story, pick one tense and stay with it. Here the writer slips from past to present.', show: {type: 'sent', rows: [row([w('Nora opened', 'verb'), w('the gate and'), w('runs', 'verb', 'bad'), w('inside.')], '✗')], note: 'opened is past; runs is present'}},
  {say: 'Fix it so both verbs are past: Nora opened the gate and ran inside.', show: {type: 'sent', rows: [row([w('Nora opened', 'verb'), w('the gate and'), w('ran', 'verb', 'add'), w('inside.')], '✓')]}},
  {say: 'Change tense only when the time really changes: Yesterday we planted beans, and tomorrow we will measure them.', show: {type: 'sent', rows: [row([w('Yesterday', null, 'hi'), w('we planted', 'verb'), w('beans,')]), row([w('and tomorrow', null, 'hi'), w('we will measure', 'verb'), w('them.')])], note: 'The time words show the change.'}},
  {say: 'Proofreading tip: underline every verb in your paragraph. Do they all point to the same time? If one jumps, ask whether the time really changed.', show: {type: 'list', title: 'Tense check', items: ['Underline every verb.', 'Name the tense of the first one.', 'Do the rest match?', 'If one changes, is there a time word?'], done: [0, 1]}}
 ]},
 G07: {title: 'Commas in a series and with names', steps: [
  {say: 'Use commas to separate three or more items in a list. We packed maps, string, and a compass.', show: {type: 'sent', parts: [w('We packed maps'), w(',', null, 'add'), w('string'), w(',', null, 'add'), w('and a compass.')]}},
  {say: 'Use a comma after an introductory word or phrase, like yes, well or after lunch.', show: {type: 'sent', parts: [w('After lunch'), w(',', null, 'add'), w('we read aloud.')]}},
  {say: 'Use commas to set off the name of the person you are talking to. Alex, please close the window.', show: {type: 'sent', parts: [w('Alex', 'noun', 'hi'), w(',', null, 'add'), w('please close the window.')]}},
  {say: 'An appositive renames a noun right next to it. Set it off with commas: Mrs. Ellis, our teacher, rang the bell.', show: {type: 'sent', parts: [w('Mrs. Ellis'), w(','), w('our teacher', 'appositive', 'hi'), w(','), w('rang the bell.')], note: 'The appositive renames Mrs. Ellis.'}},
  {say: 'Your turn: add the commas. “Yes Nora we need glue tape and scissors.” Yes, Nora, we need glue, tape, and scissors.', show: {type: 'sent', parts: [w('Yes,', null, 'add'), w('Nora,', null, 'add'), w('we need glue,', null, 'add'), w('tape,', null, 'add'), w('and scissors.')]}}
 ]},
 G08: {title: 'Dialogue and quotation marks', steps: [
  {say: 'Quotation marks go around the exact words someone says. Everything the speaker says goes inside them.', show: {type: 'sent', parts: [w('“'), w('The bus is late', null, 'hi'), w(',” said Alex.')]}},
  {say: 'The comma or end mark goes inside the closing quotation mark. “Where is my map?” asked Nora.', show: {type: 'sent', parts: [w('“Where is my map'), w('?', null, 'add'), w('” asked Nora.')], note: 'Punctuation stays inside.'}},
  {say: 'When the speaker tag comes first, put a comma after it and capitalize the first quoted word. Mrs. Ellis said, “Take your seats.”', show: {type: 'sent', parts: [w('Mrs. Ellis said'), w(',', null, 'add'), w('“'), w('Take', null, 'hi'), w('your seats.”')]}},
  {say: 'Start a new paragraph each time a different person speaks. That way the reader always knows who is talking.', show: {type: 'list', title: 'Dialogue rules', items: ['Quote marks around the exact words', 'Punctuation inside the closing mark', 'Comma between speech and speaker tag', 'New speaker, new paragraph'], hi: [3]}}
 ]},
 G09: {title: 'Apostrophes', steps: [
  {say: 'Apostrophes have two jobs. They show that something belongs to someone, and they replace missing letters in contractions.', show: {type: 'list', title: 'Two jobs for an apostrophe', items: ['Ownership: Nora’s map', 'Missing letters: don’t = do not']}},
  {say: 'For one owner, add apostrophe s: the dog’s bowl. For a plural owner that already ends in s, add just the apostrophe: the dogs’ bowls.', show: {type: 'sent', rows: [row([w('the dog’s', 'noun', 'hi'), w('bowl')]), row([w('the dogs’', 'noun', 'hi'), w('bowls')])], note: 'one dog → ’s     many dogs → s’'}},
  {say: 'In a contraction, the apostrophe sits where the letters were taken out. Cannot becomes can’t. It is becomes it’s.', show: {type: 'table', head: ['Long form', 'Contraction'], rows: [['do not', 'don’t'], ['cannot', 'can’t'], ['it is', 'it’s'], ['we are', 'we’re']]}},
  {say: 'Watch out for its and it’s. It’s always means it is. Its, with no apostrophe, shows ownership: The bird fed its chicks.', show: {type: 'sent', rows: [row([w('It’s', null, 'hi'), w('raining.'), w('= It is raining.')], '✓'), row([w('The bird fed'), w('its', null, 'hi'), w('chicks.')], '✓')]}},
  {say: 'Plurals don’t need apostrophes. Two apples, not two apple’s.', show: {type: 'sent', rows: [row([w('two apple’s', null, 'bad')], '✗'), row([w('two apples', null, 'add')], '✓')]}}
 ]},
 G10: {title: 'Pronouns that make sense', steps: [
  {say: 'A pronoun takes the place of a noun. He, she, it, they, him, her and them are pronouns.', show: {type: 'sent', parts: [w('Nora', 'noun'), w('found a shell.'), w('She', 'pronoun', 'hi'), w('kept it.')]}},
  {say: 'The reader must know which noun the pronoun means. Here, who is she? Nora or Maya?', show: {type: 'sent', rows: [row([w('Nora told Maya that'), w('she', 'pronoun', 'bad'), w('was late.')], '✗')], note: 'Who was late? It’s not clear.'}},
  {say: 'Fix it by using the name: Nora told Maya, “I was late.” Or: Nora said that Maya was late.', show: {type: 'sent', rows: [row([w('Nora told Maya,'), w('“I was late.”', null, 'add')], '✓')]}},
  {say: 'Use subject pronouns like I and he as subjects, and object pronouns like me and him after a verb or a word like to.', show: {type: 'sent', rows: [row([w('Alex and I', 'subject', 'hi'), w('drew the map.')], '✓'), row([w('Mrs. Ellis thanked'), w('Alex and me.', 'pronoun', 'hi')], '✓')], note: 'Try it alone: “I drew” and “thanked me.”'}}
 ]},
 S01: {title: 'Observations and inferences', steps: [
  {say: 'Scientists separate what they observe from what they think it means. An observation is something you notice with your senses or measure.', show: {type: 'list', title: 'Observations', items: ['The puddle is 30 centimeters wide.', 'There are footprints by the puddle.', 'The prints are about 8 centimeters long.']}},
  {say: 'An inference is an explanation you build from observations. It might be right or wrong.', show: {type: 'flow', steps: ['Footprints by the puddle', 'An animal walked here', 'Look for more clues'], hi: 1, note: 'Observation → inference → test it'}},
  {say: 'An opinion tells what someone likes or believes. “Puddles are fun” is an opinion. It can’t be tested.', show: {type: 'table', head: ['Statement', 'Kind'], rows: [['The water is 18 °C.', 'observation'], ['It rained last night.', 'inference'], ['Rain is the best weather.', 'opinion']], hi: 1}},
  {say: 'Good scientists say which is which. In your notebook, write what you observed first, then your inference, and the evidence that links them.', show: {type: 'list', title: 'In your notebook', items: ['I observed …', 'I infer …', 'My evidence is …'], done: [0]}}
 ]},
 S02: {title: 'A fair test', steps: [
  {say: 'An experiment answers a question by testing it. Does the height of a ramp change how far a car rolls?', show: {type: 'flow', steps: ['Question', 'Prediction', 'Test', 'Data', 'Conclusion'], hi: 0}},
  {say: 'In a fair test, you change only one thing. That is the variable you test: here, the ramp height.', show: {type: 'table', head: ['Change', 'Keep the same', 'Measure'], rows: [['ramp height', 'same car, same floor', 'distance rolled']], note: 'Change only one thing.'}},
  {say: 'Everything else stays the same: the same car, the same floor, the same starting line. Then any difference must come from the ramp.', show: {type: 'flow', steps: ['Low ramp', 'Medium ramp', 'High ramp'], hi: [0, 1, 2], note: 'Same car · same floor · same start'}},
  {say: 'A control or baseline gives you something to compare against, like rolling the car on a flat floor with no ramp at all.', show: {type: 'table', head: ['Ramp', 'Distance (cm)'], rows: [['none (control)', '0'], ['low', '62'], ['medium', '118'], ['high', '171']], hi: 0}},
  {say: 'Repeat each trial at least three times. One result can be a fluke. Several results that agree are evidence you can trust.', show: {type: 'table', head: ['Trial', 'Low ramp (cm)'], rows: [['1', '60'], ['2', '64'], ['3', '62'], ['middle value', '62']], hi: 3}},
  {say: 'Finally, the conclusion answers the question using the data: the higher the ramp, the farther the car rolled.', show: {type: 'flow', steps: ['Question', 'Prediction', 'Test', 'Data', 'Conclusion'], hi: 4}}
 ]},
 S03: {title: 'States of matter and changes', steps: [
  {say: 'Everything around you is matter, made of tiny particles too small to see. Matter is often found as a solid, a liquid or a gas.', show: {type: 'flow', steps: ['Solid', 'Liquid', 'Gas'], note: 'Same particles, moving differently'}},
  {say: 'In a solid, particles are packed tight and only wiggle in place, so a solid keeps its shape. In a liquid, they slide past each other, so a liquid takes the shape of its container.', show: {type: 'table', head: ['State', 'Shape', 'Particles'], rows: [['solid', 'keeps its shape', 'packed, wiggle'], ['liquid', 'takes container’s', 'slide past'], ['gas', 'fills container', 'fly apart']]}},
  {say: 'Adding heat makes particles move faster. Ice melts to water, and water boils to steam. Cooling reverses it: steam condenses, and water freezes.', show: {type: 'flow', steps: ['Ice', 'Water', 'Steam'], hi: 1, cycle: true, back: 'cooling: condense, freeze'}},
  {say: 'Melting, freezing and boiling are physical changes. The material is still the same substance. Frozen water is still water.', show: {type: 'list', title: 'Physical change', items: ['Ice melting', 'Cutting paper', 'Dissolving sugar in water'], note: 'Still the same substance'}},
  {say: 'A chemical change makes a new substance. Burning wood, rusting iron and baking a cake are chemical changes. Clues include a new color, gas bubbles, heat or light.', show: {type: 'list', title: 'Signs of a chemical change', items: ['New color', 'Bubbles of gas', 'Heat or light given off', 'Hard to undo'], hi: [0, 1, 2, 3]}}
 ]},
 S04: {title: 'Circuits, conductors and insulators', steps: [
  {say: 'Electricity flows only through a complete loop, called a closed circuit. It goes from the battery, through the wire and bulb, and back to the battery.', show: {type: 'flow', steps: ['Battery', 'Wire', 'Bulb', 'Wire'], cycle: true, back: 'back to the battery', hi: 2}},
  {say: 'If there is a gap anywhere, the circuit is open, and the bulb goes dark. A switch works by opening and closing that gap.', show: {type: 'flow', steps: ['Battery', 'Switch open', 'Bulb'], hi: 1, note: 'A gap stops the flow.'}},
  {say: 'Materials that let electricity flow easily are conductors. Most metals, like copper and aluminum, are good conductors.', show: {type: 'table', head: ['Conductor', 'Insulator'], rows: [['copper wire', 'rubber'], ['aluminum foil', 'plastic'], ['steel paper clip', 'wood'], ['', 'glass']]}},
  {say: 'Insulators block electricity. That is why wires are covered in plastic or rubber: the metal carries the current, and the cover keeps it from reaching your hand.', show: {type: 'list', title: 'Why wires have covers', items: ['Metal inside carries electricity', 'Plastic outside blocks it', 'Your hand stays safe']}},
  {say: 'You can test a material by putting it into the gap of a circuit. If the bulb lights, the material is a conductor.', show: {type: 'flow', steps: ['Battery', 'Test object', 'Bulb lights?'], hi: 1, cycle: true, back: 'complete the loop'}}
 ]},
 S05: {title: 'Forces and motion', steps: [
  {say: 'A force is a push or a pull. Forces can start something moving, stop it, speed it up, slow it down or change its direction.', show: {type: 'list', title: 'A force can …', items: ['start motion', 'stop motion', 'speed up or slow down', 'change direction']}},
  {say: 'Gravity pulls things toward Earth. Friction pushes against motion when surfaces rub, which is why a rolling ball slows down on carpet.', show: {type: 'table', head: ['Force', 'What it does'], rows: [['gravity', 'pulls down toward Earth'], ['friction', 'slows things that rub'], ['a push', 'moves away from you'], ['a pull', 'moves toward you']]}},
  {say: 'A bigger force makes a bigger change in motion. Kick a ball gently and it rolls a little. Kick it harder and it goes farther and faster.', show: {type: 'table', head: ['Kick', 'Distance'], rows: [['gentle', '3 meters'], ['harder', '9 meters']], hi: 1}},
  {say: 'With the same push, a heavier object changes motion less than a lighter one. The same push moves an empty wagon faster than a full one.', show: {type: 'flow', steps: ['Same push', 'Light wagon: fast', 'Heavy wagon: slow'], hi: [1, 2]}},
  {say: 'When an object sits still, the forces on it are balanced. A book on a table is pulled down by gravity and pushed up by the table just as hard.', show: {type: 'flow', steps: ['Gravity pulls down', 'Book stays still', 'Table pushes up'], hi: 1, note: 'Balanced forces → no change in motion'}}
 ]},
 S06: {title: 'The water cycle', steps: [
  {say: 'Earth’s water moves in a cycle, again and again. The sun’s heat drives it.', show: {type: 'flow', steps: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'], cycle: true, back: 'and around again'}},
  {say: 'Evaporation: the sun warms water in oceans, lakes and puddles, and it rises into the air as an invisible gas called water vapor.', show: {type: 'flow', steps: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'], hi: 0, cycle: true}},
  {say: 'Condensation: high in the sky the air is cooler, so water vapor turns back into tiny droplets. Billions of droplets make a cloud.', show: {type: 'flow', steps: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'], hi: 1, cycle: true}},
  {say: 'Precipitation: when droplets join and grow heavy, they fall as rain. In cold air they fall as snow, sleet or hail.', show: {type: 'flow', steps: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'], hi: 2, cycle: true}},
  {say: 'Collection: water gathers in oceans, lakes, rivers and underground. Then the sun warms it, and the cycle starts again.', show: {type: 'flow', steps: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'], hi: 3, cycle: true}}
 ]},
 W01: {title: 'The writing process', steps: [
  {say: 'Good writers don’t write a perfect piece all at once. They move through steps, and they often go back to an earlier one.', show: {type: 'flow', steps: ['Plan', 'Draft', 'Develop', 'Revise', 'Publish']}},
  {say: 'Plan: choose your topic and purpose, then jot down ideas in a list or web. No full sentences needed yet.', show: {type: 'flow', steps: ['Plan', 'Draft', 'Develop', 'Revise', 'Publish'], hi: 0}},
  {say: 'Draft: write your ideas in sentences without stopping to fix everything. Getting it down comes first.', show: {type: 'flow', steps: ['Plan', 'Draft', 'Develop', 'Revise', 'Publish'], hi: 1}},
  {say: 'Develop: add details, examples and exact words so the reader can see what you mean.', show: {type: 'flow', steps: ['Plan', 'Draft', 'Develop', 'Revise', 'Publish'], hi: 2}},
  {say: 'Revise: reread as a reader would. Move, add, cut or replace parts to make the meaning clearer.', show: {type: 'flow', steps: ['Plan', 'Draft', 'Develop', 'Revise', 'Publish'], hi: 3}},
  {say: 'Publish: edit spelling, capitals and punctuation, then make a clean final copy to share.', show: {type: 'flow', steps: ['Plan', 'Draft', 'Develop', 'Revise', 'Publish'], hi: 4}}
 ]},
 W02: {title: 'Building a paragraph', steps: [
  {say: 'A paragraph is a group of sentences about one main idea. It usually has three parts.', show: {type: 'flow', steps: ['Topic sentence', 'Supporting details', 'Closing sentence']}},
  {say: 'The topic sentence tells the reader what the whole paragraph is about.', show: {type: 'flow', steps: ['Topic sentence', 'Supporting details', 'Closing sentence'], hi: 0, note: 'Our creek changes with every season.'}},
  {say: 'Supporting details give facts, examples or reasons that prove the topic sentence. Aim for at least three.', show: {type: 'list', title: 'Supporting details', items: ['In spring, it floods the low path.', 'In summer, it shrinks to a trickle.', 'In fall, leaves pile up at the bend.'], hi: [0, 1, 2]}},
  {say: 'Transition words link the details so the reader can follow: first, next, also, for example, finally.', show: {type: 'sent', parts: [w('First,', null, 'hi'), w('… '), w('Next,', null, 'hi'), w('… '), w('For example,', null, 'hi'), w('… '), w('Finally,', null, 'hi'), w('…')]}},
  {say: 'The closing sentence wraps up the main idea in new words, so the paragraph feels finished.', show: {type: 'flow', steps: ['Topic sentence', 'Supporting details', 'Closing sentence'], hi: 2, note: 'Each season, the creek tells a new story.'}}
 ]},
 W03: {title: 'Revising and editing', steps: [
  {say: 'Revising and editing are different jobs. Revising makes the ideas clearer. Editing fixes the mechanics.', show: {type: 'table', head: ['Revising', 'Editing'], rows: [['ideas and order', 'spelling'], ['details', 'capitals'], ['word choice', 'punctuation']]}},
  {say: 'To revise, remember ARMS: Add, Remove, Move, Substitute.', show: {type: 'list', title: 'Revise with ARMS', items: ['Add a detail or example', 'Remove what is off topic', 'Move sentences into a better order', 'Substitute a stronger word'], hi: [0, 1, 2, 3]}},
  {say: 'For example, substitute a vague word with an exact one. “The dog went down the street” becomes “The dog bolted down the street.”', show: {type: 'sent', rows: [row([w('The dog'), w('went', null, 'cut'), w('bolted', null, 'add'), w('down the street.')], '✓')]}},
  {say: 'To edit, remember CUPS: Capitals, Usage, Punctuation, Spelling. Check one at a time.', show: {type: 'list', title: 'Edit with CUPS', items: ['Capitals: names and first words', 'Usage: verbs agree, tense stays put', 'Punctuation: end marks and commas', 'Spelling: check tricky words'], done: [0, 1]}},
  {say: 'Read your writing aloud slowly. Your ear catches missing words and run-ons that your eyes skip.', show: {type: 'list', title: 'Last check', items: ['Read it aloud', 'Point to each word', 'Fix what sounds wrong'], done: [0, 1, 2]}}
 ]}
});

// Which picture lesson fits a notebook day in grammar, science or composition.
const grammarWeeks = [[1, 1, 'G01'], [2, 2, 'G02'], [3, 3, 'G01'], [4, 4, 'G03'], [5, 7, 'G04'], [8, 9, 'G05'], [12, 13, 'G06'],
 [14, 14, 'G03'], [15, 16, 'G07'], [17, 17, 'G10'], [18, 18, 'W03'], [19, 20, 'G10'], [26, 26, 'G05'], [27, 27, 'G04'],
 [28, 28, 'G08'], [29, 29, 'G09'], [30, 32, 'W03'], [33, 33, 'W02'], [34, 36, 'W03']]; // weeks 10–11, 21–25 have no matching lesson yet
const scienceDays = {
 S04: [56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 176], S05: [66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80],
 S06: [91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 177], S03: [1, 16, 17, 18, 19, 20, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
 S01: [2, 4, 45], S02: [6, 7, 8, 9, 10, 11, 13, 14, 15, 22, 159, 167, 168, 169, 170, 171, 172, 173, 174, 175, 180]
};
const writingStages = ['W01', 'W02', 'W02', 'W03', 'W03']; // Plan, Draft, Develop, Revise, Publish
export function lessonForSubject(key, day) {
  if (key === 'math') return lessonForDay(day);
  if (key === 'grammar') { const wk = Math.ceil(day / 5); return grammarWeeks.find(([a, b]) => wk >= a && wk <= b)?.[2] || null; }
  if (key === 'science') return Object.entries(scienceDays).find(([, days]) => days.includes(day))?.[0] || null;
  if (key === 'composition') return writingStages[(day - 1) % 5];
  return null;
}
export const lessonGroups = [
 ['Grammar', ['G01', 'G02', 'G03', 'G04', 'G05', 'G06', 'G07', 'G08', 'G09', 'G10']],
 ['Science', ['S01', 'S02', 'S03', 'S04', 'S05', 'S06']],
 ['Writing', ['W01', 'W02', 'W03']]
];
