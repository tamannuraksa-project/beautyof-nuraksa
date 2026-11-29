import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SplitWordHeading } from '@/components/motion/SplitWordHeading';

export function PageBanner({
  breadcrumbLabel,
  title,
  subtitle,
  tone = 'navy',
}: {
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  tone?: 'navy' | 'forest';
}) {
  const bgClass = tone === 'forest' ? 'bg-dark-forest text-on-dark-forest' : 'bg-deep-navy text-on-deep-navy';

  return (
    <section className={`${bgClass} py-section-sm border-b border-on-deep-navy/10`}>
      <div className="max-w-7xl mx-auto px-page-margin">
        <div className="flex flex-col gap-gutter-sm">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-sage-green">
            <Link href="/" className="hover:text-golden-yellow transition-colors py-1">
              Beranda
            </Link>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-golden-yellow">{breadcrumbLabel}</span>
          </nav>
          <SplitWordHeading
            as="h1"
            text={title}
            immediate
            className="font-display text-display-md-mobile md:text-display-md text-balance"
          />
          <p className="font-body text-body-md text-on-deep-navy/85 max-w-2xl text-pretty">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
