import type * as React from 'react';

export type Tone = 'neutral'|'brand'|'success'|'warning'|'error'|'info'|'record'
export type Status = 'completed'|'partial'|'missed'|'planned'|'not-started'|'in-progress'|'rest'|'active'|'inactive'|'paused'|'invited'|'draft'|'pr'
export interface BadgeProps { tone?: Tone; status?: Status; icon?: IconName; size?: 'sm'|'md'; dot?: boolean; label?: string; children?: React.ReactNode }
export interface IconProps { name: IconName; size?: 12|14|16|18|20|22|24|number; stroke?: number; label?: string; color?: string; className?: string }
export type IconName = string
export interface BrandMarkProps { name?: string; initials?: string; sub?: string; size?: 'sm'|'md'|'lg'; variant?: 'full'|'mark' }
export interface ButtonProps { variant?: 'primary'|'secondary'|'ghost'|'destructive'; size?: 'sm'|'md'|'lg'; icon?: IconName; iconRight?: IconName; loading?: boolean; disabled?: boolean; fullWidth?: boolean; type?: 'button'|'submit'; demoState?: 'hover'|'focus'|'active'; onClick?: () => void; children?: React.ReactNode }
export interface IconButtonProps { icon: IconName; label: string; variant?: 'ghost'|'secondary'; size?: 'sm'|'md'|'lg'; badge?: boolean; disabled?: boolean; demoState?: 'hover'|'focus'|'active' }
export interface MenuItem { label?: string; icon?: IconName; shortcut?: string; description?: string; checked?: boolean; destructive?: boolean; disabled?: boolean; active?: boolean; divider?: boolean; section?: string; badge?: string }
export interface MenuProps { items: MenuItem[]; label?: string; style?: React.CSSProperties }
export interface DropdownProps { label: string; icon?: IconName; items: MenuItem[]; open?: boolean; align?: 'start'|'end'; variant?: 'secondary'|'ghost'|'primary'; size?: 'sm'|'md' }
export interface TextFieldProps { label?: string; value?: string; placeholder?: string; hint?: string; error?: string; required?: boolean; optional?: boolean; disabled?: boolean; readOnly?: boolean; multiline?: boolean; rows?: number; prefix?: string; suffix?: string; icon?: IconName; type?: string; inputMode?: string; size?: 'md'|'lg'; demoState?: 'hover'|'focus' }
export interface SelectOption { value: string; label: string; description?: string; disabled?: boolean }
export interface SelectProps { label?: string; optional?: boolean; value?: string; options: (SelectOption|string)[]; placeholder?: string; hint?: string; error?: string; disabled?: boolean; open?: boolean; icon?: IconName; size?: 'md'|'lg'; demoState?: 'hover'|'focus' }
export interface SearchFieldProps { placeholder?: string; value?: string; shortcut?: string; size?: 'sm'|'md'; label?: string; demoState?: 'focus' }
export interface CheckboxProps { label?: string; description?: string; checked?: boolean; indeterminate?: boolean; disabled?: boolean; error?: string; ariaLabel?: string; demoState?: 'hover'|'focus' }
export interface RadioProps { label: string; description?: string; name?: string; value?: string; checked?: boolean; disabled?: boolean; demoState?: 'focus' }
export interface RadioGroupProps { label?: string; value?: string; options: { value: string; label: string; description?: string; disabled?: boolean }[]; direction?: 'column'|'row' }
export interface SwitchProps { label?: string; description?: string; checked?: boolean; disabled?: boolean; ariaLabel?: string; demoState?: 'focus' }
export interface SliderProps { label: string; value?: number; min?: number; max?: number; step?: number; unit?: string; lowLabel?: string; highLabel?: string; disabled?: boolean; demoState?: 'focus' }
export interface SegmentedControlProps { options: (string|{ value: string; label: string; icon?: IconName; disabled?: boolean })[]; value?: string|null; size?: 'sm'|'md'|'lg'; fullWidth?: boolean; disabled?: boolean; label?: string; onChange?: (v: string) => void }
export interface DatePickerProps { label?: string; optional?: boolean; value?: string; placeholder?: string; hint?: string; error?: string; disabled?: boolean; open?: boolean; month?: string; startOffset?: number; daysInMonth?: number; today?: number; selected?: number }
export interface NumberStepperProps { label?: string; value?: number; step?: number; min?: number; unit?: string; hint?: string; size?: 'md'|'lg' }
export interface ScaleInputProps { label: string; value?: number|null; min?: number; max?: number; lowLabel?: string; highLabel?: string; icon?: IconName; size?: 'sm'|'md' }
export interface FileUploadProps { label?: string; optional?: boolean; hint?: string; title?: string; state?: 'idle'|'drag'|'uploading'|'done'|'error'; progress?: number; fileName?: string; fileMeta?: string; previewInitials?: string; error?: string }
export interface BrandColorFieldProps { label: string; value: string; checks?: { label: string; ratio?: string; status?: 'pass'|'fail'|'fixed' }[]; hint?: string }
export interface SidebarProps { app?: 'coach'|'admin'; active?: string; collapsed?: boolean; brandName?: string; brandInitials?: string; brandSub?: string; user?: { name: string; role: string }; counts?: Record<string, number> }
export interface TopBarProps { breadcrumbs?: string[]; search?: boolean; searchPlaceholder?: string; unread?: boolean; children?: React.ReactNode }
export interface BreadcrumbsProps { items: string[] }
export interface PageHeaderProps { title: string; subtitle?: string; back?: string; avatar?: string; badges?: { label?: string; tone?: Tone; icon?: IconName; status?: Status }[]; children?: React.ReactNode }
export interface TabsProps { tabs: (string|{ id: string; label: string; count?: number; icon?: IconName; locked?: boolean; disabled?: boolean })[]; value?: string; variant?: 'line'|'pill'; label?: string }
export interface BottomNavProps { active?: 'home'|'workout'|'nutrition'|'recovery'|'progress'|'profile' }
export interface MobileHeaderProps { title?: string; eyebrow?: string; subtitle?: string; large?: boolean; back?: string; backIcon?: IconName; brand?: string; brandInitials?: string; actions?: { icon: IconName; label: string; locked?: boolean; dot?: boolean }[] }
export interface StepIndicatorProps { steps: string[]; current?: number }
export interface CardProps { title?: string; subtitle?: string; eyebrow?: string; icon?: IconName; badge?: string; badgeTone?: Tone; badgeIcon?: IconName; action?: { label: string; icon?: IconName; iconRight?: IconName }; actionLabel?: string; interactive?: boolean; selected?: boolean; padding?: 'md'|'sm'|'none'; footer?: React.ReactNode; children?: React.ReactNode }
export interface AccordionProps { items: { title: string; meta?: string; icon?: IconName; open?: boolean; content?: React.ReactNode }[] }
export interface TooltipProps { label: string; open?: boolean; placement?: 'top'|'bottom'|'right'; children: React.ReactNode }
export interface ModalProps { title: string; description?: string; tone?: 'default'|'destructive'; size?: 'sm'|'md'|'lg'|'xl'; open?: boolean; primaryLabel?: string; secondaryLabel?: string; primaryDisabled?: boolean; loading?: boolean; footNote?: string; children?: React.ReactNode }
export interface DrawerProps { title: string; subtitle?: string; open?: boolean; width?: number; scrim?: boolean; primaryLabel?: string; secondaryLabel?: string; loading?: boolean; footNote?: string; children?: React.ReactNode }
export interface TagProps { label?: string; variant?: 'static'|'filter'; selected?: boolean; removable?: boolean; icon?: IconName; count?: number; children?: React.ReactNode }
export interface AvatarProps { name: string; src?: string; size?: 'xs'|'sm'|'md'|'lg'|'xl'; current?: boolean }
export interface DescriptionListProps { items: { label: string; value?: React.ReactNode; empty?: string }[]; columns?: 1|2|3|4 }
export interface ValueDisplayProps { label: string; value?: string|number; unit?: string; icon?: IconName; notRecorded?: boolean; notRecordedLabel?: string; addLabel?: string; estimated?: boolean; size?: 'md'|'lg'; layout?: 'stack'|'row' }
export interface ListRowProps { title: string; subtitle?: string; icon?: IconName; value?: string; badge?: string; badgeTone?: Tone; badgeIcon?: IconName; locked?: boolean; danger?: boolean; chevron?: boolean }
export interface TableColumn { key: string; label: string; type?: 'text'|'person'|'status'|'badge'|'progress'|'delta'|'number'|'tags'|'actions'|'link'|'mono'; align?: 'left'|'right'; width?: number|string; sortable?: boolean; unit?: string; goodDirection?: 'up'|'down'|'none'; empty?: string }
export interface TableProps { columns: TableColumn[]; rows: Record<string, any>[]; caption?: string; dense?: boolean; bare?: boolean }
export interface DataTableProps extends TableProps { selectable?: boolean; selected?: string[]; sort?: { key: string; dir: 'asc'|'desc' }; bulkActions?: { label: string; icon?: IconName; destructive?: boolean }[]; pagination?: { label: string; prevDisabled?: boolean; nextDisabled?: boolean }; loading?: boolean; error?: boolean; errorTitle?: string; errorDescription?: string; emptyTitle?: string; emptyDescription?: string; emptyAction?: string; emptyIcon?: IconName }
export interface CalendarProps { month?: string; startOffset?: number; daysInMonth?: number; statuses?: Record<number, Status>; today?: number; selected?: number; legend?: boolean; size?: 'sm'|'md' }
export interface MetricCardProps { label: string; value?: string|number; unit?: string; icon?: IconName; delta?: number; deltaUnit?: string; goodDirection?: 'up'|'down'|'none'; caption?: string; spark?: (number|null)[]; sparkColor?: string; notRecorded?: boolean; emptyLabel?: string; emptyHint?: string; size?: 'sm'|'md'; flat?: boolean }
export interface StatCardProps { label: string; current?: string|number; unit?: string; date?: string; previous?: string|number; previousDate?: string; change?: number; changeUnit?: string; goodDirection?: 'up'|'down'|'none'; notRecorded?: boolean; spark?: (number|null)[]; sparkWidth?: number; selected?: boolean }
export interface TrendIndicatorProps { value: number; unit?: string; decimals?: number; goodDirection?: 'up'|'down'|'none'; label?: string; size?: 'sm'|'md' }
export interface ProgressBarProps { value: number; max?: number; label?: string; valueLabel?: string; target?: number; hint?: string; tone?: Tone; size?: 'sm'|'md'|'lg'; ariaLabel?: string }
export interface ProgressRingProps { value: number; size?: number; stroke?: number; label?: string; valueLabel?: string; tone?: 'success'|'warning'|'error'|'record'; ariaLabel?: string }
export interface StatusBreakdownProps { items: { status: Status; value: number; label?: string }[] }
export interface ChartContainerProps { title: string; subtitle?: string; ranges?: string[]; range?: string; summary?: React.ReactNode; legend?: LegendItem[]; loading?: boolean; empty?: boolean; error?: boolean; emptyTitle?: string; emptyDescription?: string; height?: number; footnote?: string; tableToggle?: boolean; flat?: boolean; children?: React.ReactNode }
export interface LegendItem { label: string; color?: string; dashed?: boolean; shape?: 'line'|'bar'|'diamond' }
export interface ChartLegendProps { items: LegendItem[] }
export interface LineChartProps { labels: string[]; series: { name?: string; values: (number|null)[]; color?: string; dashed?: boolean; width?: number; points?: boolean }[]; unit?: string; width?: number; height?: number; yMin?: number; yMax?: number; ticks?: number; target?: { value: number; label?: string }; annotations?: { index: number; label?: string }[]; area?: boolean; points?: boolean; hideLast?: boolean; summary?: string }
export interface BarChartProps { labels: string[]; series: { name?: string; values: (number|null)[]; color?: string }[]; unit?: string; stacked?: boolean; valueLabels?: boolean; target?: { value: number; label?: string }; width?: number; height?: number; yMax?: number; ticks?: number; tickSuffix?: string; maxBar?: number; summary?: string }
export interface SparklineProps { values: (number|null)[]; width?: number; height?: number; color?: string }
export interface ComparisonBarProps { label: string; first: number; current: number; unit?: string; firstDate?: string; currentDate?: string; lowerIsBetter?: boolean }
export interface ToastProps { tone?: 'success'|'error'|'warning'|'info'|'record'; title: string; description?: string; icon?: IconName; actionLabel?: string }
export interface BannerProps { tone?: 'info'|'success'|'warning'|'error'|'record'; title?: string; description?: string; icon?: IconName; actionLabel?: string; dismissible?: boolean; children?: React.ReactNode }
export interface EmptyStateProps { icon?: IconName; title: string; description?: string; actionLabel?: string; actionIcon?: IconName; secondaryLabel?: string; compact?: boolean }
export interface LoadingStateProps { label?: string; description?: string; compact?: boolean }
export interface SpinnerProps { size?: 'sm'|'md'|'lg'; label?: string }
export interface ErrorStateProps { title?: string; description?: string; actionLabel?: string; icon?: IconName; code?: string; compact?: boolean }
export interface SkeletonProps { variant?: 'text'|'rect'|'circle'|'card'|'list'|'chart'; lines?: number; width?: string|number; height?: number; size?: number }
export interface LockedFeatureProps { title?: string; description?: string; points?: string[]; note?: string; icon?: IconName; badge?: string; variant?: 'default'|'compact' }
export interface SensitiveSectionProps { title?: string; accessNote?: string; badge?: string; hidden?: boolean; hiddenTitle?: string; hiddenNote?: string; footer?: string; children?: React.ReactNode }
export interface VideoPlayerProps { title?: string; state?: 'idle'|'playing'|'loading'|'error'|'empty'; duration?: string; position?: string; progress?: number; captions?: boolean; emptyTitle?: string; emptyAction?: string }
export interface ExerciseCardProps { name: string; category?: string; equipment?: string; sport?: string; difficulty?: 'Beginner'|'Intermediate'|'Advanced'; hasVideo?: boolean; duration?: string; metrics?: string[]; usage?: string; variant?: 'grid'|'row'; selected?: boolean; draggable?: boolean; dragging?: boolean; actionIcon?: IconName|'none'; demoState?: 'hover' }
export interface WorkoutCardProps { title?: string; eyebrow?: string; subtitle?: string; exercises?: number; duration?: string; status?: Status; setsDone?: number; setsTotal?: number; ctaLabel?: string; variant?: 'default'|'hero'|'compact' }
export interface ProgramCardProps { name: string; goal?: string; kind?: 'template'|'copy'|'customized'; version?: string; weeks?: string; frequency?: string; sport?: string; assigned?: string; updated?: string; selected?: boolean }
export interface AthleteCardProps { name: string; goal?: string; sport?: string; status?: Status; program?: string; week?: string; workouts?: string; nutrition?: string; recovery?: string; flags?: { label: string; tone?: Tone; icon?: IconName }[]; lastActive?: string }
export interface PRCardProps { exercise: string; type?: string; date?: string; value: string; unit?: string; previous?: string; delta?: number; deltaUnit?: string; isNew?: boolean; lowerIsBetter?: boolean; icon?: IconName; size?: 'sm'|'md' }
export interface ProgramExercise { name: string; code?: string; sets?: string; setsFrom?: string; load?: string; loadFrom?: string; rest?: string; restFrom?: string; rpe?: string; rpeFrom?: string; note?: string; changed?: boolean; selected?: boolean; dragging?: boolean; ghost?: boolean; dropBefore?: boolean }
export interface ProgramDayProps { day: string; focus?: string; exercises?: ProgramExercise[]; rest?: boolean; selected?: boolean; dropTarget?: boolean; readOnly?: boolean; compact?: boolean; summary?: string }
export interface SetRowProps { index?: number; previous?: string; weight?: string; reps?: string; weightPlaceholder?: string; repsPlaceholder?: string; unit?: string; state?: 'pending'|'active'|'done'|'skipped'; isPR?: boolean; header?: boolean }
export interface AttentionItemProps { name: string; kind?: 'missed'|'down'|'pr'|'soreness'|'nutrition'|'info'; reason: string; detail?: string; time?: string; actionLabel?: string }
export interface MealCardProps { meal: string; time?: string; items: string; macros?: string; status?: 'followed'|'partial'|'skipped'|'unlogged'; editable?: boolean }
export interface MacroSummaryProps { items: { label: string; value: number|null; target: number; unit?: string }[]; layout?: 'stack'|'grid' }

export declare function Icon(props: IconProps): React.ReactElement | null;
export declare function BrandMark(props: BrandMarkProps): React.ReactElement | null;
export declare function Button(props: ButtonProps): React.ReactElement | null;
export declare function IconButton(props: IconButtonProps): React.ReactElement | null;
export declare function Menu(props: MenuProps): React.ReactElement | null;
export declare function Dropdown(props: DropdownProps): React.ReactElement | null;
export declare function TextField(props: TextFieldProps): React.ReactElement | null;
export declare function Select(props: SelectProps): React.ReactElement | null;
export declare function SearchField(props: SearchFieldProps): React.ReactElement | null;
export declare function Checkbox(props: CheckboxProps): React.ReactElement | null;
export declare function Radio(props: RadioProps): React.ReactElement | null;
export declare function RadioGroup(props: RadioGroupProps): React.ReactElement | null;
export declare function Switch(props: SwitchProps): React.ReactElement | null;
export declare function Slider(props: SliderProps): React.ReactElement | null;
export declare function SegmentedControl(props: SegmentedControlProps): React.ReactElement | null;
export declare function DatePicker(props: DatePickerProps): React.ReactElement | null;
export declare function NumberStepper(props: NumberStepperProps): React.ReactElement | null;
export declare function ScaleInput(props: ScaleInputProps): React.ReactElement | null;
export declare function FileUpload(props: FileUploadProps): React.ReactElement | null;
export declare function BrandColorField(props: BrandColorFieldProps): React.ReactElement | null;
export declare function Sidebar(props: SidebarProps): React.ReactElement | null;
export declare function TopBar(props: TopBarProps): React.ReactElement | null;
export declare function Breadcrumbs(props: BreadcrumbsProps): React.ReactElement | null;
export declare function PageHeader(props: PageHeaderProps): React.ReactElement | null;
export declare function Tabs(props: TabsProps): React.ReactElement | null;
export declare function BottomNav(props: BottomNavProps): React.ReactElement | null;
export declare function MobileHeader(props: MobileHeaderProps): React.ReactElement | null;
export declare function StepIndicator(props: StepIndicatorProps): React.ReactElement | null;
export declare function Card(props: CardProps): React.ReactElement | null;
export declare function Accordion(props: AccordionProps): React.ReactElement | null;
export declare function Tooltip(props: TooltipProps): React.ReactElement | null;
export declare function Modal(props: ModalProps): React.ReactElement | null;
export declare function Drawer(props: DrawerProps): React.ReactElement | null;
export declare function Badge(props: BadgeProps): React.ReactElement | null;
export declare function Tag(props: TagProps): React.ReactElement | null;
export declare function Avatar(props: AvatarProps): React.ReactElement | null;
export declare function DescriptionList(props: DescriptionListProps): React.ReactElement | null;
export declare function ValueDisplay(props: ValueDisplayProps): React.ReactElement | null;
export declare function ListRow(props: ListRowProps): React.ReactElement | null;
export declare function Table(props: TableProps): React.ReactElement | null;
export declare function DataTable(props: DataTableProps): React.ReactElement | null;
export declare function Calendar(props: CalendarProps): React.ReactElement | null;
export declare function MetricCard(props: MetricCardProps): React.ReactElement | null;
export declare function StatCard(props: StatCardProps): React.ReactElement | null;
export declare function TrendIndicator(props: TrendIndicatorProps): React.ReactElement | null;
export declare function ProgressBar(props: ProgressBarProps): React.ReactElement | null;
export declare function ProgressRing(props: ProgressRingProps): React.ReactElement | null;
export declare function StatusBreakdown(props: StatusBreakdownProps): React.ReactElement | null;
export declare function ChartContainer(props: ChartContainerProps): React.ReactElement | null;
export declare function ChartLegend(props: ChartLegendProps): React.ReactElement | null;
export declare function LineChart(props: LineChartProps): React.ReactElement | null;
export declare function BarChart(props: BarChartProps): React.ReactElement | null;
export declare function Sparkline(props: SparklineProps): React.ReactElement | null;
export declare function ComparisonBar(props: ComparisonBarProps): React.ReactElement | null;
export declare function Toast(props: ToastProps): React.ReactElement | null;
export declare function Banner(props: BannerProps): React.ReactElement | null;
export declare function EmptyState(props: EmptyStateProps): React.ReactElement | null;
export declare function LoadingState(props: LoadingStateProps): React.ReactElement | null;
export declare function Spinner(props: SpinnerProps): React.ReactElement | null;
export declare function ErrorState(props: ErrorStateProps): React.ReactElement | null;
export declare function Skeleton(props: SkeletonProps): React.ReactElement | null;
export declare function LockedFeature(props: LockedFeatureProps): React.ReactElement | null;
export declare function SensitiveSection(props: SensitiveSectionProps): React.ReactElement | null;
export declare function VideoPlayer(props: VideoPlayerProps): React.ReactElement | null;
export declare function ExerciseCard(props: ExerciseCardProps): React.ReactElement | null;
export declare function WorkoutCard(props: WorkoutCardProps): React.ReactElement | null;
export declare function ProgramCard(props: ProgramCardProps): React.ReactElement | null;
export declare function AthleteCard(props: AthleteCardProps): React.ReactElement | null;
export declare function PRCard(props: PRCardProps): React.ReactElement | null;
export declare function ProgramDay(props: ProgramDayProps): React.ReactElement | null;
export declare function SetRow(props: SetRowProps): React.ReactElement | null;
export declare function AttentionItem(props: AttentionItemProps): React.ReactElement | null;
export declare function MealCard(props: MealCardProps): React.ReactElement | null;
export declare function MacroSummary(props: MacroSummaryProps): React.ReactElement | null;
export declare const ICON_NAMES: IconName[];

declare global { interface Window { Baseline: { Icon: typeof Icon; BrandMark: typeof BrandMark; Button: typeof Button; IconButton: typeof IconButton; Menu: typeof Menu; Dropdown: typeof Dropdown; TextField: typeof TextField; Select: typeof Select; SearchField: typeof SearchField; Checkbox: typeof Checkbox; Radio: typeof Radio; RadioGroup: typeof RadioGroup; Switch: typeof Switch; Slider: typeof Slider; SegmentedControl: typeof SegmentedControl; DatePicker: typeof DatePicker; NumberStepper: typeof NumberStepper; ScaleInput: typeof ScaleInput; FileUpload: typeof FileUpload; BrandColorField: typeof BrandColorField; Sidebar: typeof Sidebar; TopBar: typeof TopBar; Breadcrumbs: typeof Breadcrumbs; PageHeader: typeof PageHeader; Tabs: typeof Tabs; BottomNav: typeof BottomNav; MobileHeader: typeof MobileHeader; StepIndicator: typeof StepIndicator; Card: typeof Card; Accordion: typeof Accordion; Tooltip: typeof Tooltip; Modal: typeof Modal; Drawer: typeof Drawer; Badge: typeof Badge; Tag: typeof Tag; Avatar: typeof Avatar; DescriptionList: typeof DescriptionList; ValueDisplay: typeof ValueDisplay; ListRow: typeof ListRow; Table: typeof Table; DataTable: typeof DataTable; Calendar: typeof Calendar; MetricCard: typeof MetricCard; StatCard: typeof StatCard; TrendIndicator: typeof TrendIndicator; ProgressBar: typeof ProgressBar; ProgressRing: typeof ProgressRing; StatusBreakdown: typeof StatusBreakdown; ChartContainer: typeof ChartContainer; ChartLegend: typeof ChartLegend; LineChart: typeof LineChart; BarChart: typeof BarChart; Sparkline: typeof Sparkline; ComparisonBar: typeof ComparisonBar; Toast: typeof Toast; Banner: typeof Banner; EmptyState: typeof EmptyState; LoadingState: typeof LoadingState; Spinner: typeof Spinner; ErrorState: typeof ErrorState; Skeleton: typeof Skeleton; LockedFeature: typeof LockedFeature; SensitiveSection: typeof SensitiveSection; VideoPlayer: typeof VideoPlayer; ExerciseCard: typeof ExerciseCard; WorkoutCard: typeof WorkoutCard; ProgramCard: typeof ProgramCard; AthleteCard: typeof AthleteCard; PRCard: typeof PRCard; ProgramDay: typeof ProgramDay; SetRow: typeof SetRow; AttentionItem: typeof AttentionItem; MealCard: typeof MealCard; MacroSummary: typeof MacroSummary; ICON_NAMES: IconName[] } } }
