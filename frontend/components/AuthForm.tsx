type Props = {
  title: string;
  subtitle?: string;
  buttonText: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export default function AuthForm({
  title,
  subtitle,
  buttonText,
  children,
  footer,
}: Props) {
  return (
    <form action='/home' className='w-full max-w-md space-y-6'>
      <header className='space-y-2'>
        <h1 className='text-3xl font-semibold tracking-tight text-slate-900'>
          {title}
        </h1>
        {subtitle ? <p className='text-md text-slate-900'>{subtitle}</p> : null}
      </header>

      <div className='space-y-4'>{children}</div>

      <button
        type='submit'
        className='w-full rounded-xl bg-[#00C8B3] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500'
      >
        {buttonText}
      </button>

      {footer ? (
        <div className='pt-2 text-center text-sm text-slate-700'>{footer}</div>
      ) : null}
    </form>
  );
}
