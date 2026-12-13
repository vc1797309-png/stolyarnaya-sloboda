import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function SectionHeading({ eyebrow, title, description, href, linkLabel }: { eyebrow: string; title: string; description?: string; href?: string; linkLabel?: string }) {
  return <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 md:mb-10">
    <div><p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold mb-3">{eyebrow}</p><h2 className="serif text-3xl sm:text-4xl lg:text-[46px] leading-[1.08] tracking-[-.03em]">{title}</h2>{description && <p className="mt-3 text-sm text-muted-foreground max-w-lg leading-6">{description}</p>}</div>
    {href && <Link to={href} className="inline-flex items-center gap-2 text-sm border-b border-primary/40 pb-1 self-start md:self-auto hover:text-primary transition-colors" data-testid={`link-section-${linkLabel}`}>{linkLabel}<ArrowUpRight size={15} /></Link>}
  </div>;
}
