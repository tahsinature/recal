import { pad2 } from './date-utils'

export type Country = {
  code: string
  name: string
  flag: string
}

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
]

export type Holiday = { date: string; name: string }

/** nth weekday of a month, e.g. 4th Thursday of November. weekday: 0=Sun..6=Sat */
function nthWeekdayOfMonth(year: number, month: number, weekday: number, nth: number) {
  const first = new Date(year, month, 1)
  const offset = (weekday - first.getDay() + 7) % 7
  return new Date(year, month, 1 + offset + (nth - 1) * 7)
}

/** Last weekday of a month, e.g. last Monday of May. */
function lastWeekdayOfMonth(year: number, month: number, weekday: number) {
  const last = new Date(year, month + 1, 0)
  const offset = (last.getDay() - weekday + 7) % 7
  return new Date(year, month, last.getDate() - offset)
}

const iso = (y: number, m: number, d: number) => `${y}-${pad2(m + 1)}-${pad2(d)}`
const isoDate = (d: Date) => iso(d.getFullYear(), d.getMonth(), d.getDate())

export function getHolidays(country: string, year: number): Holiday[] {
  switch (country) {
    case 'US':
      return [
        { date: iso(year, 0, 1), name: "New Year's Day" },
        { date: isoDate(nthWeekdayOfMonth(year, 0, 1, 3)), name: 'MLK Day' },
        { date: isoDate(nthWeekdayOfMonth(year, 1, 1, 3)), name: "Presidents' Day" },
        { date: isoDate(lastWeekdayOfMonth(year, 4, 1)), name: 'Memorial Day' },
        { date: iso(year, 5, 19), name: 'Juneteenth' },
        { date: iso(year, 6, 4), name: 'Independence Day' },
        { date: isoDate(nthWeekdayOfMonth(year, 8, 1, 1)), name: 'Labor Day' },
        { date: isoDate(nthWeekdayOfMonth(year, 9, 1, 2)), name: 'Columbus Day' },
        { date: iso(year, 10, 11), name: 'Veterans Day' },
        { date: isoDate(nthWeekdayOfMonth(year, 10, 4, 4)), name: 'Thanksgiving' },
        { date: iso(year, 11, 25), name: 'Christmas Day' },
      ]
    case 'UK':
      return [
        { date: iso(year, 0, 1), name: "New Year's Day" },
        { date: isoDate(nthWeekdayOfMonth(year, 4, 1, 1)), name: 'Early May Bank Holiday' },
        { date: isoDate(lastWeekdayOfMonth(year, 4, 1)), name: 'Spring Bank Holiday' },
        { date: isoDate(lastWeekdayOfMonth(year, 7, 1)), name: 'Summer Bank Holiday' },
        { date: iso(year, 11, 25), name: 'Christmas Day' },
        { date: iso(year, 11, 26), name: 'Boxing Day' },
      ]
    case 'BD':
      return [
        { date: iso(year, 1, 21), name: 'Language Martyrs Day' },
        { date: iso(year, 2, 17), name: "Sheikh Mujib's Birthday" },
        { date: iso(year, 2, 26), name: 'Independence Day' },
        { date: iso(year, 3, 14), name: 'Pohela Boishakh' },
        { date: iso(year, 4, 1), name: 'May Day' },
        { date: iso(year, 7, 15), name: 'National Mourning Day' },
        { date: iso(year, 11, 16), name: 'Victory Day' },
        { date: iso(year, 11, 25), name: 'Christmas Day' },
      ]
    case 'IN':
      return [
        { date: iso(year, 0, 1), name: "New Year's Day" },
        { date: iso(year, 0, 26), name: 'Republic Day' },
        { date: iso(year, 7, 15), name: 'Independence Day' },
        { date: iso(year, 9, 2), name: 'Gandhi Jayanti' },
        { date: iso(year, 11, 25), name: 'Christmas Day' },
      ]
    case 'CA':
      return [
        { date: iso(year, 0, 1), name: "New Year's Day" },
        { date: isoDate(lastWeekdayOfMonth(year, 4, 1)), name: 'Victoria Day' },
        { date: iso(year, 6, 1), name: 'Canada Day' },
        { date: isoDate(nthWeekdayOfMonth(year, 8, 1, 1)), name: 'Labour Day' },
        { date: isoDate(nthWeekdayOfMonth(year, 9, 1, 2)), name: 'Thanksgiving' },
        { date: iso(year, 10, 11), name: 'Remembrance Day' },
        { date: iso(year, 11, 25), name: 'Christmas Day' },
        { date: iso(year, 11, 26), name: 'Boxing Day' },
      ]
    case 'AU':
      return [
        { date: iso(year, 0, 1), name: "New Year's Day" },
        { date: iso(year, 0, 26), name: 'Australia Day' },
        { date: iso(year, 3, 25), name: 'ANZAC Day' },
        { date: iso(year, 11, 25), name: 'Christmas Day' },
        { date: iso(year, 11, 26), name: 'Boxing Day' },
      ]
    case 'DE':
      return [
        { date: iso(year, 0, 1), name: 'Neujahrstag' },
        { date: iso(year, 4, 1), name: 'Tag der Arbeit' },
        { date: iso(year, 9, 3), name: 'Tag der Deutschen Einheit' },
        { date: iso(year, 11, 25), name: '1. Weihnachtstag' },
        { date: iso(year, 11, 26), name: '2. Weihnachtstag' },
      ]
    case 'FR':
      return [
        { date: iso(year, 0, 1), name: "Jour de l'An" },
        { date: iso(year, 4, 1), name: 'Fête du Travail' },
        { date: iso(year, 4, 8), name: 'Victoire 1945' },
        { date: iso(year, 6, 14), name: 'Fête Nationale' },
        { date: iso(year, 10, 11), name: 'Armistice' },
        { date: iso(year, 11, 25), name: 'Noël' },
      ]
    case 'JP':
      return [
        { date: iso(year, 0, 1), name: '元日' },
        { date: isoDate(nthWeekdayOfMonth(year, 0, 1, 2)), name: '成人の日' },
        { date: iso(year, 1, 11), name: '建国記念の日' },
        { date: iso(year, 3, 29), name: '昭和の日' },
        { date: iso(year, 4, 3), name: '憲法記念日' },
        { date: iso(year, 4, 5), name: 'こどもの日' },
        { date: iso(year, 7, 11), name: '山の日' },
        { date: iso(year, 10, 3), name: '文化の日' },
        { date: iso(year, 10, 23), name: '勤労感謝の日' },
      ]
    case 'BR':
      return [
        { date: iso(year, 0, 1), name: 'Confraternização Universal' },
        { date: iso(year, 3, 21), name: 'Tiradentes' },
        { date: iso(year, 4, 1), name: 'Dia do Trabalho' },
        { date: iso(year, 8, 7), name: 'Independência' },
        { date: iso(year, 9, 12), name: 'N. Sra. Aparecida' },
        { date: iso(year, 10, 2), name: 'Finados' },
        { date: iso(year, 10, 15), name: 'Proclamação da República' },
        { date: iso(year, 11, 25), name: 'Natal' },
      ]
    default:
      return []
  }
}
