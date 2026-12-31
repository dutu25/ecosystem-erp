import React from 'react';
import { cn } from '../utils';

export interface SidebarItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  active?: boolean;
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  items: SidebarItem[];
  brandName?: string;
  onItemClick?: (item: SidebarItem, e: React.MouseEvent) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  brandName = 'Ecosystem ERP',
  onItemClick,
  className,
  ...props
}) => {
  return (
    <aside
      className={cn(
        'flex flex-col w-64 h-screen bg-gray-900 text-white border-r border-gray-800',
        className
      )}
      {...props}
    >
      <div className="flex items-center h-16 px-6 border-b border-gray-800">
        <span className="text-lg font-bold tracking-wider">{brandName}</span>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {items.map((item, index) => (
          <a
            key={index}
            href={item.href}
            onClick={(e) => onItemClick?.(item, e)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              item.active
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            )}
          >
            {item.icon && <span className="w-5 h-5 flex items-center justify-center">{item.icon}</span>}
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
};
