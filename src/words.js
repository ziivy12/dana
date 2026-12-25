// العدد والمعدود بلغة سليمة. obl = الجر أو النصب (لؤلؤتين)، وبدونه الرفع (لؤلؤتان).
const counted = (n, { zero, one, two, twoObl, few, many, hundred }, obl) => {
  if (n === 0) return zero;
  if (n === 1) return one;
  if (n === 2) return obl ? twoObl : two;
  const r = n % 100;
  if (r >= 3 && r <= 10) return `${n} ${few}`;
  return `${n} ${r >= 11 ? many : hundred}`;
};
export const pearls = (n, obl) => counted(n, { zero: 'لا شيء', one: 'لؤلؤة واحدة', two: 'لؤلؤتان', twoObl: 'لؤلؤتين', few: 'لآلئ', many: 'لؤلؤة', hundred: 'لؤلؤة' }, obl);
export const fathoms = (n) => counted(n, { zero: 'السطح', one: 'باع واحد', two: 'باعان', twoObl: 'باعين', few: 'أبواع', many: 'باعًا', hundred: 'باع' });
export const rightAnswers = (n) => counted(n, { zero: 'بلا إجابات صحيحة', one: 'إجابة صحيحة واحدة', two: 'إجابتان صحيحتان', twoObl: 'إجابتين صحيحتين', few: 'إجابات صحيحة', many: 'إجابة صحيحة', hundred: 'إجابة صحيحة' });
export const players = (n) => counted(n, { zero: 'لا لاعبين', one: 'لاعب واحد', two: 'لاعبان', twoObl: 'لاعبين', few: 'لاعبين', many: 'لاعبًا', hundred: 'لاعب' });
export const danas = (n) => counted(n, { zero: '', one: 'دانة واحدة', two: 'دانتان', twoObl: 'دانتين', few: 'دانات', many: 'دانة', hundred: 'دانة' });
