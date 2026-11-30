import type { StatusType } from '../hooks/useValTracker';
import { AlertIcon, CheckIcon, ClockIcon } from './Icons';

interface StatusBannerProps {
  message: string;
  type: StatusType;
}

export function StatusBanner({ message, type }: StatusBannerProps) {
  if (!message) return null;

  return (
    <div className={`status-banner status-${type} animate-rise`} role="status" aria-live="polite">
      <span className="status-icon">
        {type === 'success' && <CheckIcon size={16} />}
        {(type === 'error' || type === 'warning') && <AlertIcon size={16} />}
        {type === 'info' && <ClockIcon size={16} />}
      </span>
      <span className="status-text">{message}</span>
    </div>
  );
}
