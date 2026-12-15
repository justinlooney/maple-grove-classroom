// Fourth-grade review units for students who are missing skills that fifth grade builds on.
// Each unit has a short explanation, a worked example, a Teach me lesson and a problem generator.
// `before` lists the fifth-grade arithmetic lessons that depend on the unit.

function rng(seed) { let s = (seed * 2654435761) % 2147483647 || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; }
const pick = (r, list) => list[Math.floor(r() * list.length)];
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const fmt = n => n.toLocaleString('en-US');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function fraction(n, d) { const g = gcd(n, d); n /= g; d /= g; if (d === 1) return String(n); if (n > d) return Math.floor(n / d) + ' ' + (n % d) + '/' + d; return n + '/' + d; }
const placeNames = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];

export const units = [
 {id: 'pv', title: 'Place value to one million', std: '4.NBT.1–2', lesson: 'L01', before: [1, 2, 5, 6, 8, 10],
  explain: 'Each place is worth ten times the place to its right. Read a big number in groups of three: thousands, then ones.',
  example: ['What is the value of the 6 in 362,915?', 'The 6 is in the ten thousands place.', 'Six ten thousands is 6 × 10,000 = 60,000.'],
  gen(i) {
    const r = rng(i + 11), k = i % 3;
    if (k === 0) {
      let n, p, d;
      do { n = int(r, 100000, 999999); p = int(r, 0, 5); d = Math.floor(n / 10 ** p) % 10; } while (!d || String(n).split('').filter(x => +x === d).length > 1);
      return {q: 'In ' + fmt(n) + ', what is the value of the ' + d + '?', answer: String(d * 10 ** p), hint: 'Find the ' + d + '’s place, then multiply ' + d + ' by that place’s value.'};
    }
    if (k === 1) {
      const n = int(r, 100000, 999999), parts = String(n).split('').map((v, j, a) => +v * 10 ** (a.length - j - 1)).filter(Boolean);
      return {q: 'Write ' + parts.map(fmt).join(' + ') + ' as one number.', answer: String(n), hint: 'Put each digit in its place. Use a zero for any empty place.'};
    }
    const a = int(r, 100000, 999999); let b = Number(String(a).replace(/(\d)(\d)/, '$2$1')); if (b === a) b = a + 1000;
    return {q: 'Which is greater, ' + fmt(a) + ' or ' + fmt(b) + '?', answer: String(Math.max(a, b)), hint: 'Compare digits from the left. The first place where they differ decides.'};
  }},
 {id: 'round', title: 'Rounding whole numbers', std: '4.NBT.3', lesson: 'L02', before: [7, 9, 23],
  explain: 'To round, find the two round numbers on either side. Look at the digit just to the right: 5 or more rounds up, less than 5 rounds down.',
  example: ['Round 47,382 to the nearest thousand.', 'It is between 47,000 and 48,000.', 'The hundreds digit is 3, which is less than 5, so round down to 47,000.'],
  gen(i) {
    const r = rng(i + 23), u = pick(r, [10, 100, 1000, 10000]), n = int(r, u * 3, 999999);
    const name = {10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand'}[u];
    return {q: 'Round ' + fmt(n) + ' to the nearest ' + name + '.', answer: String(Math.floor((n + u / 2) / u) * u), hint: 'Find the two nearest multiples of ' + fmt(u) + '. Look at the digit to the right of that place.'};
  }},
 {id: 'addsub', title: 'Adding and subtracting with regrouping', std: '4.NBT.4', lesson: 'L03', before: [3, 4, 11, 12, 13, 14, 15],
  explain: 'Line up the places. Add or subtract the ones first. When a column is too big or too small, trade ten of one place for one of the next.',
  example: ['5,042 − 1,867 = ?', 'You cannot take 7 ones from 2 ones, and the tens are 4, so trade across: 5,042 becomes 4 thousands, 9 hundreds, 13 tens and 12 ones.', '12 − 7 = 5, 13 − 6 = 7, 9 − 8 = 1, 4 − 1 = 3. The answer is 3,175.'],
  gen(i) {
    const r = rng(i + 37);
    if (i % 2) { const a = int(r, 2000, 99999), b = int(r, 100, a - 1); return {q: fmt(a) + ' − ' + fmt(b) + ' = ?', answer: String(a - b), hint: 'Subtract each column from the ones up. Trade one from the next place when you need to.'}; }
    const a = int(r, 1000, 89999), b = int(r, 1000, 9999);
    return {q: fmt(a) + ' + ' + fmt(b) + ' = ?', answer: String(a + b), hint: 'Add each column from the ones up. Carry ten of one place as one of the next.'};
  }},
 {id: 'mult1', title: 'Multiplying by a one-digit number', std: '4.NBT.5', lesson: 'L04', before: [16, 17, 18, 20, 22],
  explain: 'Break the bigger number into places, multiply each place, then add the partial products.',
  example: ['3,214 × 6 = ?', '3,000 × 6 = 18,000; 200 × 6 = 1,200; 10 × 6 = 60; 4 × 6 = 24.', '18,000 + 1,200 + 60 + 24 = 19,284.'],
  gen(i) { const r = rng(i + 41), a = int(r, 120, 9999), b = int(r, 3, 9); return {q: fmt(a) + ' × ' + b + ' = ?', answer: String(a * b), hint: 'Multiply each place by ' + b + ', then add the partial products.'}; }},
 {id: 'mult2', title: 'Multiplying two two-digit numbers', std: '4.NBT.5', lesson: 'L05', before: [19, 21, 24, 25, 42],
  explain: 'Split both numbers into tens and ones. Multiply each part by each part to make four partial products, then add.',
  example: ['34 × 26 = ?', '30 × 20 = 600, 30 × 6 = 180, 4 × 20 = 80, 4 × 6 = 24.', '600 + 180 + 80 + 24 = 884.'],
  gen(i) { const r = rng(i + 53), a = int(r, 12, 99), b = int(r, 12, 99); return {q: a + ' × ' + b + ' = ?', answer: String(a * b), hint: 'Split both numbers into tens and ones. Make four partial products and add them.'}; }},
 {id: 'div1', title: 'Dividing by a one-digit number', std: '4.NBT.6', lesson: 'L06', before: [26, 27, 28, 29, 30, 43, 44],
  explain: 'Divide from the left. At each place, see how many equal groups fit, subtract, and bring down the next digit. What is left at the end is the remainder.',
  example: ['1,457 ÷ 6 = ?', '6 fits into 14 two times (12), leaving 2. Bring down 5 to make 25: four times (24), leaving 1. Bring down 7 to make 17: two times (12), leaving 5.', 'The answer is 242 R 5. Check: 242 × 6 + 5 = 1,457.'],
  gen(i) {
    const r = rng(i + 67), b = int(r, 3, 9), q = int(r, 40, 1200), rem = i % 3 ? int(r, 1, b - 1) : 0, a = b * q + rem;
    const ans = rem ? [q + ' R ' + rem, q + 'R' + rem, q + ' remainder ' + rem] : String(q);
    return {q: fmt(a) + ' ÷ ' + b + ' = ? If there is a remainder, write it like 12 R 3.', answer: ans, hint: 'Divide one place at a time from the left. Check by multiplying and adding the remainder.'};
  }},
 {id: 'factors', title: 'Factors, multiples and primes', std: '4.OA.4', lesson: 'L07', before: [31, 32, 33, 34],
  explain: 'Factors multiply to make a number. Multiples are what you get when you count by a number. A prime number has exactly two factors: 1 and itself.',
  example: ['Is 21 prime or composite?', '21 = 3 × 7, so it has factors besides 1 and 21.', '21 is composite.'],
  gen(i) {
    const r = rng(i + 71), k = i % 3;
    if (k === 0) { const n = int(r, 4, 60); const prime = n > 1 && [...Array(n - 2)].every((_, j) => n % (j + 2)); return {q: 'Is ' + n + ' prime or composite?', answer: prime ? 'prime' : 'composite', hint: 'Can you find a factor besides 1 and ' + n + ' itself? If you can, it is composite. If you can’t, it is prime.'}; }
    if (k === 1) { const a = int(r, 2, 9), b = int(r, 3, 12); return {q: 'One factor of ' + a * b + ' is ' + a + '. What is its partner?', answer: String(b), hint: 'Divide ' + a * b + ' by ' + a + '.'}; }
    const a = int(r, 3, 12), m = int(r, 3, 9); return {q: 'Counting by ' + a + 's starting at ' + a + ', what is the ' + ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'][m] + ' multiple?', answer: String(a * m), hint: 'The ' + m + 'th multiple is ' + a + ' × ' + m + '.'};
  }},
 {id: 'equiv', title: 'Equivalent fractions', std: '4.NF.1', lesson: 'L11', before: [51, 52, 53, 54, 55],
  explain: 'Multiply or divide the top and bottom of a fraction by the same number. The pieces change size, but the amount stays the same.',
  example: ['3/4 = □/12', '4 × 3 = 12, so multiply the top by 3 too.', '3 × 3 = 9, so 3/4 = 9/12.'],
  gen(i) {
    const r = rng(i + 83), d = pick(r, [2, 3, 4, 5, 6, 8, 10]), n = int(r, 1, d - 1), f = int(r, 2, 6);
    if (i % 2) return {q: n + '/' + d + ' = □/' + d * f + '. What number goes in the box?', answer: String(n * f), hint: 'What times ' + d + ' makes ' + d * f + '? Multiply the top by the same number.'};
    return {q: 'Write ' + n * f + '/' + d * f + ' in lowest terms.', answer: fraction(n * f, d * f), form: 'reduced', hint: 'Divide the top and bottom by their greatest common factor.'};
  }},
 {id: 'compare', title: 'Comparing fractions', std: '4.NF.2', lesson: 'L10', before: [46, 47, 48, 49, 50, 64],
  explain: 'To compare, make the denominators the same, or compare each fraction with 1/2. Bigger pieces mean a bigger fraction when the tops match.',
  example: ['Compare 3/5 and 4/8.', '4/8 is exactly one half. 3/5 is more than one half, because half of 5 is 2½.', 'So 3/5 > 4/8.'],
  gen(i) {
    const r = rng(i + 97); let a, b, c, d;
    do { b = pick(r, [2, 3, 4, 5, 6, 8, 10, 12]); d = pick(r, [2, 3, 4, 5, 6, 8, 10, 12]); a = int(r, 1, b - 1); c = int(r, 1, d - 1); } while (b === d && a === c);
    const cmp = a * d - c * b;
    return {q: 'Write <, > or = between ' + a + '/' + b + ' and ' + c + '/' + d + '.', answer: cmp < 0 ? '<' : cmp > 0 ? '>' : '=', hint: 'Use a common denominator, or compare each with 1/2.'};
  }},
 {id: 'addfrac', title: 'Adding and subtracting fractions with like denominators', std: '4.NF.3', lesson: 'L12', before: [56, 57, 58, 59, 60, 66, 67, 68, 69, 70],
  explain: 'When the denominators match, the pieces are the same size. Add or subtract the numerators and keep the denominator.',
  example: ['2 3/8 + 1 7/8 = ?', 'Add wholes: 2 + 1 = 3. Add eighths: 3/8 + 7/8 = 10/8.', '10/8 = 1 2/8, so the total is 4 2/8, or 4 1/4.'],
  gen(i) {
    const r = rng(i + 101), d = pick(r, [3, 4, 5, 6, 8, 10, 12]);
    if (i % 3 === 2) { const w1 = int(r, 1, 5), w2 = int(r, 1, 4), a = int(r, 1, d - 1), b = int(r, 1, d - 1); return {q: w1 + ' ' + a + '/' + d + ' + ' + w2 + ' ' + b + '/' + d + ' = ?', answer: fraction((w1 + w2) * d + a + b, d), hint: 'Add the wholes, add the parts, then trade ' + d + '/' + d + ' for a whole.'}; }
    const a = int(r, 1, d - 1), b = int(r, 1, d - 1);
    if (i % 3 === 1 && a !== b) { const [x, y] = a > b ? [a, b] : [b, a]; return {q: x + '/' + d + ' − ' + y + '/' + d + ' = ?', answer: fraction(x - y, d), hint: 'Subtract the numerators. Keep the denominator ' + d + '.'}; }
    return {q: a + '/' + d + ' + ' + b + '/' + d + ' = ?', answer: fraction(a + b, d), hint: 'Add the numerators. Keep the denominator ' + d + '.'};
  }},
 {id: 'fracwhole', title: 'Multiplying a fraction by a whole number', std: '4.NF.4', lesson: 'L14', before: [71, 72, 73, 74, 75, 159, 160],
  explain: '4 × 2/3 means four groups of two thirds. Multiply the whole number by the numerator, then write the result in thirds.',
  example: ['4 × 2/3 = ?', 'Four groups of 2 thirds is 8 thirds.', '8/3 = 2 2/3.'],
  gen(i) { const r = rng(i + 113), d = pick(r, [2, 3, 4, 5, 6, 8, 10]), n = int(r, 1, d - 1), w = int(r, 2, 9); return {q: w + ' × ' + n + '/' + d + ' = ?', answer: fraction(w * n, d), hint: 'Multiply ' + w + ' × ' + n + ' to count the pieces. Each piece is 1/' + d + '.'}; }},
 {id: 'decimals', title: 'Tenths and hundredths', std: '4.NF.5–7', lesson: 'L15', before: [76, 77, 78, 79, 80, 88],
  explain: 'One tenth is 1/10, written 0.1. One hundredth is 1/100, written 0.01. To compare decimals, line up the decimal points and compare place by place.',
  example: ['Which is greater, 0.45 or 0.5?', 'Write 0.5 as 0.50. Now compare 45 hundredths with 50 hundredths.', '0.5 is greater.'],
  gen(i) {
    const r = rng(i + 127), k = i % 3;
    if (k === 0) { const n = int(r, 1, 99); return {q: 'Write ' + n + '/100 as a decimal.', answer: String(n / 100), form: 'decimal', hint: 'Hundredths go two places after the decimal point.'}; }
    if (k === 1) { const n = int(r, 1, 9); return {q: 'Write ' + n + '/10 as a decimal.', answer: '0.' + n, form: 'decimal', hint: 'Tenths go one place after the decimal point.'}; }
    let a = int(r, 1, 9) / 10, b = int(r, 1, 99) / 100; if (a === b) b += 0.01;
    return {q: 'Which is greater, ' + a + ' or ' + Number(b.toFixed(2)) + '?', answer: String(Math.max(a, Number(b.toFixed(2)))), hint: 'Write both with two decimal places, then compare.'};
  }},
 {id: 'measure', title: 'Converting measurements', std: '4.MD.1–2', lesson: 'L19', before: [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 133],
  explain: 'To change a bigger unit into a smaller one, multiply by how many small units fit in one big unit. 1 foot = 12 inches, 1 pound = 16 ounces, 1 hour = 60 minutes, 1 meter = 100 centimeters.',
  example: ['How many inches are in 4 feet 7 inches?', '4 feet = 4 × 12 = 48 inches.', '48 + 7 = 55 inches.'],
  gen(i) {
    const r = rng(i + 131), [big, small, f] = pick(r, [['feet', 'inches', 12], ['pounds', 'ounces', 16], ['hours', 'minutes', 60], ['meters', 'centimeters', 100], ['yards', 'feet', 3], ['gallons', 'quarts', 4]]);
    const a = int(r, 2, 9), b = int(r, 1, f - 1);
    return {q: 'How many ' + small + ' are in ' + a + ' ' + big + ' ' + b + ' ' + (b === 1 ? {inches: 'inch', ounces: 'ounce', minutes: 'minute', centimeters: 'centimeter', feet: 'foot', quarts: 'quart'}[small] : small) + '?', answer: String(a * f + b), hint: 'Multiply ' + a + ' × ' + f + ', then add ' + b + '.'};
  }},
 {id: 'area', title: 'Area and perimeter of rectangles', std: '4.MD.3', lesson: 'L23', before: [126, 127, 128, 129, 130, 131, 132, 134, 136, 137, 138, 139, 140],
  explain: 'Perimeter is the distance around: add all four sides. Area is the number of square units inside: multiply length by width.',
  example: ['A rectangle is 9 feet by 6 feet.', 'Perimeter: 9 + 6 + 9 + 6 = 30 feet.', 'Area: 9 × 6 = 54 square feet.'],
  gen(i) {
    const r = rng(i + 139), x = int(r, 4, 25), y = int(r, 2, 15), l = Math.max(x, y), w = Math.min(x, y), k = i % 3;
    if (k === 0) return {q: 'A rectangle is ' + l + ' feet long and ' + w + ' feet wide. What is its area in square feet?', answer: String(l * w), hint: 'Area = length × width.'};
    if (k === 1) return {q: 'A rectangle is ' + l + ' meters long and ' + w + ' meters wide. What is its perimeter in meters?', answer: String(2 * (l + w)), hint: 'Add all four sides: two lengths and two widths.'};
    return {q: 'A rectangle has an area of ' + l * w + ' square inches. It is ' + w + ' inches wide. How long is it?', answer: String(l), hint: 'Area = length × width, so divide the area by the width.'};
  }},
 {id: 'angles', title: 'Angles', std: '4.MD.5–7', lesson: 'L21', before: [116, 117, 118, 119, 120, 121],
  explain: 'Angles are measured in degrees. A right angle is 90°, a straight line is 180°. Acute angles are less than 90°; obtuse angles are between 90° and 180°.',
  example: ['Two angles together make a right angle. One is 35°.', 'A right angle is 90°.', '90° − 35° = 55°, so the other angle is 55°.'],
  gen(i) {
    const r = rng(i + 149), k = i % 3;
    if (k === 0) { const a = int(r, 10, 80); return {q: 'Two angles together make a right angle. One is ' + a + '°. How many degrees is the other?', answer: String(90 - a), hint: 'A right angle is 90°. Subtract.'}; }
    if (k === 1) { const a = pick(r, [int(r, 10, 85), 90, int(r, 95, 170)]); return {q: 'An angle measures ' + a + '°. Is it acute, right or obtuse?', answer: a < 90 ? 'acute' : a === 90 ? 'right' : 'obtuse', hint: 'Compare it with 90°.'}; }
    const a = int(r, 20, 90), b = int(r, 15, 80); return {q: 'An angle of ' + a + '° and an angle of ' + b + '° are placed side by side with no gap. What is the total angle?', answer: String(a + b), hint: 'Angles that share a side add together.'};
  }},
 {id: 'steps', title: 'Two-step word problems', std: '4.OA.3', lesson: 'L08', before: [15, 25, 35, 41, 45, 162, 163, 164, 165, 169],
  explain: 'Read the whole problem. Decide what happens first and what happens second, and write a number sentence for each step.',
  example: ['A box holds 24 pencils. Ms. Ruiz buys 6 boxes and gives away 35 pencils. How many does she have left?', 'First: 6 × 24 = 144 pencils.', 'Then: 144 − 35 = 109 pencils left.'],
  gen(i) {
    const r = rng(i + 157), k = i % 3;
    if (k === 0) { const per = int(r, 12, 48), n = int(r, 3, 9), give = int(r, 5, per * n - 1); return {q: 'A box holds ' + per + ' crayons. A class buys ' + n + ' boxes and uses ' + give + ' crayons. How many crayons are left?', answer: String(per * n - give), hint: 'First multiply to find the total. Then subtract what was used.'}; }
    if (k === 1) { const price = int(r, 3, 12), n = int(r, 3, 9), paid = (Math.ceil(price * n / 10) + int(r, 0, 3)) * 10; return {q: 'Tickets cost $' + price + ' each. A family buys ' + n + ' tickets and pays with $' + paid + '. How many dollars of change do they get?', answer: String(paid - price * n), hint: 'First find the cost of all the tickets. Then subtract from what they paid.'}; }
    const groups = pick(r, [2, 3, 4, 5, 6]), rows = groups * int(r, 2, 4), per = int(r, 5, 15);
    return {q: 'A garden has ' + rows + ' rows with ' + per + ' plants in each row. The plants are shared equally among ' + groups + ' classes. How many plants does each class get?', answer: String(rows * per / groups), hint: 'First multiply to find all the plants. Then divide by the number of classes.'};
  }}
];

// Which fourth-grade units support a fifth-grade lesson day.
export function unitsFor(day) { return units.filter(u => u.before.includes(day)); }
