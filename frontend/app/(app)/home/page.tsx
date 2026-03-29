import type { Metadata } from 'next';

type DashboardSection = {
  title: string;
  message: string;
  actionLabel?: string;
};

const dashboardSections: DashboardSection[] = [
  {
    title: 'Upcoming trips',
    message: 'You do not have any upcoming trips.',
    actionLabel: 'Start a Trip',
  },
  {
    title: 'Countdowns',
    message: 'You do not have any countdowns.',
    actionLabel: 'Start a Countdown',
  },
  {
    title: 'Unanswered Polls',
    message: 'You do not have any unanswered polls.',
  },
  {
    title: 'Friend Request',
    message: 'You do not have any requests.',
  },
];

export const metadata: Metadata = {
  title: 'Dashboard | TripTribe',
};

export default function HomePage() {
  return (
    <section className='mx-auto w-full max-w-400 pb-16'>
      <h1 className='font-[Ibarra_Real_Nova,serif] text-5xl font-bold text-slate-900 tracking-[-0.1em]'>
        Dashboard
      </h1>

      <div className='mt-10 rounded-3xl border border-slate-200 bg-[#e8f2f4] p-4 sm:p-5  shadow-2xl'>
        <div className='space-y-4'>
          {dashboardSections.map((section) => (
            <article
              key={section.title}
              className='rounded-2xl bg-[#f6f6f6] p-3 sm:p-4'
            >
              <h2 className='text-xs font-medium text-slate-900'>
                {section.title}
              </h2>

              <div className='mt-3 flex flex-col gap-2 sm:flex-row sm:items-center'>
                <div className='w-full rounded-xl border border-slate-200 bg-[#f8f8f8] px-3 py-2.5 text-sm text-slate-500'>
                  {section.message}
                </div>

                {section.actionLabel ? (
                  <button
                    type='button'
                    className='shrink-0 rounded-lg bg-[#00c8b3] px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-[#33d3c2]'
                  >
                    {section.actionLabel}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
