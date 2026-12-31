import React from 'react';
import { cn } from '../utils';

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  userName?: string;
  userEmail?: string;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  userName,
  userEmail,
  onLogout,
  className,
  ...props
}) => {
  return (
    <header
      className={cn(
        'flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200 shadow-sm',
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-4">
        {title && <h1 className="text-xl font-semibold text-gray-800">{title}</h1>}
      </div>
      <div className="flex items-center gap-4">
        {(userName || userEmail) && (
          <div className="flex flex-col text-right">
            {userName && <span className="text-sm font-medium text-gray-900">{userName}</span>}
            {userEmail && <span className="text-xs text-gray-500">{userEmail}</span>}
          </div>
        )}
        {onLogout && (
          <button
            onClick={onLogout}
            className="px-3.5 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
};
