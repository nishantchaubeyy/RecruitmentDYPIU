import { Job } from '../types';

// Number of days before the deadline at which a job is considered "closing soon".
const CLOSING_SOON_DAYS = 7;

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Whole days from today until the deadline (negative if the deadline has passed). */
export function daysUntilDeadline(deadline: string): number {
  const end = new Date(deadline);
  end.setHours(0, 0, 0, 0);
  const diffMs = end.getTime() - startOfToday().getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/** A job's deadline has passed (deadline date is before today). */
export function isDeadlinePassed(deadline: string): boolean {
  return daysUntilDeadline(deadline) < 0;
}

/**
 * Effective "closed" state: an explicitly Closed/Archived job, or a Published
 * job whose deadline has passed (when auto-close is enabled).
 */
export function isJobClosed(job: Job, autoClose = true): boolean {
  if (job.status === 'Closed' || job.status === 'Archived') return true;
  if (autoClose && isDeadlinePassed(job.deadline)) return true;
  return false;
}

/** Computed "closing soon": open, deadline within the window, not already passed. */
export function isClosingSoon(job: Job): boolean {
  if (isJobClosed(job)) return false;
  const days = daysUntilDeadline(job.deadline);
  return days >= 0 && days <= CLOSING_SOON_DAYS;
}
