import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReadingData } from '@/contexts/ReadingDataContext';
import { tieUpSeason } from '@/lib/tieUp';

const MIN_BOOKS = 5;

/** Points to the Tie-Up in December and January, if the year has enough books for one. */
const TieUpBanner = () => {
  const { data, session, isCustomData } = useReadingData();
  const year = tieUpSeason(new Date());
  if (year === null || !isCustomData) return null;
  const books = data.filter(m => m.year === year).reduce((sum, m) => sum + m.books.length, 0);
  if (books < MIN_BOOKS) return null;
  return (
    <Link
      to={`/tie-up/${year}`}
      className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-5 py-2.5 text-sm text-foreground transition-colors hover:bg-primary/20"
    >
      {session ? 'Your' : 'Peishan’s'} {year} Tie-Up is ready
      <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
    </Link>
  );
};

export default TieUpBanner;
