import { ArrowRight } from 'lucide-react';

const AVATAR_TONES = [
  'bg-indigo-50 text-indigo-700 border-indigo-100',
  'bg-slate-100 text-slate-700 border-slate-200',
  'bg-blue-50 text-blue-700 border-blue-100',
  'bg-violet-50 text-violet-700 border-violet-100',
];

function getInitials(name = 'CO') {
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase() || 'CO';
}

function getToneClass(name = '') {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

const RESOURCE_LABEL = {
  folder: 'Folder',
  sheet: 'Sheet',
  doc: 'Doc',
  pdf: 'PDF',
  link: 'Link',
};

export default function ExperienceCard({ experience, onSelect }) {
  const companyName = experience.companyId?.name || 'Company';
  const initials = getInitials(companyName);
  const toneClass = getToneClass(companyName);
  const hasCustomRole =
    experience.jobRole && experience.jobRole.toLowerCase() !== 'placement experience';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(experience)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(experience);
        }
      }}
      className="group flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4 transition-all hover:border-indigo-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-600"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        {/* 40x40px Monogram Avatar */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tracking-wide ${toneClass}`}
        >
          {initials}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
              {companyName}
            </h3>
            {hasCustomRole && (
              <span className="truncate text-xs text-slate-500">· {experience.jobRole}</span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
              Batch {experience.batchYear}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
              {experience.department?.join(', ') || 'All'}
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-600">
              {RESOURCE_LABEL[experience.resourceType] || 'Drive'}
            </span>
          </div>
        </div>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:text-indigo-600">
        Preview
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}
