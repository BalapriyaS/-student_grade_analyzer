import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface NotificationItem {
  id: string;
  type: 'success' | 'error';
  message: string;
}

interface ToastBannerProps {
  notification: NotificationItem | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`no-print mb-5 flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200'
          : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
        )}
        <span className="font-medium">{notification.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded p-1 opacity-75 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
