import { Globe, Calendar, Languages, Download, Share2, BookmarkPlus, CalendarHeart, Type } from 'lucide-react'

const FEATURES = [
  { icon: Calendar, title: 'Single or multi-month', body: 'One month, six months, the whole year — arrange in row, column, grid, or magazine spread.' },
  { icon: Languages, title: '16 locales built in', body: 'Bangla, Hindi, Arabic, Japanese, Spanish — month names and weekdays via the platform.' },
  { icon: Globe, title: 'Holidays for 10 countries', body: 'Pre-loaded calendars — show with dots, or import as marks you can customize.' },
  { icon: CalendarHeart, title: 'Mark anything', body: 'Highlight birthdays, anniversaries, sprints. Add emoji, labels, custom colors, strike-through.' },
  { icon: Type, title: 'Designed to be designed', body: '12 themes, 15 fonts, full color and typography control. Five header styles, four today indicators.' },
  { icon: Download, title: 'Export anywhere', body: 'PNG at 1×–4×, SVG, PDF, standalone HTML, or one-click copy to clipboard.' },
  { icon: Share2, title: 'Shareable link', body: 'Your entire configuration is encoded in the URL — paste it anywhere.' },
  { icon: BookmarkPlus, title: 'Save your presets', body: 'Build a library of your favorite calendar styles. Stored locally, always there.' },
]

export function Features() {
  return (
    <section className="px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">What's inside</div>
        <h2 className="mt-2 font-display text-4xl">Everything you need to make a calendar you're proud of.</h2>
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title}>
              <div className="inline-flex size-9 items-center justify-center rounded-lg bg-foreground text-background">
                <f.icon className="size-4" />
              </div>
              <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
