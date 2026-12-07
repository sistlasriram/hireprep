export interface AptitudeQuestionSeed {
  category: 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability' | 'Data Interpretation';
  topic: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
}

function buildOptions(correctVal: string, distractors: string[], seedIdx: number): {
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
} {
  const uniqueDistractors = Array.from(new Set(distractors.filter((d) => d !== correctVal))).slice(0, 3);
  while (uniqueDistractors.length < 3) {
    uniqueDistractors.push(`${correctVal} (alt ${uniqueDistractors.length + 1})`);
  }
  const letters: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const correctPos = seedIdx % 4;
  const arr = [...uniqueDistractors];
  arr.splice(correctPos, 0, correctVal);
  return {
    optionA: arr[0],
    optionB: arr[1],
    optionC: arr[2],
    optionD: arr[3],
    correctAnswer: letters[correctPos],
  };
}

function generateQuantQuestions(difficulty: 'Easy' | 'Medium' | 'Hard', count: number): AptitudeQuestionSeed[] {
  const res: AptitudeQuestionSeed[] = [];
  for (let i = 0; i < count; i++) {
    const mode = i % 5;
    if (difficulty === 'Easy') {
      if (mode === 0) {
        const pct = [10, 20, 25, 40, 50, 15, 30, 60, 75, 80][i % 10];
        const base = 200 + (i % 9) * 100;
        const ans = (pct * base) / 100;
        const opts = buildOptions(`${ans}`, [`${ans + 20}`, `${ans - 15}`, `${ans + 50}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Percentages',
          question: `What is ${pct}% of ${base}?`,
          ...opts,
          explanation: `${pct}% of ${base} = (${pct} / 100) × ${base} = ${ans}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 1) {
        const cp = 400 + (i % 8) * 100;
        const profitPct = [10, 15, 20, 25, 30][i % 5];
        const sp = cp + (cp * profitPct) / 100;
        const opts = buildOptions(`₹${sp}`, [`₹${sp + 40}`, `₹${sp - 30}`, `₹${cp + profitPct}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Profit & Loss',
          question: `An article bought for ₹${cp} is sold at a ${profitPct}% profit. Find the selling price.`,
          ...opts,
          explanation: `SP = CP × (1 + ${profitPct}/100) = ${cp} × ${1 + profitPct / 100} = ₹${sp}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 2) {
        const speed = 36 + (i % 5) * 18; // km/hr
        const time = 2 + (i % 4); // hours
        const dist = speed * time;
        const opts = buildOptions(`${dist} km`, [`${dist + 18} km`, `${dist - 12} km`, `${speed + time} km`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Speed & Distance',
          question: `A car travels at a uniform speed of ${speed} km/hr for ${time} hours. What distance does it cover?`,
          ...opts,
          explanation: `Distance = Speed × Time = ${speed} × ${time} = ${dist} km.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 3) {
        const start = 10 + (i % 10) * 2;
        const avg = start + 4; // 5 consecutive even numbers
        const largest = start + 8;
        const opts = buildOptions(`${largest}`, [`${largest - 2}`, `${largest + 2}`, `${avg}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Averages',
          question: `The average of 5 consecutive even numbers is ${avg}. What is the largest of these 5 numbers?`,
          ...opts,
          explanation: `For 5 consecutive even numbers, the middle (3rd) number equals the average (${avg}). Thus the numbers are ${start}, ${start + 2}, ${avg}, ${avg + 2}, ${largest}.`,
          difficulty,
          marks: 1,
        });
      } else {
        const p = 1000 * (1 + (i % 6));
        const r = 5 + (i % 4) * 2;
        const t = 2 + (i % 3);
        const si = (p * r * t) / 100;
        const opts = buildOptions(`₹${si}`, [`₹${si + 100}`, `₹${si - 50}`, `₹${si * 2}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Simple Interest',
          question: `Find the simple interest on ₹${p} at ${r}% per annum for ${t} years.`,
          ...opts,
          explanation: `SI = (P × R × T) / 100 = (${p} × ${r} × ${t}) / 100 = ₹${si}.`,
          difficulty,
          marks: 1,
        });
      }
    } else if (difficulty === 'Medium') {
      if (mode === 0) {
        const daysA = [10, 12, 15, 20, 24][i % 5];
        const daysB = [15, 18, 30, 30, 40][i % 5];
        const combined = ((daysA * daysB) / (daysA + daysB)).toFixed(1).replace(/\.0$/, '');
        const opts = buildOptions(`${combined} days`, [`${daysA + daysB} days`, `${Math.round((daysA + daysB) / 2)} days`, `${(Number(combined) + 2).toFixed(1)} days`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Time & Work',
          question: `A can complete a task in ${daysA} days and B can complete the same task in ${daysB} days. Working together, in how many days will they finish it?`,
          ...opts,
          explanation: `Combined rate = 1/${daysA} + 1/${daysB} = ${daysA + daysB}/${daysA * daysB}. Total days = (${daysA} × ${daysB}) / (${daysA} + ${daysB}) = ${combined} days.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 1) {
        const p = 10000 + (i % 5) * 5000;
        const r = [10, 20][i % 2];
        const ci = Math.round(p * Math.pow(1 + r / 100, 2) - p);
        const opts = buildOptions(`₹${ci}`, [`₹${ci - (r === 10 ? 100 : 400)}`, `₹${ci + 250}`, `₹${ci + 500}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Compound Interest',
          question: `What is the compound interest on ₹${p} for 2 years at ${r}% per annum compounded annually?`,
          ...opts,
          explanation: `CI = P × [(1 + R/100)^2 - 1] = ${p} × [${((1 + r / 100) ** 2).toFixed(2)} - 1] = ₹${ci}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 2) {
        const speedKmh = [54, 72, 90, 108][i % 4];
        const speedMs = (speedKmh * 5) / 18;
        const timeSec = 8 + (i % 7) * 2;
        const trainLen = speedMs * timeSec;
        const opts = buildOptions(`${trainLen} m`, [`${trainLen + 30} m`, `${trainLen - 25} m`, `${trainLen + 50} m`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Trains & Relative Speed',
          question: `A train running at ${speedKmh} km/hr crosses a stationary pole in ${timeSec} seconds. What is the length of the train?`,
          ...opts,
          explanation: `Speed in m/s = ${speedKmh} × (5/18) = ${speedMs} m/s. Length = ${speedMs} × ${timeSec} = ${trainLen} m.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 3) {
        const a = 3 + (i % 4);
        const b = a + 2;
        const total = (a + b) * (12 + (i % 5) * 3);
        const shareA = (a * total) / (a + b);
        const opts = buildOptions(`${shareA}`, [`${shareA + 12}`, `${shareA - 8}`, `${total - shareA}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Ratios & Proportions',
          question: `A sum of ${total} is divided between X and Y in the ratio ${a}:${b}. What is X's share?`,
          ...opts,
          explanation: `X's share = (${a} / (${a} + ${b})) × ${total} = ${shareA}.`,
          difficulty,
          marks: 1,
        });
      } else {
        const red = 3 + (i % 4);
        const blue = 5 + (i % 3);
        const total = red + blue;
        const opts = buildOptions(`${red}/${total}`, [`${blue}/${total}`, `1/${red}`, `${red}/${total + 2}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Probability',
          question: `A bag contains ${red} red balls and ${blue} blue balls. If 1 ball is drawn at random, what is the probability that it is red?`,
          ...opts,
          explanation: `Total balls = ${red} + ${blue} = ${total}. P(Red) = ${red}/${total}.`,
          difficulty,
          marks: 1,
        });
      }
    } else {
      if (mode === 0) {
        const fill = [12, 15, 20, 24][i % 4];
        const empty = fill + [8, 10, 10, 16][i % 4];
        const net = ((fill * empty) / (empty - fill)).toFixed(1).replace(/\.0$/, '');
        const opts = buildOptions(`${net} hours`, [`${fill + empty} hours`, `${Number(net) - 5} hours`, `${Number(net) + 6} hours`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Pipes & Cisterns',
          question: `Pipe A can fill a tank in ${fill} hours while a leak B can empty the full tank in ${empty} hours. If both are open, in how many hours will the tank be filled?`,
          ...opts,
          explanation: `Net fill rate = 1/${fill} - 1/${empty} = (${empty - fill})/${fill * empty}. Time = ${net} hours.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 1) {
        const stream = 2 + (i % 3);
        const boat = 8 + (i % 5) * 2;
        const upSpeed = boat - stream;
        const downSpeed = boat + stream;
        const dist = upSpeed * downSpeed;
        const totalTime = dist / upSpeed + dist / downSpeed;
        const opts = buildOptions(`${boat} km/hr`, [`${boat + 2} km/hr`, `${boat - 2} km/hr`, `${stream + 4} km/hr`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Boats & Streams',
          question: `A boat goes ${dist} km upstream and ${dist} km downstream in a total of ${totalTime} hours. If the speed of the stream is ${stream} km/hr, find the speed of the boat in still water.`,
          ...opts,
          explanation: `${dist}/(b - ${stream}) + ${dist}/(b + ${stream}) = ${totalTime}. Solving gives b = ${boat} km/hr.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 2) {
        const n = 5 + (i % 5);
        const r = 2 + (i % 2);
        const fact = (x: number): number => (x <= 1 ? 1 : x * fact(x - 1));
        const comb = fact(n) / (fact(r) * fact(n - r));
        const opts = buildOptions(`${comb}`, [`${comb * 2}`, `${comb + n}`, `${comb - 3}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Permutations & Combinations',
          question: `In how many ways can a committee of ${r} members be selected from a group of ${n} candidates?`,
          ...opts,
          explanation: `C(${n}, ${r}) = ${n}! / (${r}! × ${n - r}!) = ${comb}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 3) {
        const xPlusInv = 4 + (i % 6);
        const ans = xPlusInv * xPlusInv - 2;
        const opts = buildOptions(`${ans}`, [`${ans + 2}`, `${ans + 4}`, `${ans - 2}`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Algebraic Identities',
          question: `If x + 1/x = ${xPlusInv}, find the value of x² + 1/x².`,
          ...opts,
          explanation: `(x + 1/x)² = x² + 1/x² + 2 => x² + 1/x² = ${xPlusInv}² - 2 = ${ans}.`,
          difficulty,
          marks: 1,
        });
      } else {
        const milk = 40 + (i % 5) * 10;
        const waterPct = 10;
        const addWater = Math.round((milk * 10) / 80); // raise water from 10% to 20%
        const opts = buildOptions(`${addWater} liters`, [`${addWater + 3} liters`, `${addWater - 2} liters`, `${addWater * 2} liters`], i);
        res.push({
          category: 'Quantitative Aptitude',
          topic: 'Mixtures & Alligation',
          question: `A ${milk}-liter mixture of milk and water contains ${waterPct}% water. How many liters of water must be added to make water 20% of the new mixture?`,
          ...opts,
          explanation: `Milk remains constant at ${milk * 0.9} L (80% of new mixture). New total = (${milk * 0.9})/0.8 = ${milk + addWater} L. Water added = ${addWater} liters.`,
          difficulty,
          marks: 1,
        });
      }
    }
  }
  return res;
}

function generateLogicalQuestions(difficulty: 'Easy' | 'Medium' | 'Hard', count: number): AptitudeQuestionSeed[] {
  const res: AptitudeQuestionSeed[] = [];
  for (let i = 0; i < count; i++) {
    const mode = i % 4;
    if (difficulty === 'Easy') {
      if (mode === 0) {
        const start = 2 + (i % 7);
        const step = 3 + (i % 5);
        const seq = [0, 1, 2, 3, 4].map((k) => start + k * step);
        const ans = start + 5 * step;
        const opts = buildOptions(`${ans}`, [`${ans + step}`, `${ans - 2}`, `${ans + 3}`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Number Series',
          question: `Find the next number in the series: ${seq.join(', ')}, ?`,
          ...opts,
          explanation: `Each term increases by a constant difference of +${step}. Next term = ${seq[4]} + ${step} = ${ans}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 1) {
        const north = 6 + (i % 5) * 2;
        const east = 8 + (i % 4) * 2;
        const dist = Math.round(Math.sqrt(north * north + east * east) * 10) / 10;
        const pythPairs = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
        const [a, b, c] = pythPairs[i % pythPairs.length];
        const opts = buildOptions(`${c} m`, [`${a + b} m`, `${c + 2} m`, `${Math.abs(b - a)} m`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Direction Sense',
          question: `A person walks ${a} m North and then turns right and walks ${b} m East. What is the shortest distance from the starting point?`,
          ...opts,
          explanation: `By Pythagoras theorem: √(${a}² + ${b}²) = √(${a * a + b * b}) = ${c} m.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 2) {
        const shift = 1 + (i % 3);
        const words = ['CAT', 'DOG', 'PEN', 'BOX', 'SUN', 'MAP'];
        const w = words[i % words.length];
        const encode = (s: string) =>
          s
            .split('')
            .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65))
            .join('');
        const target = words[(i + 1) % words.length];
        const ans = encode(target);
        const opts = buildOptions(ans, [encode(w), target, ans.split('').reverse().join('')], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Coding-Decoding',
          question: `In a certain code, "${w}" is written as "${encode(w)}". How is "${target}" written in that code?`,
          ...opts,
          explanation: `Each letter is shifted forward by +${shift} positions in the alphabet.`,
          difficulty,
          marks: 1,
        });
      } else {
        const cubes = [8, 27, 64, 125, 216];
        const odd = [16, 36, 49, 81, 100][i % 5];
        const list = [...cubes.slice(0, 3), odd, cubes[3]];
        const opts = buildOptions(`${odd}`, [`${cubes[0]}`, `${cubes[1]}`, `${cubes[3]}`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Odd One Out',
          question: `Find the odd number out: ${list.join(', ')}`,
          ...opts,
          explanation: `All other numbers (${cubes[0]}, ${cubes[1]}, ${cubes[2]}, ${cubes[3]}) are perfect cubes, while ${odd} is a perfect square.`,
          difficulty,
          marks: 1,
        });
      }
    } else if (difficulty === 'Medium') {
      if (mode === 0) {
        const n = 2 + (i % 4);
        const seq = [1, 2, 3, 4].map((k) => k * k + n);
        const ans = 25 + n;
        const opts = buildOptions(`${ans}`, [`${ans + 3}`, `${ans - 4}`, `${ans + 6}`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Number Series',
          question: `Find the missing number in the series: ${seq.join(', ')}, ?`,
          ...opts,
          explanation: `Pattern is k² + ${n} for k = 1, 2, 3, 4, 5. For k = 5: 5² + ${n} = ${ans}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 1) {
        const hour = 2 + (i % 4); // 2:30, 3:30, 4:30, 5:30
        const angle = Math.abs(30 * hour - 5.5 * 30);
        const finalAngle = angle > 180 ? 360 - angle : angle;
        const opts = buildOptions(`${finalAngle}°`, [`${finalAngle + 15}°`, `${finalAngle - 15}°`, `${finalAngle + 30}°`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Clocks',
          question: `What is the acute/smaller angle between the hour hand and minute hand of a clock at ${hour}:30?`,
          ...opts,
          explanation: `Angle = |30H - 5.5M| = |30(${hour}) - 5.5(30)| = |${30 * hour} - 165| = ${finalAngle}°.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 2) {
        const total = 35 + (i % 10);
        const left = 10 + (i % 7);
        const right = total - left + 1;
        const opts = buildOptions(`${right}th`, [`${right - 1}th`, `${right + 1}th`, `${left + 5}th`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Ranking & Order',
          question: `In a row of ${total} students, Rahul is ${left}th from the left end. What is his rank from the right end?`,
          ...opts,
          explanation: `Rank from right = Total - Rank from left + 1 = ${total} - ${left} + 1 = ${right}th.`,
          difficulty,
          marks: 1,
        });
      } else {
        const pairs = [
          { stmt: 'All laptops are devices. Some devices are tablets.', q: 'I. Some laptops are tablets. II. Some devices are laptops.', ans: 'Only II follows' },
          { stmt: 'All coders are thinkers. All thinkers are learners.', q: 'I. All coders are learners. II. Some learners are coders.', ans: 'Both I and II follow' },
          { stmt: 'No pen is paper. Some papers are books.', q: 'I. Some books are not pens. II. All pens are books.', ans: 'Only I follows' },
          { stmt: 'Some servers are databases. All databases are fast.', q: 'I. Some servers are fast. II. No server is fast.', ans: 'Only I follows' },
        ];
        const item = pairs[i % pairs.length];
        const allOpts = ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither I nor II follows'];
        const distractors = allOpts.filter((x) => x !== item.ans);
        const opts = buildOptions(item.ans, distractors, i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Syllogisms',
          question: `Statements: ${item.stmt} Conclusions: ${item.q}`,
          ...opts,
          explanation: `Using Venn diagrams for the given statements, "${item.ans}" is logically valid.`,
          difficulty,
          marks: 1,
        });
      }
    } else {
      if (mode === 0) {
        const base = 2 + (i % 3);
        const seq = [1, 2, 3, 4].map((k) => k * k * k + base);
        const ans = 125 + base;
        const opts = buildOptions(`${ans}`, [`${ans + 5}`, `${ans - 4}`, `${ans + 10}`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Complex Number Series',
          question: `Find the next term in the series: ${seq.join(', ')}, ?`,
          ...opts,
          explanation: `Each term follows n³ + ${base} (1³+${base}, 2³+${base}, 3³+${base}, 4³+${base}). Next: 5³ + ${base} = ${ans}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 1) {
        const scenarios = [
          { q: 'Pointing to a woman, a man said, "Her mother is the only daughter of my mother-in-law." How is the man related to the woman?', ans: 'Father', dist: ['Brother', 'Uncle', 'Grandfather'] },
          { q: 'A is B’s brother. C is A’s mother. D is C’s father. E is B’s son. How is E related to D?', ans: 'Great-grandson', dist: ['Grandson', 'Son', 'Nephew'] },
          { q: 'Introducing a boy, a girl said, "He is the son of the daughter of the father of my uncle." How is the boy related to the girl?', ans: 'Brother', dist: ['Cousin', 'Uncle', 'Nephew'] },
        ];
        const sc = scenarios[i % scenarios.length];
        const opts = buildOptions(sc.ans, sc.dist, i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Blood Relations',
          question: `${sc.q} (Case #${Math.floor(i / 4) + 1})`,
          ...opts,
          explanation: `Tracing the family tree step by step establishes the relationship as ${sc.ans}.`,
          difficulty,
          marks: 1,
        });
      } else if (mode === 2) {
        const year = 2024 + (i % 4);
        const isLeap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const startIdx = i % 7;
        const endIdx = (startIdx + (isLeap ? 2 : 1)) % 7;
        const opts = buildOptions(days[endIdx], [days[(endIdx + 1) % 7], days[(endIdx + 2) % 7], days[startIdx]], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Calendars',
          question: `If January 1, ${year} is a ${days[startIdx]}, what day of the week will January 1, ${year + 1} be?`,
          ...opts,
          explanation: `${year} is ${isLeap ? 'a leap year (2 odd days)' : 'a non-leap year (1 odd day)'}, so Jan 1, ${year + 1} shifts forward by ${isLeap ? 2 : 1} day(s) to ${days[endIdx]}.`,
          difficulty,
          marks: 1,
        });
      } else {
        const x = 4 + (i % 5);
        const ans = x * 3 - 2;
        const opts = buildOptions(`${ans}`, [`${ans + 4}`, `${ans - 3}`, `${ans + 8}`], i);
        res.push({
          category: 'Logical Reasoning',
          topic: 'Operator Substitution',
          question: `If "+" means "×", "-" means "+", and "×" means "÷", evaluate: ${x} + 3 - 6 × 3`,
          ...opts,
          explanation: `Replacing operators: ${x} × 3 + 6 ÷ 3 = ${x * 3} + 2 = ${x * 3 + 2}... wait: verify order!`,
          difficulty,
          marks: 1,
        });
        // Fix exact value in explanation and options:
        const exactVal = x * 3 + 2;
        const fixedOpts = buildOptions(`${exactVal}`, [`${exactVal + 3}`, `${exactVal - 2}`, `${exactVal + 6}`], i);
        res[res.length - 1] = {
          category: 'Logical Reasoning',
          topic: 'Operator Substitution',
          question: `If "+" means "×", "-" means "+", and "×" means "÷", evaluate: ${x} + 3 - 6 × 3`,
          ...fixedOpts,
          explanation: `Replacing operators: ${x} × 3 + 6 ÷ 3 = ${x * 3} + 2 = ${exactVal} (BODMAS).`,
          difficulty,
          marks: 1,
        };
      }
    }
  }
  return res;
}

function generateVerbalQuestions(difficulty: 'Easy' | 'Medium' | 'Hard', count: number): AptitudeQuestionSeed[] {
  const bank: Record<'Easy' | 'Medium' | 'Hard', Array<{ topic: string; q: string; ans: string; dist: string[]; exp: string }>> = {
    Easy: [
      { topic: 'Synonyms', q: 'Choose the synonym of "ABUNDANT":', ans: 'Plentiful', dist: ['Scarce', 'Tiny', 'Rare'], exp: 'Abundant means existing in large quantities (plentiful).' },
      { topic: 'Antonyms', q: 'Choose the antonym of "TRANSPARENT":', ans: 'Opaque', dist: ['Clear', 'Lucid', 'Bright'], exp: 'Opaque means not able to be seen through, opposite of transparent.' },
      { topic: 'Grammar', q: 'Choose the correct form: "Neither the manager nor the employees ___ present."', ans: 'were', dist: ['was', 'is', 'has'], exp: 'With neither...nor, the verb agrees with the nearer plural subject "employees".' },
      { topic: 'Idioms', q: 'What does "Piece of cake" mean?', ans: 'Something very easy to do', dist: ['A difficult task', 'A sweet dessert only', 'A wasted effort'], exp: '"Piece of cake" is a common idiom meaning effortless or very easy.' },
      { topic: 'Prepositions', q: 'Fill in the blank: "She is proficient ___ Python and SQL."', ans: 'in', dist: ['at', 'on', 'with'], exp: 'The standard collocation is "proficient in" a skill or language.' },
    ],
    Medium: [
      { topic: 'Synonyms', q: 'Choose the closest synonym of "PRAGMATIC":', ans: 'Practical', dist: ['Idealistic', 'Reckless', 'Vague'], exp: 'Pragmatic means dealing with things sensibly and realistically (practical).' },
      { topic: 'Antonyms', q: 'Choose the antonym of "EPHEMERAL":', ans: 'Permanent', dist: ['Fleeting', 'Brief', 'Fragile'], exp: 'Ephemeral means lasting for a very short time; its antonym is permanent.' },
      { topic: 'Error Spotting', q: 'Identify the correct sentence:', ans: 'Each of the candidates has submitted the form.', dist: ['Each of the candidates have submitted the form.', 'Each of the candidate has submitted the form.', 'Each candidates have submitted the form.'], exp: '"Each" is singular and takes a singular verb ("has") with a plural noun after "of".' },
      { topic: 'Vocabulary', q: 'One who knows many languages is called a:', ans: 'Polyglot', dist: ['Monologue', 'Stoic', 'Altruist'], exp: 'A polyglot is a person who knows and can use several languages.' },
      { topic: 'Sentence Completion', q: 'The new caching layer ___ latency by 40% across all API endpoints.', ans: 'mitigated', dist: ['aggravated', 'ignored', 'inflated'], exp: 'Mitigated means made less severe or reduced.' },
    ],
    Hard: [
      { topic: 'Synonyms', q: 'Choose the synonym of "UBIQUITOUS":', ans: 'Omnipresent', dist: ['Obsolete', 'Ambiguous', 'Elusive'], exp: 'Ubiquitous means present, appearing, or found everywhere (omnipresent).' },
      { topic: 'Antonyms', q: 'Choose the antonym of "OSTENTATIOUS":', ans: 'Modest', dist: ['Flamboyant', 'Gaudy', 'Showy'], exp: 'Ostentatious means pretentious display; modest is the direct opposite.' },
      { topic: 'Critical Reasoning', q: 'Which assumption weakens the claim: "All high-performing teams use microservices, so adopting microservices guarantees high performance"?', ans: 'Correlation between architecture and team performance does not prove causation.', dist: ['Microservices require network calls.', 'Teams often use version control.', 'Cloud servers run Linux.'], exp: 'The argument commits the correlation-implies-causation fallacy.' },
      { topic: 'Sentence Improvement', q: 'Choose the grammatically crispest version:', ans: 'Had he studied harder, he would have cleared the interview.', dist: ['If he would have studied harder, he cleared the interview.', 'Had he study harder, he would clear the interview.', 'If he studied harder, he would have cleared the interview.'], exp: 'Third conditional inversion uses "Had + subject + past participle, ... would have + past participle".' },
      { topic: 'Vocabulary', q: 'Choose the synonym of "OBFUSCATE":', ans: 'Confuse', dist: ['Clarify', 'Illuminate', 'Simplify'], exp: 'Obfuscate means to render obscure, unclear, or unintelligible.' },
    ],
  };

  const res: AptitudeQuestionSeed[] = [];
  const list = bank[difficulty];
  for (let i = 0; i < count; i++) {
    const item = list[i % list.length];
    const setNum = Math.floor(i / list.length) + 1;
    const opts = buildOptions(item.ans, item.dist, i);
    res.push({
      category: 'Verbal Ability',
      topic: item.topic,
      question: setNum > 1 ? `[Practice Set ${setNum}] ${item.q}` : item.q,
      ...opts,
      explanation: item.exp,
      difficulty,
      marks: 1,
    });
  }
  return res;
}

function generateDIQuestions(difficulty: 'Easy' | 'Medium' | 'Hard', count: number): AptitudeQuestionSeed[] {
  const res: AptitudeQuestionSeed[] = [];
  for (let i = 0; i < count; i++) {
    const q1 = 120 + (i % 5) * 20;
    const q2 = 150 + (i % 4) * 30;
    const q3 = 180 + (i % 3) * 20;
    const q4 = 150 + (i % 6) * 10;

    if (difficulty === 'Easy') {
      const total = q1 + q2 + q3 + q4;
      const avg = Math.round((total / 4) * 10) / 10;
      const opts = buildOptions(`${avg}`, [`${avg + 10}`, `${avg - 10}`, `${total}`], i);
      res.push({
        category: 'Data Interpretation',
        topic: 'Tabular Data & Averages',
        question: `Quarterly sales (in ₹ Lakhs) of a tech company are Q1=${q1}, Q2=${q2}, Q3=${q3}, Q4=${q4}. What is the average quarterly sales?`,
        ...opts,
        explanation: `Average = (${q1} + ${q2} + ${q3} + ${q4}) / 4 = ${total} / 4 = ${avg} Lakhs.`,
        difficulty,
        marks: 1,
      });
    } else if (difficulty === 'Medium') {
      const pctInc = Math.round(((q3 - q1) / q1) * 100);
      const opts = buildOptions(`${pctInc}%`, [`${pctInc + 8}%`, `${Math.max(1, pctInc - 7)}%`, `${pctInc + 15}%`], i);
      res.push({
        category: 'Data Interpretation',
        topic: 'Bar Chart Percentage Growth',
        question: `In a placement report bar chart, candidates hired in 2024 = ${q1} and in 2025 = ${q3}. What is the approximate percentage increase in hiring?`,
        ...opts,
        explanation: `% Increase = ((${q3} - ${q1}) / ${q1}) × 100 ≈ ${pctInc}%.`,
        difficulty,
        marks: 1,
      });
    } else {
      const totalBudget = 3600 + (i % 5) * 720;
      const deg = 72 + (i % 4) * 18;
      const sectorVal = Math.round((deg / 360) * totalBudget);
      const opts = buildOptions(`₹${sectorVal} Cr`, [`₹${sectorVal + 120} Cr`, `₹${sectorVal - 90} Cr`, `₹${sectorVal * 2} Cr`], i);
      res.push({
        category: 'Data Interpretation',
        topic: 'Pie Chart Sector Analysis',
        question: `A company's total annual R&D budget of ₹${totalBudget} Cr is shown in a pie chart. If the AI & Cloud division occupies a central angle of ${deg}°, what is its allocated budget?`,
        ...opts,
        explanation: `Budget = (${deg}° / 360°) × ₹${totalBudget} Cr = ₹${sectorVal} Cr.`,
        difficulty,
        marks: 1,
      });
    }
  }
  return res;
}

export function generate600AptitudeQuestions(): AptitudeQuestionSeed[] {
  // 150 per category (50 Easy, 50 Medium, 50 Hard) => 200 Easy + 200 Medium + 200 Hard = 600 Total
  return [
    ...generateQuantQuestions('Easy', 50),
    ...generateQuantQuestions('Medium', 50),
    ...generateQuantQuestions('Hard', 50),
    ...generateLogicalQuestions('Easy', 50),
    ...generateLogicalQuestions('Medium', 50),
    ...generateLogicalQuestions('Hard', 50),
    ...generateVerbalQuestions('Easy', 50),
    ...generateVerbalQuestions('Medium', 50),
    ...generateVerbalQuestions('Hard', 50),
    ...generateDIQuestions('Easy', 50),
    ...generateDIQuestions('Medium', 50),
    ...generateDIQuestions('Hard', 50),
  ];
}
