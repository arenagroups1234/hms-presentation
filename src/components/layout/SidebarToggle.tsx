import { ChevronLeft, PanelLeft } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function SidebarToggle() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const isMobile = useIsMobile();

  const tooltipText = sidebarCollapsed ? 'Open sidebar' : 'Close sidebar';

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={toggleSidebar}
          className={cn(
            // Position and Size
            'fixed top-[10px] z-[60] h-11 w-11 flex items-center justify-center rounded-xl border group',
            // Horizontal Position Transition
            sidebarCollapsed ? 'left-[10px]' : 'left-[196px]',
            // Transitions & Easing
            'transition-all duration-300 cubic-bezier(0.4, 0, 0.2, 1)',
            // Micro-animations on hover/active
            'hover:scale-105 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            
            // Light Mode Styling (Glassmorphism + Apple + Stripe inspired)
            'bg-white/80 border-neutral-200/80 backdrop-blur-md',
            'shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)]',
            
            // Dark Mode Styling (Deep black / dark gray + soft border + glow)
            'dark:bg-zinc-950/85 dark:border-zinc-800/80',
            'dark:shadow-[0_0_15px_rgba(255,255,255,0.03)] dark:hover:shadow-[0_0_20px_rgba(255,255,255,0.08)]'
          )}
          aria-label={tooltipText}
        >
          <div className="relative w-5 h-5 flex items-center justify-center">
            {/* PanelLeft (static icon) */}
            <PanelLeft
              className={cn(
                'h-5 w-5 absolute transition-all duration-300 ease-in-out',
                'opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-75 group-hover:rotate-45 text-neutral-500 dark:text-zinc-400'
              )}
            />
            {/* ChevronLeft (hover icon, rotated based on sidebarCollapsed) */}
            <ChevronLeft
              className={cn(
                'h-5 w-5 absolute transition-all duration-300 ease-in-out',
                'opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 text-neutral-800 dark:text-zinc-100',
                sidebarCollapsed ? 'rotate-180' : 'rotate-0'
              )}
            />
          </div>
        </button>
      </TooltipTrigger>
      <TooltipContent 
        side="right" 
        align="center"
        className="text-xs bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-none font-medium px-2.5 py-1.5 shadow-md rounded-md"
      >
        {tooltipText}
      </TooltipContent>
    </Tooltip>
  );
}
