import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type JSX,
  type ReactNode
} from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  type TooltipContentProps
} from 'recharts'
import {
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Code2,
  Copy,
  CornerDownLeft,
  EllipsisVertical,
  FilePlus2,
  Folder,
  FolderOpen,
  FolderPlus,
  GitBranch,
  Info,
  Languages,
  Laptop,
  ListChecks,
  LogOut,
  MessageSquareText,
  Paperclip,
  PanelLeft,
  PanelRight,
  Pin,
  Plug,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Square
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from '@/components/ui/context-menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar
} from '@/components/ui/sidebar'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@/components/ui/tooltip'
import {
  ToggleGroup,
  ToggleGroupItem
} from '@/components/ui/toggle-group'
import { cn } from '@/lib/utils'

type NavItem = {
  label: string
  icon: LucideIcon
  active?: boolean
  customizeTooltip?: boolean
}

type SessionRow = {
  id: string
  label: string
  active?: boolean
}

type SessionGroup = {
  id: string
  name: string
  rows: SessionRow[]
}

type PanelMode = 'overview' | 'models'
type StatsRange = 'all' | '30d' | '7d'

type Metric = {
  label: string
  value: string
}

type OverviewRangeData = {
  metrics: Metric[]
  heatmapRows: string[]
  footnote: string
}

type ModelChartPoint = {
  label: string
  value: number
  tooltipLabel?: string
  tooltip?: ModelTooltipRow[]
}

type ModelTooltipRow = {
  model: string
  color: string
  value: string
}

type ModelBreakdownRow = {
  model: string
  color: string
  volume: string
  share: string
}

type ModelRangeData = {
  axisMax: number
  axisTicks: number[]
  chart: ModelChartPoint[]
  barSize: number
  models: ModelBreakdownRow[]
}

const navItems: NavItem[] = [
  { label: 'New session', icon: Plus, active: true },
  { label: 'Scheduled', icon: Clock3 },
  { label: 'Customize', icon: BriefcaseBusiness },
  { label: 'More', icon: ChevronDown, customizeTooltip: true }
]

const sessionGroups: SessionGroup[] = [
  {
    id: 'codex-bar-helper',
    name: 'codex-bar-helper',
    rows: [{ id: 'codex-general', label: 'General coding session' }]
  },
  {
    id: 'playground',
    name: 'playground',
    rows: [
      { id: 'playground-general', label: 'General coding session' },
      {
        id: 'playground-sync',
        label: 'Sync Claude Code CLI history to desktop app'
      },
      { id: 'playground-model', label: 'Model inquiry session' }
    ]
  }
]

const overviewHeatmapRows = [
  '00000000000100000000000000',
  '00000002020000000000022000',
  '00000002222200000000022000',
  '00000020223000000002222120',
  '00000000222000000000222210',
  '00000000220000000000020002',
  '00000000000000000000002200'
]

const overviewRanges: Record<StatsRange, OverviewRangeData> = {
  all: {
    metrics: [
      { label: 'Sessions', value: '144' },
      { label: 'Messages', value: '23,624' },
      { label: 'Total tokens', value: '440.7M' },
      { label: 'Active days', value: '34' },
      { label: 'Current streak', value: '1d' },
      { label: 'Longest streak', value: '5d' },
      { label: 'Peak hour', value: '4 PM' },
      { label: 'Favorite model', value: 'glm-5.1' }
    ],
    heatmapRows: overviewHeatmapRows,
    footnote: 'You’ve used ~2824× more tokens than Pride and Prejudice.'
  },
  '30d': {
    metrics: [
      { label: 'Sessions', value: '54' },
      { label: 'Messages', value: '8,144' },
      { label: 'Total tokens', value: '342.4M' },
      { label: 'Active days', value: '15' },
      { label: 'Current streak', value: '1d' },
      { label: 'Longest streak', value: '5d' },
      { label: 'Peak hour', value: '4 PM' },
      { label: 'Favorite model', value: 'glm-5.1' }
    ],
    heatmapRows: overviewHeatmapRows,
    footnote: 'You’ve used ~2784× more tokens than The Hobbit.'
  },
  '7d': {
    metrics: [
      { label: 'Sessions', value: '5' },
      { label: 'Messages', value: '502' },
      { label: 'Total tokens', value: '17.0M' },
      { label: 'Active days', value: '3' },
      { label: 'Current streak', value: '1d' },
      { label: 'Longest streak', value: '5d' },
      { label: 'Peak hour', value: '4 PM' },
      { label: 'Favorite model', value: 'glm-5.1' }
    ],
    heatmapRows: overviewHeatmapRows,
    footnote: 'You’ve used ~23× more tokens than War and Peace.'
  }
}

const modelChartConfig = {
  value: {
    label: 'Tokens',
    color: '#6f9fe9'
  }
} satisfies ChartConfig

const mockModelTooltipMixes = [
  [0.76, 0.21, 0.03],
  [0.68, 0.25, 0.07],
  [0.82, 0.14, 0.04],
  [0.59, 0.34, 0.07]
]

function formatMockTooltipValue(value: number): string {
  if (value >= 1) {
    return `${value.toFixed(1)}M`
  }

  return `${(value * 1000).toFixed(1)}k`
}

function createMockModelTooltip(total: number, index: number): ModelTooltipRow[] {
  const mix = mockModelTooltipMixes[index % mockModelTooltipMixes.length]

  return [
    { model: 'glm-5.1', color: '#5d8fde', value: formatMockTooltipValue(total * mix[0]) },
    { model: 'glm-4.7', color: '#77a9ef', value: formatMockTooltipValue(total * mix[1]) },
    {
      model: 'glm-4.7-flash',
      color: '#a7c9fa',
      value: formatMockTooltipValue(total * mix[2])
    }
  ]
}

function withMockModelTooltips(
  chart: ModelChartPoint[],
  tooltipLabels: string[]
): ModelChartPoint[] {
  return chart.map((point, index) => ({
    ...point,
    tooltipLabel: point.tooltipLabel ?? (point.label || tooltipLabels[index]),
    tooltip: point.tooltip ?? createMockModelTooltip(point.value, index)
  }))
}

const modelRanges: Record<StatsRange, ModelRangeData> = {
  all: {
    axisMax: 160,
    axisTicks: [0, 40, 80, 120, 160],
    barSize: 8,
    chart: withMockModelTooltips([
      { label: 'Jan 7', value: 1.4 },
      { label: '', value: 0.2 },
      { label: 'Jan 20', value: 3.1 },
      { label: '', value: 0.2 },
      { label: 'Jan 26', value: 1.5 },
      { label: '', value: 0.2 },
      { label: 'Jan 30', value: 0.6 },
      { label: '', value: 58 },
      { label: 'Feb 5', value: 1.6 },
      { label: '', value: 0.8 },
      { label: 'Feb 25', value: 0.1 },
      { label: '', value: 14 },
      { label: 'Apr 8', value: 16 },
      { label: '', value: 0.5 },
      { label: 'Apr 21', value: 2.1 },
      { label: '', value: 2.6 },
      { label: 'Apr 27', value: 1.9 },
      { label: '', value: 0.6 },
      { label: '', value: 20 },
      { label: 'May 2', value: 58 },
      {
        label: '',
        value: 96,
        tooltipLabel: 'May 7',
        tooltip: [
          { model: 'glm-5.1', color: '#5d8fde', value: '96.2M' },
          { model: 'glm-4.7', color: '#77a9ef', value: '86.8k' },
          { model: 'glm-4.7-flash', color: '#a7c9fa', value: '172.6k' }
        ]
      },
      { label: '', value: 140 },
      { label: 'May 15', value: 17 }
    ], [
      'Jan 7',
      'Jan 13',
      'Jan 20',
      'Jan 22',
      'Jan 26',
      'Jan 28',
      'Jan 30',
      'Feb 2',
      'Feb 5',
      'Feb 10',
      'Feb 25',
      'Mar 24',
      'Apr 8',
      'Apr 14',
      'Apr 21',
      'Apr 24',
      'Apr 27',
      'Apr 30',
      'May 1',
      'May 2',
      'May 7',
      'May 10',
      'May 15'
    ]),
    models: [
      { model: 'glm-5.1', color: '#6f9fe9', volume: '337.9M in · 1.9M out', share: '77.1%' },
      { model: 'glm-4.7', color: '#7fadef', volume: '93.2M in · 2.2M out', share: '21.6%' },
      { model: 'glm-5', color: '#91b9f5', volume: '3.8M in · 25.3k out', share: '0.9%' },
      { model: 'glm-4.7-flash', color: '#a7c9fa', volume: '1.5M in · 48.9k out', share: '0.3%' }
    ]
  },
  '30d': {
    axisMax: 160,
    axisTicks: [0, 40, 80, 120, 160],
    barSize: 24,
    chart: withMockModelTooltips([
      { label: 'Apr 20', value: 1.3 },
      { label: '', value: 1.8 },
      { label: 'Apr 22', value: 2.7 },
      { label: '', value: 0.9 },
      { label: 'Apr 24', value: 1.6 },
      { label: '', value: 0.4 },
      { label: 'Apr 28', value: 20 },
      { label: 'Apr 30', value: 58 },
      { label: '', value: 1.1 },
      {
        label: 'May 7',
        value: 96,
        tooltip: [
          { model: 'glm-5.1', color: '#5d8fde', value: '96.2M' },
          { model: 'glm-4.7', color: '#77a9ef', value: '86.8k' },
          { model: 'glm-4.7-flash', color: '#a7c9fa', value: '172.6k' }
        ]
      },
      { label: '', value: 140 },
      { label: '', value: 16 },
      { label: 'May 15', value: 0.3 }
    ], [
      'Apr 20',
      'Apr 21',
      'Apr 22',
      'Apr 23',
      'Apr 24',
      'Apr 26',
      'Apr 28',
      'Apr 30',
      'May 3',
      'May 7',
      'May 10',
      'May 12',
      'May 15'
    ]),
    models: [
      { model: 'glm-5.1', color: '#6f9fe9', volume: '337.9M in · 1.9M out', share: '99.0%' },
      { model: 'glm-4.7', color: '#7fadef', volume: '93.2M in · 2.2M out', share: '0.5%' },
      { model: 'glm-4.7-flash', color: '#a7c9fa', volume: '1.5M in · 48.9k out', share: '0.4%' }
    ]
  },
  '7d': {
    axisMax: 18,
    axisTicks: [0, 4.5, 9, 13.5, 18],
    barSize: 174,
    chart: withMockModelTooltips([
      {
        label: 'May 13',
        value: 17,
        tooltip: [{ model: 'glm-5.1', color: '#5d8fde', value: '17.0M' }]
      },
      { label: 'May 15', value: 0.1 }
    ], ['May 13', 'May 15']),
    models: [
      { model: 'glm-5.1', color: '#6f9fe9', volume: '337.9M in · 1.9M out', share: '100.0%' }
    ]
  }
}

const sidebarLayoutStyle = {
  '--sidebar-width': '288px',
  '--sidebar-width-icon': '0px'
} as CSSProperties

function sendWindowCommand(channel: string): void {
  window.electron.ipcRenderer.send(channel)
}

function BurstMark({ className = '' }: { className?: string }): JSX.Element {
  return (
    <span className={`burst-mark ${className}`} aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => (
        <i key={index} style={{ '--turn': `${index * 30}deg` } as CSSProperties} />
      ))}
    </span>
  )
}

function PixelHelper(): JSX.Element {
  const pixels = [
    '00100100',
    '01111110',
    '11011011',
    '11111111',
    '01011010',
    '01011010'
  ]

  return (
    <span className="pixel-helper" aria-hidden="true">
      {pixels.flatMap((row, rowIndex) =>
        row.split('').map((pixel, columnIndex) => (
          <i
            key={`${rowIndex}-${columnIndex}`}
            className={pixel === '0' ? 'is-empty' : undefined}
          />
        ))
      )}
    </span>
  )
}

function PlainTooltip({
  children,
  label,
  side = 'top',
  className
}: {
  children: ReactNode
  label: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  className?: string
}): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className={cn('plain-tooltip', className)} side={side} sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

function WindowControls({ muted = false }: { muted?: boolean }): JSX.Element {
  return (
    <div className={cn('window-controls', muted && 'is-muted')}>
      <button
        className="control close"
        type="button"
        aria-label="Close window"
        onClick={() => sendWindowCommand('window:close')}
      />
      <button
        className="control minimize"
        type="button"
        aria-label="Minimize window"
        onClick={() => sendWindowCommand('window:minimize')}
      />
      <button
        className="control zoom"
        type="button"
        aria-label="Toggle maximize window"
        onClick={() => sendWindowCommand('window:toggle-maximize')}
      />
    </div>
  )
}

function ShortcutTooltip({
  children,
  label,
  shortcut,
  side = 'bottom'
}: {
  children: ReactNode
  label: string
  shortcut: string
  side?: 'top' | 'right' | 'bottom' | 'left'
}): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="app-tooltip" side={side} sideOffset={8}>
        <span>{label}</span>
        <kbd>{shortcut}</kbd>
      </TooltipContent>
    </Tooltip>
  )
}

function SidebarChromeTools(): JSX.Element {
  return (
    <div className="sidebar-tools">
      <ShortcutTooltip label="Collapse sidebar" shortcut="⌘B">
        <SidebarTrigger className="sidebar-tool-button panel-trigger" aria-label="Collapse sidebar" />
      </ShortcutTooltip>
      <ShortcutTooltip label="Search" shortcut="⌘K">
        <Button
          className="sidebar-tool-button"
          variant="ghost"
          size="icon"
          type="button"
          aria-label="Search"
        >
          <Search />
        </Button>
      </ShortcutTooltip>
    </div>
  )
}

function ModeSwitch(): JSX.Element {
  return (
    <div className="mode-switch" role="tablist" aria-label="Mode">
      <Button
        className="mode-tab cowork-tab"
        variant="ghost"
        type="button"
        role="tab"
        aria-selected="false"
      >
        <ListChecks />
        <span>Cowork</span>
      </Button>
      <Button
        className="mode-tab code-tab"
        variant="ghost"
        type="button"
        role="tab"
        aria-selected="true"
      >
        <Code2 />
        <span>Code</span>
      </Button>
    </div>
  )
}

function FilterMenu(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="group-action-button"
          variant="ghost"
          size="icon"
          type="button"
          aria-label="Filter sessions"
        >
          <SlidersHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="app-menu filter-menu"
        side="bottom"
        align="end"
        sideOffset={5}
      >
        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <span>Status</span>
              <span className="menu-value is-active">Active</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu status-submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">
                <span>Active</span>
                <Check className="menu-check" />
              </DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Archived</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">All</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <span>Project</span>
              <span className="menu-value">All</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">All</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">codex-bar-helper</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">playground</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <span>Environment</span>
              <span className="menu-value">All</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">All</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Local</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Gateway</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <span>Last activity</span>
              <span className="menu-value">All</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">All</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Today</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">This week</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <span>Group by</span>
              <span className="menu-value">Project</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">Project</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Status</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Environment</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <span>Sort by</span>
              <span className="menu-value">Recency</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">Recency</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Name</DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">Activity</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function CustomizeSidebarHint({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="customize-sidebar-popover" side="right" sideOffset={8}>
        <Settings />
        <span>Customize sidebar</span>
      </TooltipContent>
    </Tooltip>
  )
}

function PrimaryNavigation(): JSX.Element {
  return (
    <SidebarGroup className="primary-nav-group">
      <SidebarGroupContent>
        <SidebarMenu className="primary-nav">
          {navItems.map(({ label, icon: Icon, active, customizeTooltip }) => {
            const button = (
              <SidebarMenuButton className="nav-row" isActive={active} tooltip={label}>
                <Icon />
                <span>{label}</span>
              </SidebarMenuButton>
            )

            return (
              <SidebarMenuItem key={label}>
                {customizeTooltip ? <CustomizeSidebarHint>{button}</CustomizeSidebarHint> : button}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function SessionContextMenuItems({ dropdown = false }: { dropdown?: boolean }): JSX.Element {
  if (dropdown) {
    return (
      <>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="app-menu-item">Open in</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="app-menu submenu open-in-submenu" sideOffset={6}>
            <DropdownMenuItem className="app-menu-item">
              Split view <DropdownMenuShortcut>1</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">
              Cursor <DropdownMenuShortcut>2</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">
              VS Code <DropdownMenuShortcut>3</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">
              Zed <DropdownMenuShortcut>4</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">
              Finder <DropdownMenuShortcut>5</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuItem className="app-menu-item">
          Pin <DropdownMenuShortcut>P</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">
          Mark as unread <DropdownMenuShortcut>U</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">
          Rename <DropdownMenuShortcut>R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">
          Fork <DropdownMenuShortcut>F</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="app-menu-item">Move to group</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
            <DropdownMenuItem className="app-menu-item">codex-bar-helper</DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">playground</DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">New group…</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuItem className="app-menu-item">
          Archive <DropdownMenuShortcut>A</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item danger">
          Delete <DropdownMenuShortcut>D</DropdownMenuShortcut>
        </DropdownMenuItem>
      </>
    )
  }

  return (
    <>
      <ContextMenuSub>
        <ContextMenuSubTrigger className="app-menu-item">Open in</ContextMenuSubTrigger>
        <ContextMenuSubContent className="app-menu submenu open-in-submenu" sideOffset={6}>
          <ContextMenuItem className="app-menu-item">
            Split view <ContextMenuShortcut>1</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem className="app-menu-item">
            Cursor <ContextMenuShortcut>2</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem className="app-menu-item">
            VS Code <ContextMenuShortcut>3</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem className="app-menu-item">
            Zed <ContextMenuShortcut>4</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem className="app-menu-item">
            Finder <ContextMenuShortcut>5</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
      <ContextMenuSeparator className="app-menu-separator" />
      <ContextMenuItem className="app-menu-item">
        Pin <ContextMenuShortcut>P</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem className="app-menu-item">
        Mark as unread <ContextMenuShortcut>U</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem className="app-menu-item">
        Rename <ContextMenuShortcut>R</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem className="app-menu-item">
        Fork <ContextMenuShortcut>F</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSeparator className="app-menu-separator" />
      <ContextMenuSub>
        <ContextMenuSubTrigger className="app-menu-item">Move to group</ContextMenuSubTrigger>
        <ContextMenuSubContent className="app-menu submenu" sideOffset={6}>
          <ContextMenuItem className="app-menu-item">codex-bar-helper</ContextMenuItem>
          <ContextMenuItem className="app-menu-item">playground</ContextMenuItem>
          <ContextMenuItem className="app-menu-item">New group…</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
      <ContextMenuSeparator className="app-menu-separator" />
      <ContextMenuItem className="app-menu-item">
        Archive <ContextMenuShortcut>A</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem className="app-menu-item danger">
        Delete <ContextMenuShortcut>D</ContextMenuShortcut>
      </ContextMenuItem>
    </>
  )
}

function SessionRowButton({
  row,
  selected,
  onSelect
}: {
  row: SessionRow
  selected: boolean
  onSelect: () => void
}): JSX.Element {
  const [actionOpen, setActionOpen] = useState(false)
  const [actionPointerInside, setActionPointerInside] = useState(false)
  const [actionPressed, setActionPressed] = useState(false)
  const [rowPointerInside, setRowPointerInside] = useState(false)
  const rowHot = rowPointerInside || actionPointerInside || actionOpen

  return (
    <SidebarMenuItem
      className="session-menu-item"
      data-row-hot={rowHot ? 'true' : undefined}
      data-action-hot={actionPointerInside ? 'true' : undefined}
      data-action-open={actionOpen ? 'true' : undefined}
      data-action-pressed={actionPressed ? 'true' : undefined}
      onPointerEnter={() => setRowPointerInside(true)}
      onPointerLeave={() => setRowPointerInside(false)}
    >
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <SidebarMenuButton
            className="session-row"
            isActive={selected || row.active}
            tooltip={row.label}
            type="button"
            onClick={onSelect}
          >
            <span className="session-dot" />
            <span className="session-label">{row.label}</span>
          </SidebarMenuButton>
        </ContextMenuTrigger>
        <ContextMenuContent className="app-menu session-context-menu">
          <SessionContextMenuItems />
        </ContextMenuContent>
      </ContextMenu>

      <DropdownMenu
        modal={false}
        open={actionOpen}
        onOpenChange={(open) => {
          setActionOpen(open)
          if (!open) {
            setActionPressed(false)
          }
        }}
      >
        <DropdownMenuTrigger asChild>
          <SidebarMenuAction
            className="session-row-action"
            aria-label="Session menu"
            data-action-hot={actionPointerInside ? 'true' : undefined}
            data-action-pressed={actionPressed ? 'true' : undefined}
            onFocus={() => setRowPointerInside(true)}
            onBlur={() => {
              setActionPointerInside(false)
              setActionPressed(false)
            }}
            onPointerEnter={() => {
              setRowPointerInside(true)
              setActionPointerInside(true)
            }}
            onPointerLeave={() => setActionPointerInside(false)}
            onPointerDown={() => {
              setRowPointerInside(true)
              setActionPointerInside(true)
              setActionPressed(true)
            }}
            onPointerUp={() => setActionPressed(false)}
            onPointerCancel={() => setActionPressed(false)}
          >
            <EllipsisVertical />
          </SidebarMenuAction>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="app-menu session-context-menu"
          side="bottom"
          align="end"
          sideOffset={5}
        >
          <SessionContextMenuItems dropdown />
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

function SessionGroupBlock({
  group,
  selectedSessionId,
  onSelectSession
}: {
  group: SessionGroup
  selectedSessionId: string | null
  onSelectSession: (id: string) => void
}): JSX.Element {
  return (
    <Collapsible defaultOpen className="session-collapsible">
      <SidebarGroup className="session-group-block">
        <div className="session-group-header">
          <SidebarGroupLabel asChild>
            <CollapsibleTrigger className="session-group-title">
              <span>{group.name}</span>
              <ChevronRight className="group-chevron" />
            </CollapsibleTrigger>
          </SidebarGroupLabel>
          <div className="session-group-actions">
            {group.id === 'codex-bar-helper' ? (
              <Button
                className="group-action-button add-session-button"
                variant="ghost"
                size="icon"
                type="button"
                aria-label="New session in group"
              >
                <Plus />
              </Button>
            ) : null}
            <FilterMenu />
          </div>
        </div>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu className="session-menu">
              {group.rows.map((row) => (
                <SessionRowButton
                  key={row.id}
                  row={row}
                  selected={selectedSessionId === row.id}
                  onSelect={() => onSelectSession(row.id)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}

function SessionList({
  selectedSessionId,
  onSelectSession
}: {
  selectedSessionId: string | null
  onSelectSession: (id: string) => void
}): JSX.Element {
  return (
    <div className="session-list">
      {sessionGroups.map((group) => (
        <SessionGroupBlock
          key={group.id}
          group={group}
          selectedSessionId={selectedSessionId}
          onSelectSession={onSelectSession}
        />
      ))}
    </div>
  )
}

function AccountMenu(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton className="gateway" type="button">
          <BurstMark className="footer-burst" />
          <span className="gateway-name">Cowork 3P</span>
          <span className="gateway-dot">·</span>
          <span className="gateway-muted">Gateway</span>
          <ChevronDown />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="app-menu account-menu"
        side="top"
        align="start"
        sideOffset={9}
      >
        <DropdownMenuLabel className="account-menu-title">Cowork 3P</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem className="app-menu-item">
            <Settings />
            Settings
            <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="app-menu-item">
              <Languages />
              Language
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
              <DropdownMenuItem className="app-menu-item">
                English <Check className="menu-check" />
              </DropdownMenuItem>
              <DropdownMenuItem className="app-menu-item">简体中文</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="app-menu-item">
            <Info />
            Learn more
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="app-menu submenu" sideOffset={6}>
            <DropdownMenuItem className="app-menu-item">Documentation</DropdownMenuItem>
            <DropdownMenuItem className="app-menu-item">Release notes</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuItem className="app-menu-item">
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function PreferenceMenu(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="footer-control-button"
          variant="ghost"
          size="icon"
          type="button"
          aria-label="Preferences"
        >
          <SlidersHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="app-menu theme-menu"
        side="top"
        align="end"
        sideOffset={16}
      >
        <DropdownMenuLabel className="menu-section-label">Theme</DropdownMenuLabel>
        <DropdownMenuItem className="app-menu-item">Dark</DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">Mid</DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">Light</DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">
          Match system <Check className="menu-check" />
        </DropdownMenuItem>
        <DropdownMenuSeparator className="app-menu-separator" />
        <DropdownMenuLabel className="menu-section-label">Font</DropdownMenuLabel>
        <DropdownMenuItem className="app-menu-item">
          Anthropic Sans <Check className="menu-check" />
        </DropdownMenuItem>
        <DropdownMenuItem className="app-menu-item">Match system</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AppSidebarBody({
  floating = false,
  selectedSessionId,
  onSelectSession
}: {
  floating?: boolean
  selectedSessionId: string | null
  onSelectSession: (id: string) => void
}): JSX.Element {
  return (
    <>
      <SidebarHeader className={cn('app-sidebar-header', floating && 'is-floating')}>
        {!floating ? <WindowControls /> : null}
        {!floating ? <SidebarChromeTools /> : null}
        <ModeSwitch />
      </SidebarHeader>
      <SidebarContent className="app-sidebar-content">
        <PrimaryNavigation />
        <SessionList selectedSessionId={selectedSessionId} onSelectSession={onSelectSession} />
      </SidebarContent>
      <SidebarFooter className="app-sidebar-footer">
        <SidebarMenu>
          <SidebarMenuItem className="footer-menu-item">
            <AccountMenu />
            <PreferenceMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  )
}

function AppSidebar({
  selectedSessionId,
  onSelectSession
}: {
  selectedSessionId: string | null
  onSelectSession: (id: string) => void
}): JSX.Element {
  return (
    <ShadcnSidebar className="app-sidebar" collapsible="offcanvas">
      <AppSidebarBody
        selectedSessionId={selectedSessionId}
        onSelectSession={onSelectSession}
      />
      <SidebarRail className="sidebar-rail-hitbox" />
    </ShadcnSidebar>
  )
}

function CollapsedChrome({
  onPeek
}: {
  onPeek: () => void
}): JSX.Element {
  const { setOpen } = useSidebar()

  return (
    <div className="collapsed-chrome">
      <WindowControls />
      <ShortcutTooltip label="Expand sidebar" shortcut="⌘B">
        <Button
          className="collapsed-sidebar-button"
          variant="ghost"
          size="icon"
          type="button"
          aria-label="Expand sidebar"
          onMouseEnter={onPeek}
          onFocus={onPeek}
          onClick={() => setOpen(true)}
        >
          <PanelLeft />
        </Button>
      </ShortcutTooltip>
    </div>
  )
}

function SidebarPeekLayer({
  onClose,
  selectedSessionId,
  onSelectSession
}: {
  onClose: () => void
  selectedSessionId: string | null
  onSelectSession: (id: string) => void
}): JSX.Element {
  const { setOpen } = useSidebar()

  return (
    <div className="sidebar-peek-layer" onMouseLeave={onClose}>
      <ShadcnSidebar className="sidebar-peek-panel" collapsible="none">
        <AppSidebarBody
          floating
          selectedSessionId={selectedSessionId}
          onSelectSession={onSelectSession}
        />
      </ShadcnSidebar>
      <Button
        className="peek-dock-button"
        variant="ghost"
        size="icon"
        type="button"
        aria-label="Dock sidebar"
        onClick={() => {
          onClose()
          setOpen(true)
        }}
      >
        <PanelLeft />
      </Button>
    </div>
  )
}

function MetricGrid({ metrics }: { metrics: Metric[] }): JSX.Element {
  return (
    <div className="metrics-grid">
      {metrics.map((metric) => (
        <div className="metric-card" key={metric.label}>
          <div className="metric-label">{metric.label}</div>
          <div className="metric-value">{metric.value}</div>
        </div>
      ))}
    </div>
  )
}

function Heatmap({ rows }: { rows: string[] }): JSX.Element {
  return (
    <div className="heatmap" aria-label="Activity heatmap">
      {rows.flatMap((row, rowIndex) =>
        row.split('').map((level, columnIndex) => (
          <span
            className={`heat-cell level-${level}`}
            key={`${rowIndex}-${columnIndex}`}
            aria-hidden="true"
          />
        ))
      )}
    </div>
  )
}

function formatModelAxisTick(value: number): string {
  if (value === 0) {
    return '0'
  }

  return `${value.toFixed(1)}M`
}

function isModelChartPoint(value: unknown): value is ModelChartPoint {
  return typeof value === 'object' && value !== null && 'value' in value
}

function ModelChartTooltip({
  active,
  payload,
  label
}: Partial<TooltipContentProps>): JSX.Element | null {
  const point = payload?.[0]?.payload

  if (!active || !isModelChartPoint(point) || !point.tooltip?.length) {
    return null
  }

  const tooltipLabel = point.tooltipLabel ?? (typeof label === 'string' ? label : '')

  if (!tooltipLabel) {
    return null
  }

  return (
    <div className="model-chart-tooltip">
      <div className="model-chart-tooltip-label">{tooltipLabel}</div>
      <div className="model-chart-tooltip-list">
        {point.tooltip.map((item) => (
          <div className="model-chart-tooltip-row" key={item.model}>
            <span
              className="model-chart-tooltip-swatch"
              style={{ backgroundColor: item.color }}
            />
            <span className="model-chart-tooltip-name">{item.model}</span>
            <span className="model-chart-tooltip-value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ModelsChart({ range }: { range: StatsRange }): JSX.Element {
  const data = modelRanges[range]

  return (
    <div className="models-view">
      <ChartContainer
        className="models-chart"
        config={modelChartConfig}
        initialDimension={{ width: 436, height: 146 }}
      >
        <BarChart
          accessibilityLayer
          data={data.chart}
          margin={{ top: 12, right: 3, bottom: 0, left: 0 }}
          barCategoryGap={range === '7d' ? '35%' : '52%'}
        >
          <YAxis
            axisLine={false}
            tickLine={false}
            tickMargin={7}
            width={43}
            domain={[0, data.axisMax]}
            ticks={data.axisTicks}
            tickFormatter={formatModelAxisTick}
          />
          <XAxis
            axisLine={false}
            dataKey="label"
            interval={0}
            tickLine={false}
            tickMargin={7}
          />
          <ChartTooltip
            allowEscapeViewBox={{ x: true, y: true }}
            content={<ModelChartTooltip />}
            cursor={{ fill: 'rgb(62 63 61 / 72%)' }}
            isAnimationActive={false}
            offset={8}
            wrapperStyle={{ outline: 'none' }}
          />
          <Bar
            dataKey="value"
            fill="var(--color-value)"
            isAnimationActive={false}
            radius={[2, 2, 0, 0]}
            barSize={data.barSize}
          />
        </BarChart>
      </ChartContainer>
      <div className="model-breakdown">
        {data.models.map((model) => (
          <div className="model-row" key={model.model}>
            <span className="model-name">
              <span className="model-swatch" style={{ backgroundColor: model.color }} />
              <span>{model.model}</span>
            </span>
            <span className="model-volume">{model.volume}</span>
            <span className="model-share">{model.share}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatsPanel(): JSX.Element {
  const [mode, setMode] = useState<PanelMode>('overview')
  const [range, setRange] = useState<StatsRange>('all')
  const overview = overviewRanges[range]

  return (
    <Card className="stats-panel" data-mode={mode} aria-label="Cowork overview">
      <div className="stats-tabs">
        <ToggleGroup
          className="tab-left"
          type="single"
          value={mode}
          onValueChange={(value) => {
            if (value) {
              setMode(value as PanelMode)
            }
          }}
        >
          <ToggleGroupItem className="tab-button" value="overview" aria-label="Overview">
            Overview
          </ToggleGroupItem>
          <ToggleGroupItem className="tab-button" value="models" aria-label="Models">
            Models
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          className="tab-right"
          type="single"
          value={range}
          onValueChange={(value) => {
            if (value) {
              setRange(value as StatsRange)
            }
          }}
        >
          <ToggleGroupItem className="range-button" value="all" aria-label="All time">
            All
          </ToggleGroupItem>
          <ToggleGroupItem className="range-button" value="30d" aria-label="30 days">
            30d
          </ToggleGroupItem>
          <ToggleGroupItem className="range-button" value="7d" aria-label="7 days">
            7d
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {mode === 'overview' ? (
        <>
          <MetricGrid metrics={overview.metrics} />
          <Heatmap rows={overview.heatmapRows} />
          <p className="panel-footnote">{overview.footnote}</p>
        </>
      ) : (
        <ModelsChart range={range} />
      )}
    </Card>
  )
}

function SessionDetail(): JSX.Element {
  return (
    <>
      <header className="detail-header">
        <div className="detail-title">
          <strong>playground</strong>
          <span>/</span>
          <span>Sync Claude Code CLI history to desktop app</span>
          <ChevronDown />
        </div>
        <div className="detail-toolbar">
          <Button className="detail-toolbar-button" variant="ghost" size="icon" type="button">
            <MessageSquareText />
          </Button>
          <Button className="detail-toolbar-button" variant="ghost" size="icon" type="button">
            <PanelRight />
          </Button>
          <Button className="detail-toolbar-button chevron-only" variant="ghost" size="icon" type="button">
            <ChevronDown />
          </Button>
        </div>
      </header>
      <section className="session-detail" aria-label="Selected session">
        <div className="user-bubble">
          claude desktop应用的聊天记录看起来并不与claude code cli同步，有什么办法将cli的记录同步到desktop app?
        </div>
        <article className="answer-body">
          <p>Claude Code CLI 和 Claude Desktop 是两个独立的应用，聊天记录目前没有原生的同步机制。</p>
          <p>
            <strong>现状:</strong>
          </p>
          <ul>
            <li>
              CLI 的对话历史存储在本地 <code>~/.claude/projects/</code> 目录下
            </li>
            <li>Desktop 的对话历史存储在 Anthropic 的云端账户中</li>
            <li>两者的会话系统完全独立</li>
          </ul>
          <p>
            <strong>可行的变通方案:</strong>
          </p>
          <ol>
            <li>
              <strong>共享 CLAUDE.md / Memory 文件</strong> — CLI 的 memory 系统{' '}
              <code>~/.claude/projects/*/memory/</code> 可以在 Desktop 中通过手动粘贴 CLAUDE.md 内容来共享上下文，但这不是真正的聊天记录同步。
            </li>
            <li>
              <strong>Claude Code Web App</strong> — 通过 <code>claude.ai/code</code>{' '}
              可以在浏览器中使用 Claude Code，这和 CLI 的账户体系更接近。
            </li>
            <li>
              <strong>导出对话</strong> — CLI 中可以用 <code>/export</code>{' '}
              导出对话为 JSON，然后手动粘贴到 Desktop 中作为上下文。
            </li>
          </ol>
          <p>
            <strong>实际建议:</strong>{' '}
            如果你需要在两个工具之间保持连续的上下文，最实用的做法是把关键信息写到项目的 <code>CLAUDE.md</code>{' '}
            文件中，这个文件 CLI 和 Desktop 都能读取到。但完整的聊天记录双向同步目前是不支持的。
          </p>
        </article>
        <div className="detail-message-actions">
          <Button className="detail-inline-action" variant="ghost" size="icon" type="button">
            <Copy />
          </Button>
          <Button className="detail-inline-action is-hovered" variant="ghost" size="icon" type="button">
            <Pin />
          </Button>
          <span>2w ago</span>
        </div>
        <BurstMark className="detail-loading-burst" />
      </section>
    </>
  )
}

type PromptPillProps = ComponentPropsWithoutRef<'button'> & {
  label: string
  icon: LucideIcon
  muted?: boolean
  active?: boolean
  checked?: boolean
  tip?: string
}

const PromptPill = forwardRef<HTMLButtonElement, PromptPillProps>(function PromptPill(
  {
    label,
    icon: Icon,
    muted,
    active,
    checked,
    tip,
    className,
    ...props
  },
  ref
): JSX.Element {
  return (
    <button
      className={cn(
        'context-pill',
        label === '' && 'icon-only',
        active && 'is-active',
        checked && 'is-checked',
        className
      )}
      ref={ref}
      type="button"
      data-tip={tip}
      {...props}
    >
      <Icon className={muted ? 'muted-icon' : undefined} />
      {label ? <span>{label}</span> : null}
    </button>
  )
})

const recentFolders = [
  { name: 'playground' },
  { name: 'electron-app' },
  { name: 'codexpanel', path: '/Users/drs/.codex/worktrees...' },
  { name: 'codexpanel', path: '/Users/drs/.codex/worktrees...' },
  { name: 'usb.ids' },
  { name: 'codexpanel', path: '/Users/drs/.codex/worktrees...' },
  { name: 'quantex-cli', selected: true },
  { name: 'comate' },
  { name: 'hermes-tui' },
  { name: 'tplat-sso-front-refactor' }
]

const slashCommands = [
  { command: 'btw', hint: 'Ask a quick side question without adding to the conversation' },
  { command: 'ultrareview' },
  { command: 'rewind' },
  { command: 'fork' },
  { command: 'mcp' },
  { command: 'feedback' },
  { command: 'model' },
  { command: 'clear' },
  { command: 'export' }
]

const branchOptions = ['feat/typescript-vite8', 'feature/admin', 'master']

function PromptMenuItem({
  children,
  className,
  muted,
  disabled
}: {
  children: ReactNode
  className?: string
  muted?: boolean
  disabled?: boolean
}): JSX.Element {
  return (
    <DropdownMenuItem
      className={cn('prompt-menu-item', muted && 'is-muted', className)}
      disabled={disabled}
    >
      {children}
    </DropdownMenuItem>
  )
}

function EnvironmentPill(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PromptPill label="Local" icon={Laptop} tip="Where Claude runs" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="prompt-menu run-menu" side="top" align="start" sideOffset={10}>
        <PromptMenuItem>
          <Laptop />
          <span>Local</span>
          <Check className="menu-check" />
          <Settings className="subtle-action" />
        </PromptMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function FolderPill(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PromptPill label="playground" icon={Folder} tip="Working directory /Users/drs/playground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="prompt-menu folder-menu"
        side="top"
        align="start"
        sideOffset={10}
      >
        <DropdownMenuLabel className="prompt-menu-label">Recent</DropdownMenuLabel>
        <DropdownMenuGroup>
          {recentFolders.map((folder, index) => (
            <PromptMenuItem
              key={`${folder.name}-${index}`}
              className={folder.selected ? 'is-highlighted' : undefined}
            >
              <span>{folder.name}</span>
              {folder.path ? <span className="folder-path">{folder.path}</span> : null}
            </PromptMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="prompt-menu-separator" />
        <DropdownMenuGroup>
          <PromptMenuItem>Open folder...</PromptMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function BranchPill(): JSX.Element {
  const [branchQuery, setBranchQuery] = useState('')
  const filteredBranches = useMemo(() => {
    const query = branchQuery.trim().toLowerCase()
    if (!query) {
      return branchOptions
    }
    return branchOptions.filter((branch) => branch.toLowerCase().includes(query))
  }, [branchQuery])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PromptPill label="main" icon={GitBranch} tip="Branch to start from" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="prompt-menu branch-menu"
        side="top"
        align="start"
        sideOffset={10}
      >
        <DropdownMenuGroup>
          {filteredBranches.map((branch) => (
            <PromptMenuItem
              key={branch}
              className={branch === 'feature/admin' ? 'is-highlighted' : undefined}
            >
              <span>{branch}</span>
              {branch === 'feature/admin' ? <Check className="menu-check" /> : null}
            </PromptMenuItem>
          ))}
          {filteredBranches.length === 0 ? (
            <PromptMenuItem muted disabled>
              No branches found
            </PromptMenuItem>
          ) : null}
        </DropdownMenuGroup>
        <div className="branch-search">
          <Search />
          <input
            value={branchQuery}
            onChange={(event) => setBranchQuery(event.target.value)}
            onKeyDown={(event) => event.stopPropagation()}
            placeholder="Search branches..."
            aria-label="Search branches"
          />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function WorktreePill(): JSX.Element {
  const [checked, setChecked] = useState(false)

  return (
    <PromptPill
      label="worktree"
      icon={checked ? Check : Square}
      muted={!checked}
      checked={checked}
      tip="Work in an isolated copy of the repo"
      onClick={() => setChecked((value) => !value)}
    />
  )
}

function AddFolderPill(): JSX.Element {
  return <PromptPill label="" icon={FolderPlus} tip="Add another folder" />
}

function AddContextMenu(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="small-plus" type="button" aria-label="Add" data-tip="Add">
          <Plus />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="prompt-menu add-menu" side="top" align="start" sideOffset={12}>
        <DropdownMenuGroup>
          <PromptMenuItem>
            <Paperclip />
            <span>Add files or photos</span>
          </PromptMenuItem>
          <PromptMenuItem>
            <FolderOpen />
            <span>Add folder</span>
          </PromptMenuItem>
          <PromptMenuItem muted disabled>
            <MessageSquareText />
            <span>Import GitHub issue</span>
          </PromptMenuItem>
          <PromptMenuItem>
            <Square />
            <span>Slash commands</span>
          </PromptMenuItem>
          <PromptMenuItem>
            <Plug />
            <span>Add connectors</span>
          </PromptMenuItem>
          <PromptMenuItem>
            <FilePlus2 />
            <span>Add plugins...</span>
          </PromptMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ModeMenu(): JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="mode-footer-button" type="button">
          Accept edits
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="prompt-menu mode-menu" side="top" align="start" sideOffset={5}>
        <DropdownMenuLabel className="prompt-menu-label mode-label">
          <span>Mode</span>
          <span className="keycaps">
            <kbd>⇧</kbd>
            <kbd>⌘</kbd>
            <kbd>M</kbd>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuGroup>
          <PromptMenuItem>
            <span>Ask permissions</span>
            <DropdownMenuShortcut>1</DropdownMenuShortcut>
          </PromptMenuItem>
          <PromptMenuItem className="is-highlighted">
            <span>Accept edits</span>
            <Check className="menu-check" />
            <DropdownMenuShortcut>2</DropdownMenuShortcut>
          </PromptMenuItem>
          <PromptMenuItem>
            <span>Plan mode</span>
            <DropdownMenuShortcut>3</DropdownMenuShortcut>
          </PromptMenuItem>
          <PromptMenuItem muted disabled>
            <span>Bypass permissions</span>
          </PromptMenuItem>
          <PromptMenuItem muted disabled>
            <span>Enable in Claude Code settings</span>
          </PromptMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SlashCommandMenu({
  value
}: {
  value: string
}): JSX.Element | null {
  const match = /(?:^|\s)\/([^\s]*)$/.exec(value)

  if (!match) {
    return null
  }

  const query = match[1].toLowerCase()
  const commands = slashCommands.filter(({ command }) => command.includes(query))
  const visibleCommands = commands.length > 0 ? commands : slashCommands

  return (
    <div className="slash-command-menu" role="listbox">
      {visibleCommands.map(({ command, hint }, index) => (
        <div
          className={cn('slash-command-item', index === 0 && 'is-active')}
          key={command}
          role="option"
          aria-selected={index === 0}
        >
          <span>{command}</span>
          {hint ? <span className="slash-command-hint">{hint}</span> : null}
        </div>
      ))}
    </div>
  )
}

function PromptDock(): JSX.Element {
  const [promptValue, setPromptValue] = useState('')
  const [isPromptFocused, setIsPromptFocused] = useState(false)
  const hasPromptContent = promptValue.trim().length > 0

  return (
    <div className="prompt-dock">
      <div className="context-strip">
        <EnvironmentPill />
        <FolderPill />
        <BranchPill />
        <WorktreePill />
        <AddFolderPill />
      </div>
      <PixelHelper />
      <div className={cn('prompt-box', isPromptFocused && 'is-focused')}>
        <SlashCommandMenu value={promptValue} />
        <input
          value={promptValue}
          onChange={(event) => setPromptValue(event.target.value)}
          onFocus={() => setIsPromptFocused(true)}
          onBlur={() => setIsPromptFocused(false)}
          placeholder="Describe a task or ask a question"
          aria-label="Describe a task or ask a question"
        />
        <button
          className="send-prompt-button"
          type="button"
          aria-label="Submit prompt"
          disabled={!hasPromptContent}
        >
          <CornerDownLeft aria-hidden="true" />
        </button>
      </div>
      <div className="prompt-footer">
        <ModeMenu />
        <AddContextMenu />
        <div className="effort">
          <span>· High</span>
          <PlainTooltip label="Usage limits" side="top">
            <span className="status-ring" />
          </PlainTooltip>
        </div>
      </div>
    </div>
  )
}

function DetailPromptDock(): JSX.Element {
  return (
    <div className="detail-prompt-dock">
      <div className="branch-strip">
        <span className="branch-icon-box">
          <GitBranch />
        </span>
        <span>main</span>
        <span className="branch-arrow">←</span>
        <span>main</span>
        <div className="branch-actions">
          <span className="diff-badge">
            <span className="diff-add">+821</span>
            <span className="diff-del">-0</span>
          </span>
          <button type="button" className="create-pr-button">
            Create PR
          </button>
        </div>
      </div>
      <div className="detail-prompt-box">
        <span className="placeholder">Type / for commands</span>
        <CornerDownLeft className="return-icon" aria-hidden="true" />
      </div>
      <div className="prompt-footer">
        <button type="button">Accept edits</button>
        <button className="small-plus" type="button" aria-label="Add">
          +
        </button>
        <div className="effort">
          <span>glm-5.1 · High</span>
          <span className="status-ring is-active" />
        </div>
      </div>
    </div>
  )
}

function WorkspaceContent({
  sidebarOpen,
  onPeekSidebar,
  peekOpen,
  onClosePeek,
  selectedSessionId,
  onSelectSession
}: {
  sidebarOpen: boolean
  onPeekSidebar: () => void
  peekOpen: boolean
  onClosePeek: () => void
  selectedSessionId: string | null
  onSelectSession: (id: string) => void
}): JSX.Element {
  const showSessionDetail = selectedSessionId === 'playground-sync'

  return (
    <SidebarInset className="workspace">
      {!sidebarOpen ? <CollapsedChrome onPeek={onPeekSidebar} /> : null}
      {!sidebarOpen && peekOpen ? (
        <SidebarPeekLayer
          onClose={onClosePeek}
          selectedSessionId={selectedSessionId}
          onSelectSession={onSelectSession}
        />
      ) : null}
      {showSessionDetail ? (
        <>
          <SessionDetail />
          <DetailPromptDock />
        </>
      ) : (
        <>
          <header className="headline">
            <BurstMark />
            <h1>What’s up next, Cowork 3P?</h1>
          </header>
          <StatsPanel />
          <PromptDock />
        </>
      )}
    </SidebarInset>
  )
}

function App(): JSX.Element {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [peekOpen, setPeekOpen] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const lastCollapsedAtRef = useRef(0)

  function handleSidebarOpenChange(open: boolean): void {
    setSidebarOpen(open)
    if (open) {
      setPeekOpen(false)
    } else {
      lastCollapsedAtRef.current = Date.now()
      setPeekOpen(false)
    }
  }

  function handlePeekSidebar(): void {
    if (Date.now() - lastCollapsedAtRef.current < 360) {
      return
    }
    setPeekOpen(true)
  }

  return (
    <SidebarProvider
      className={cn('desktop-frame', !sidebarOpen && 'is-sidebar-collapsed')}
      style={sidebarLayoutStyle}
      open={sidebarOpen}
      onOpenChange={handleSidebarOpenChange}
    >
      <AppSidebar
        selectedSessionId={selectedSessionId}
        onSelectSession={setSelectedSessionId}
      />
      <WorkspaceContent
        sidebarOpen={sidebarOpen}
        onPeekSidebar={handlePeekSidebar}
        peekOpen={peekOpen}
        onClosePeek={() => setPeekOpen(false)}
        selectedSessionId={selectedSessionId}
        onSelectSession={setSelectedSessionId}
      />
    </SidebarProvider>
  )
}

export default App
