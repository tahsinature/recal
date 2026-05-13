/**
 * A tiny curated set of "on this day" facts, keyed by MM-DD.
 * Offline-only and intentionally small — a delightful sprinkle, not an encyclopedia.
 */
type Fact = { year: number; text: string }

const FACTS: Record<string, Fact[]> = {
  '01-01': [
    { year: 1983, text: 'TCP/IP became the standard protocol of ARPANET.' },
    { year: 1959, text: 'Cuban Revolution: Fidel Castro entered Havana.' },
  ],
  '02-14': [
    { year: 1946, text: 'The ENIAC, the first general-purpose electronic computer, was unveiled.' },
  ],
  '03-14': [
    { year: 1879, text: 'Albert Einstein was born.' },
    { year: 1994, text: 'Linux 1.0 was released.' },
  ],
  '04-12': [
    { year: 1961, text: 'Yuri Gagarin became the first human to journey into space.' },
  ],
  '05-13': [
    { year: 1846, text: 'The United States declared war on Mexico.' },
    { year: 1981, text: 'Pope John Paul II was shot in St. Peter’s Square.' },
  ],
  '05-25': [
    { year: 1977, text: 'Star Wars premiered.' },
  ],
  '06-15': [
    { year: 1215, text: 'King John of England sealed the Magna Carta at Runnymede.' },
  ],
  '07-20': [
    { year: 1969, text: 'Apollo 11 landed on the Moon.' },
  ],
  '08-04': [
    { year: 1693, text: 'Dom Pérignon, according to legend, invented Champagne.' },
  ],
  '09-09': [
    { year: 1947, text: 'A literal moth caused the first computer "bug".' },
  ],
  '10-29': [
    { year: 1969, text: 'The first message was sent over ARPANET.' },
  ],
  '11-09': [
    { year: 1989, text: 'The Berlin Wall fell.' },
  ],
  '12-25': [
    { year: 1990, text: 'The first successful test of the World Wide Web ran on Christmas Day.' },
  ],
}

export function getFactsForToday(d: Date): Fact[] {
  const key = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  return FACTS[key] ?? []
}

function pad(n: number) { return n < 10 ? `0${n}` : `${n}` }
