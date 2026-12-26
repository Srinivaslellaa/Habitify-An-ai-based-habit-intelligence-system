import { useEffect, useState } from 'react';
import { Quote } from 'lucide-react';

const DAILY_QUOTES = [
  'Consistency grows quietly: one small promise kept today.',
  'You do not need a perfect day. You need one next step.',
  'A habit becomes lighter every time you return to it.',
  'Make the next action small enough to begin right now.',
  'Progress is built by showing up on ordinary days.',
  'Your pace is allowed to be steady instead of spectacular.',
  'Keep one promise to yourself today; let that be enough.',
  'A missed day is a pause, not a verdict. Begin again.',
  'The person you are becoming is shaped by what you repeat.',
  'Small effort, repeated with care, changes the shape of a year.',
  'Start where you are, and make the first step count.',
  'You can build confidence by keeping today’s smallest promise.',
  'Return to the habit, not to the guilt.',
  'A little done consistently is more powerful than a lot postponed.',
  'Make room for progress, even when the day is not perfect.',
  'Today is another chance to practice being consistent.',
];

const getIndiaDateParts = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const partMap = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    year: Number(partMap.year),
    month: Number(partMap.month),
    day: Number(partMap.day),
  };
};

const DailyQuote = () => {
  const [dateParts, setDateParts] = useState(getIndiaDateParts);

  useEffect(() => {
    const intervalId = window.setInterval(() => setDateParts(getIndiaDateParts()), 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const dayNumber = Math.floor(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day) / 86_400_000);
  const quote = DAILY_QUOTES[((dayNumber % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length];

  return (
    <section className="mb-8 flex items-start gap-3 border-y border-slate-200 py-4 dark:border-white/10">
      <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#c44b35] dark:text-[#ff9a80]" />
      <div>
        <p className="text-[11px] font-semibold uppercase text-[#a44030] dark:text-[#ff9a80]">A note for today</p>
        <blockquote className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
          “{quote}”
        </blockquote>
      </div>
    </section>
  );
};

export default DailyQuote;