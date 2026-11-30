import type { PageHeaderProps } from "./interface";

export function PageHeader({
  title,
  description,
  icon,
  actions,
}: PageHeaderProps) {
  return (
    <header className='flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-slate-900 to-blue-dark p-5 text-white shadow-sm sm:p-8'>
      <div className='flex min-w-0 items-center gap-4'>
        {icon && (
          <span
            className='grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15'
            aria-hidden='true'
          >
            {icon}
          </span>
        )}
        <div className='min-w-0'>
          <h1 className='break-words text-3xl font-semibold tracking-tight sm:text-4xl'>
            {title}
          </h1>
          {description && (
            <p className='mt-2 text-sm text-slate-200 sm:text-base'>
              {description}
            </p>
          )}
        </div>
      </div>
      {actions}
    </header>
  );
}
