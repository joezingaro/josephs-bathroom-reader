export function pickOther(items, current, random = Math.random) {
  const others = items.filter((item) => item !== current);
  return others[Math.floor(random() * others.length)];
}
