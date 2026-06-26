import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
  className?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'info' | 'destructive';
  color?: string;
}

const variantStyles = {
  default: 'bg-card',
  primary: 'gradient-primary text-primary-foreground',
  success: 'gradient-success text-success-foreground',
  warning: 'gradient-warning text-warning-foreground',
  info: 'gradient-info text-info-foreground',
  destructive: 'gradient-destructive text-destructive-foreground',
};

const colorStyles: Record<string, string> = {
  indigo: 'border-l-4 border-l-indigo-500',
  emerald: 'border-l-4 border-l-emerald-500',
  blue: 'border-l-4 border-l-blue-500',
  orange: 'border-l-4 border-l-orange-500',
  pink: 'border-l-4 border-l-pink-500',
  purple: 'border-l-4 border-l-purple-500',
};

export function StatCard({ 
  title, 
  value, 
  icon, 
  trend, 
  description, 
  className,
  variant = 'default',
  color
}: StatCardProps) {
  const isColored = variant !== 'default';
  
  return (
    <Card className={cn(
      'shadow-card hover:shadow-card-hover transition-all duration-300',
      variantStyles[variant],
      color && colorStyles[color],
      className
    )}>
      <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full">
        <div>
          {/* Top row: Title and Icon */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className={cn(
              'text-xs sm:text-sm font-medium truncate',
              isColored ? 'opacity-90' : 'text-muted-foreground'
            )}>
              {title}
            </p>
            {icon && (
              <div className={cn(
                'p-2 sm:p-2.5 rounded-xl flex-shrink-0',
                isColored ? 'bg-card/20' : 'bg-primary/10'
              )}>
                {icon}
              </div>
            )}
          </div>

          {/* Value row (full width) */}
          <p className={cn(
            'text-xl sm:text-2xl xl:text-3xl font-bold tracking-tight',
            isColored ? '' : 'text-foreground'
          )}>
            {value}
          </p>
        </div>

        {/* Bottom content: Trend & Description */}
        {(trend || description) && (
          <div className="mt-2.5">
            {trend && (
              <div className={cn(
                'flex items-center gap-1 text-xs sm:text-sm flex-wrap',
                isColored 
                  ? 'opacity-90' 
                  : trend.isPositive ? 'text-success' : 'text-destructive'
              )}>
                <div className="flex items-center gap-0.5">
                  {trend.isPositive ? (
                    <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  )}
                  <span>{trend.isPositive ? '+' : ''}{trend.value}%</span>
                </div>
                <span className={cn('text-[10px] sm:text-xs', isColored ? 'opacity-75' : 'text-muted-foreground')}>
                  vs last month
                </span>
              </div>
            )}
            {description && (
              <p className={cn(
                'text-xs sm:text-sm mt-1 line-clamp-2',
                isColored ? 'opacity-75' : 'text-muted-foreground'
              )}>
                {description}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}