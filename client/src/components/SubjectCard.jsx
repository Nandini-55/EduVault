import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getSubjectIconComponent, getSubjectPalette } from '../utils/subjectIcons';

export const SubjectCard = ({ subject, index = 0 }) => {
  const Icon = getSubjectIconComponent(subject.icon);
  const palette = getSubjectPalette(index);

  return (
    <Link
      to={`/explore?subject=${encodeURIComponent(subject.slug)}`}
      className="ev-card-hover group flex flex-col justify-between p-5"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${palette.bg} ${palette.text}`}>
            <Icon className="h-5 w-5" />
          </div>
          <span className="rounded-full bg-[#F7F8FC] border border-[#E8EAF1] px-2.5 py-1 text-xs font-medium text-[#727B8C]">
            {subject.resourceCount ?? 0} {(subject.resourceCount ?? 0) === 1 ? 'material' : 'materials'}
          </span>
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#26334A] group-hover:text-[#6C63B5] transition-colors">
          {subject.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#727B8C] line-clamp-2">
          {subject.description}
        </p>
      </div>

      <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C63B5]">
        Browse materials
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
};
