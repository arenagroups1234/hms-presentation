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
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className={cn(
              'text-sm font-medium',
              isColored ? 'opacity-90' : 'text-muted-foreground'
            )}>
              {title}
            </p>
            <p className={cn(
              'text-3xl font-bold mt-2 tracking-tight',
              isColored ? '' : 'text-foreground'
            )}>
              {value}
            </p>
            {trend && (
              <div className={cn(
                'flex items-center gap-1 mt-2 text-sm',
                isColored 
                  ? 'opacity-90' 
                  : trend.isPositive ? 'text-success' : 'text-destructive'
              )}>
                {trend.isPositive ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span>{trend.isPositive ? '+' : ''}{trend.value}%</span>
                <span className={cn(isColored ? 'opacity-75' : 'text-muted-foreground')}>
                  vs last month
                </span>
              </div>
            )}
            {description && (
              <p className={cn(
                'text-sm mt-2',
                isColored ? 'opacity-75' : 'text-muted-foreground'
              )}>
                {description}
              </p>
            )}
          </div>
          {icon && (
            <div className={cn(
              'p-3 rounded-xl',
              isColored ? 'bg-white/20' : 'bg-primary/10'
            )}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}