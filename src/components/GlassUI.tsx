import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@ui-sdk/react/accordion';
import { Button } from '@ui-sdk/react/button';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from '@ui-sdk/react/menu';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/react/popover';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { Tabs, TabsList, TabsTab } from '@ui-sdk/react/tabs';
import { Toolbar, ToolbarButton, ToolbarSeparator } from '@ui-sdk/react/toolbar';
import {
  Children,
  cloneElement,
  createContext,
  useContext,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { useLiquidGlassKit } from '../lib/liquid-glass-theme';
import type {
  GlassAccordionContentProps,
  GlassAccordionItemProps,
  GlassAccordionProps,
  GlassAccordionTriggerProps,
} from './liquid-glass/glass-accordion';
import type { GlassButtonProps } from './liquid-glass/glass-button';
import type {
  GlassButtonGroupItemProps,
  GlassButtonGroupProps,
  GlassButtonGroupSize,
} from './liquid-glass/glass-button-group';
import type { GlassCardProps } from './liquid-glass/glass-card';
import type {
  GlassDialogCloseProps,
  GlassDialogContentProps,
  GlassDialogProps,
  GlassDialogTriggerProps,
} from './liquid-glass/glass-dialog';
import type {
  GlassMenuContentProps,
  GlassMenuProps,
  GlassMenuRadioItemProps,
  GlassMenuTriggerProps,
} from './liquid-glass/glass-menu';
import type {
  GlassPopoverCloseProps,
  GlassPopoverContentProps,
  GlassPopoverProps,
  GlassPopoverTriggerProps,
} from './liquid-glass/glass-popover';
import type { GlassSurface } from './liquid-glass/glass-surface';
import type { GlassTabBarProps } from './liquid-glass/glass-tab-bar';
import type { GlassTabsProps } from './liquid-glass/glass-tabs';

export type { GlassSurface };

const BTN_SIZES = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
};

const GROUP_BODIES: Record<GlassButtonGroupSize, { pad: string; stacked: string }> = {
  sm: { pad: 'p-0.5', stacked: 'rounded-[16px]' },
  md: { pad: 'p-1', stacked: 'rounded-[20px]' },
  lg: { pad: 'p-1', stacked: 'rounded-[24px]' },
};

const GROUP_ITEMS: Record<GlassButtonGroupSize, string> = {
  sm: 'h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5',
  md: 'h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4',
  lg: 'h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]',
};

const GROUP_RULES: Record<GlassButtonGroupSize, string> = {
  sm: 'h-3.5',
  md: 'h-4',
  lg: 'h-5',
};

const TAB_SIZES = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
};

const PlainGroupContext = createContext<{ size: GlassButtonGroupSize; vertical: boolean }>({
  size: 'md',
  vertical: false,
});

export function GlassSurfaceProvider({
  surface,
  children,
}: {
  surface: GlassSurface;
  children?: ReactNode;
}) {
  const kit = useLiquidGlassKit();
  if (kit) {
    return <kit.GlassSurfaceProvider surface={surface}>{children}</kit.GlassSurfaceProvider>;
  }
  return <>{children}</>;
}

export function GlassCard(props: GlassCardProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassCard {...props} />;
  const {
    children,
    material = 'clear',
    surface: _s,
    tintAmount: _ta,
    tintColor: _tc,
    adaptive: _ad,
    tint: _ti,
    blur: _bl,
    live: _lv,
    optics: _op,
    className = '',
    ...rest
  } = props;
  const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[28px]';
  const base = material === 'clear' ? 'plain-glass-card' : '';
  return (
    <div className={`${corners} ${base} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function GlassButton(props: GlassButtonProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassButton {...props} />;
  const {
    children,
    material = 'clear',
    surface: _s,
    size = 'md',
    icon,
    iconPosition = 'end',
    tint: _t,
    pull: _p,
    asChild = false,
    tempo: _tm,
    className = '',
    type = 'button',
    ...rest
  } = props;
  const own = asChild
    ? `${(Children.only(children) as ReactElement<{ className?: string }>).props.className ?? ''} ${className}`
    : className;
  const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-full';
  const look = material === 'clear' ? 'plain-glass-control' : '';
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none transition hover:brightness-95 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:shrink-0 ${BTN_SIZES[size]} ${look}`;
  const content = (label: ReactNode) => (
    <>
      {icon && iconPosition === 'start' && icon}
      {label}
      {icon && iconPosition === 'end' && icon}
    </>
  );
  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      className?: string;
      children?: ReactNode;
    }>;
    return cloneElement(
      child,
      { ...rest, className: `${classes} ${child.props.className ?? ''} ${className}` } as Record<
        string,
        unknown
      >,
      content(child.props.children),
    );
  }
  return (
    <Button type={type} className={`${classes} ${className}`} {...rest}>
      {content(children)}
    </Button>
  );
}

export function GlassButtonGroup(props: GlassButtonGroupProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassButtonGroup {...props} />;
  const {
    children,
    orientation = 'horizontal',
    size = 'md',
    material: ownMaterial,
    surface: _s,
    tint: _t,
    disabled,
    loop,
    tempo: _tm,
    className = '',
    ...rest
  } = props;
  const vertical = orientation === 'vertical';
  const coloured = /(^|\s)!?bg-/.test(className);
  const material = ownMaterial ?? (coloured ? 'tinted' : 'clear');
  const corners = /(^|\s)!?rounded-/.test(className)
    ? ''
    : vertical
      ? GROUP_BODIES[size].stacked
      : 'rounded-full';
  const look = material === 'clear' ? 'plain-glass-control' : '';
  return (
    <Toolbar
      orientation={orientation}
      disabled={disabled}
      loop={loop}
      className={`inline-flex shrink-0 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${corners} ${GROUP_BODIES[size].pad} font-semibold whitespace-nowrap select-none ${look} ${className}`}
      {...rest}
    >
      <PlainGroupContext.Provider value={{ size, vertical }}>
        {children}
      </PlainGroupContext.Provider>
    </Toolbar>
  );
}

export function GlassButtonGroupItem(props: GlassButtonGroupItemProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassButtonGroupItem {...props} />;
  const { children, asChild = false, reveal, className = '', type = 'button', ...rest } = props;
  const { size } = useContext(PlainGroupContext);
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${GROUP_ITEMS[size]} outline-none transition hover:bg-current/8 focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0 ${className}`;
  return (
    <ToolbarButton
      render={asChild ? (Children.only(children) as ReactElement) : undefined}
      type={type}
      aria-label={rest['aria-label'] ?? reveal}
      title={rest.title ?? reveal}
      className={classes}
      {...rest}
    >
      {asChild ? undefined : children}
    </ToolbarButton>
  );
}

export function GlassButtonGroupSeparator({ className = '' }: { className?: string }) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassButtonGroupSeparator className={className} />;
  const { size, vertical } = useContext(PlainGroupContext);
  return (
    <ToolbarSeparator
      render={
        <span
          role="separator"
          aria-orientation={vertical ? 'horizontal' : 'vertical'}
          className={`shrink-0 bg-current opacity-20 ${vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${GROUP_RULES[size]} w-px`} ${className}`}
        />
      }
    />
  );
}

export function GlassTabs<T extends string>(props: GlassTabsProps<T>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassTabs {...props} />;
  const {
    options,
    value,
    onValueChange,
    orientation = 'horizontal',
    name,
    size = 'md',
    surface: _s,
    highlightClassName: _h,
    className = '',
    ...aria
  } = props;
  const vertical = orientation === 'vertical';
  return (
    <SegmentedControl<T>
      aria-label={aria['aria-label']}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next);
      }}
      orientation={orientation}
      name={name}
      className={`plain-glass-tabs inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 rounded-full p-1 ${className}`}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <SegmentedControlItem
            key={o.value}
            value={o.value}
            aria-label={o['aria-label']}
            className={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${TAB_SIZES[size]} ${
              selected ? 'plain-glass-tab-active' : 'opacity-75 hover:opacity-100'
            }`}
          >
            {o.icon && <span className="flex">{o.icon}</span>}
            {o.label !== undefined && o.label !== null && o.label !== '' && <span>{o.label}</span>}
          </SegmentedControlItem>
        );
      })}
    </SegmentedControl>
  );
}

export function GlassTabBar<T extends string>(props: GlassTabBarProps<T>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassTabBar {...props} />;
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    'aria-label': ariaLabel,
    className = '',
    style,
    children,
  } = props;
  return (
    <Tabs<T>
      value={value}
      defaultValue={defaultValue ?? items[0]?.value}
      onValueChange={(next) => {
        if (next !== null) onValueChange?.(next);
      }}
      className="contents"
    >
      {({ value: chosen }) => (
        <>
          {children}
          <div
            className={`max-w-full ${className}`}
            style={{ width: items.length * 86 + 16, ...style }}
          >
            <TabsList
              aria-label={ariaLabel}
              className="plain-glass-control relative flex h-[62px] w-full items-center rounded-full px-2 py-1 select-none"
            >
              {items.map((item) => {
                const selected = item.value === chosen;
                return (
                  <TabsTab
                    key={item.value}
                    value={item.value}
                    disabled={item.disabled}
                    className={`relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-px rounded-full px-0.5 text-[10px] leading-3 font-semibold tracking-[.01em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] data-disabled:opacity-40 ${
                      selected
                        ? 'bg-current/10 text-[color:var(--tab-bar-accent,#0055b3)] dark:text-[color:var(--tab-bar-accent-dark,#7ac0ff)]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span
                      aria-hidden
                      className="grid size-7 shrink-0 place-items-center [&>*]:size-full"
                    >
                      {item.icon}
                    </span>
                    <span className="max-w-full truncate">{item.label}</span>
                  </TabsTab>
                );
              })}
            </TabsList>
          </div>
        </>
      )}
    </Tabs>
  );
}

export function GlassMenu(props: GlassMenuProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenu {...props} />;
  const { tempo: _t, surface: _s, ...rest } = props;
  return <Menu {...rest} />;
}

export function GlassMenuTrigger(props: GlassMenuTriggerProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuTrigger {...props} />;
  const { children, asChild = false, className = '', ...rest } = props;
  if (asChild) {
    return <MenuTrigger render={Children.only(children) as ReactElement} {...rest} />;
  }
  return (
    <MenuTrigger
      className={`plain-glass-control inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold ${className}`}
      {...rest}
    >
      {children}
    </MenuTrigger>
  );
}

export function GlassMenuContent(props: GlassMenuContentProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuContent {...props} />;
  const { children, className = '', side = 'bottom', align = 'start', sideOffset = 8, ...rest } = props;
  return (
    <MenuContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={`plain-glass-popup z-50 min-w-44 rounded-3xl p-1.5 text-[15px] shadow-xl outline-none ${className}`}
      {...rest}
    >
      {children}
    </MenuContent>
  );
}

export function GlassMenuGroup(
  props: { className?: string } & Omit<ComponentProps<typeof MenuGroup>, 'className' | 'render'>,
) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuGroup {...props} />;
  return <MenuGroup {...props} />;
}

export function GlassMenuLabel({
  className = '',
  ...rest
}: { className?: string } & Omit<ComponentProps<typeof MenuGroupLabel>, 'className' | 'render'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuLabel className={className} {...rest} />;
  return (
    <MenuGroupLabel
      className={`px-3.5 pt-2 pb-1 text-xs font-medium opacity-65 select-none ${className}`}
      {...rest}
    />
  );
}

export function GlassMenuRadioGroup(
  props: { className?: string } & Omit<ComponentProps<typeof MenuRadioGroup>, 'className' | 'render'>,
) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuRadioGroup {...props} />;
  return <MenuRadioGroup {...props} />;
}

export function GlassMenuRadioItem(props: GlassMenuRadioItemProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuRadioItem {...props} />;
  const { children, className = '', ...rest } = props;
  return (
    <MenuRadioItem
      className={`flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[checked]:bg-current/8 data-[highlighted]:bg-current/12 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`}
      {...rest}
    >
      {children}
      <MenuItemIndicator className="ml-auto pl-4">
        <span aria-hidden className="block size-2 rounded-full bg-current" />
      </MenuItemIndicator>
    </MenuRadioItem>
  );
}

export function GlassPopover(props: GlassPopoverProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopover {...props} />;
  const { from: _f, tempo: _t, surface: _s, ...rest } = props;
  return <Popover {...rest} />;
}

export function GlassPopoverTrigger(props: GlassPopoverTriggerProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopoverTrigger {...props} />;
  const { children, className = '', ...rest } = props;
  return (
    <PopoverTrigger
      className={`plain-glass-control inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-5 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:size-[18px] ${className}`}
      {...rest}
    >
      {children}
    </PopoverTrigger>
  );
}

export function GlassPopoverContent(props: GlassPopoverContentProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopoverContent {...props} />;
  const { children, className = '', over: _o, side = 'top', align = 'center', sideOffset = 10, ...rest } = props;
  return (
    <PopoverContent
      side={side}
      align={align}
      sideOffset={sideOffset}
      className={`plain-glass-popup z-50 w-72 max-w-[calc(100vw-1rem)] rounded-[26px] p-4 text-[15px] shadow-xl outline-none ${className}`}
      {...rest}
    >
      {children}
    </PopoverContent>
  );
}

export function GlassPopoverTitle({
  className = '',
  ...rest
}: { className?: string } & Omit<ComponentProps<typeof PopoverTitle>, 'className' | 'render'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopoverTitle className={className} {...rest} />;
  return <PopoverTitle className={`text-[15px] font-semibold ${className}`} {...rest} />;
}

export function GlassPopoverDescription({
  className = '',
  ...rest
}: { className?: string } & Omit<ComponentProps<typeof PopoverDescription>, 'className' | 'render'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopoverDescription className={className} {...rest} />;
  return (
    <PopoverDescription
      className={`mt-1 text-[13px] leading-snug opacity-70 ${className}`}
      {...rest}
    />
  );
}

export function GlassPopoverClose(props: GlassPopoverCloseProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopoverClose {...props} />;
  const { variant = 'quiet', className = '', ...rest } = props;
  const look =
    variant === 'solid'
      ? 'bg-accent text-white dark:text-bg hover:opacity-90'
      : 'bg-current/10 hover:bg-current/15';
  return (
    <PopoverClose
      className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold transition ${look} ${className}`}
      {...rest}
    />
  );
}

export function GlassDialog(props: GlassDialogProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassDialog {...props} />;
  const { alert: _a, ...rest } = props as ComponentProps<typeof Dialog> & { alert?: boolean };
  return <Dialog {...rest} />;
}

export function GlassDialogTrigger(props: GlassDialogTriggerProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassDialogTrigger {...props} />;
  const {
    children,
    asChild = false,
    material = 'clear',
    size = 'md',
    icon,
    iconPosition = 'end',
    tint: _t,
    pull: _p,
    className = '',
    ...rest
  } = props;
  if (asChild) {
    return <DialogTrigger render={Children.only(children) as ReactElement} {...rest} />;
  }
  return (
    <DialogTrigger
      render={
        <GlassButton
          material={material}
          size={size}
          icon={icon}
          iconPosition={iconPosition}
          className={className}
        >
          {children}
        </GlassButton>
      }
      {...rest}
    />
  );
}

export function GlassDialogContent(props: GlassDialogContentProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassDialogContent {...props} />;
  const { children, className = '', dim: _d, tint: _t, blur: _b, optics: _o, ...rest } = props;
  return (
    <>
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs" />
      <DialogContent
        className={`plain-glass-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-[28px] p-5 shadow-2xl outline-none ${className}`}
        {...rest}
      >
        {children}
      </DialogContent>
    </>
  );
}

export function GlassDialogTitle({
  className = '',
  ...rest
}: { className?: string } & Omit<ComponentProps<typeof DialogTitle>, 'className' | 'render'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassDialogTitle className={className} {...rest} />;
  return <DialogTitle className={`text-[17px] font-bold tracking-tight ${className}`} {...rest} />;
}

export function GlassDialogDescription({
  className = '',
  ...rest
}: { className?: string } & Omit<ComponentProps<typeof DialogDescription>, 'className' | 'render'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassDialogDescription className={className} {...rest} />;
  return <DialogDescription className={`text-sm leading-relaxed opacity-75 ${className}`} {...rest} />;
}

export function GlassDialogFooter({
  children,
  className = '',
  stack = false,
}: {
  children?: ReactNode;
  className?: string;
  stack?: boolean;
}) {
  const kit = useLiquidGlassKit();
  if (kit) {
    return (
      <kit.GlassDialogFooter stack={stack} className={className}>
        {children}
      </kit.GlassDialogFooter>
    );
  }
  return (
    <div
      className={`mt-2 flex gap-2.5 ${stack ? 'flex-col-reverse' : 'flex-row justify-end'} ${className}`}
    >
      {children}
    </div>
  );
}

export function GlassDialogClose(props: GlassDialogCloseProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassDialogClose {...props} />;
  const { variant = 'quiet', className = '', ...rest } = props;
  const look =
    variant === 'solid'
      ? 'bg-accent text-white dark:text-bg hover:opacity-90'
      : variant === 'destructive'
        ? 'bg-red-500/12 text-red-600 dark:text-red-400 hover:bg-red-500/20'
        : 'bg-current/10 hover:bg-current/15';
  return (
    <DialogClose
      className={`inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition ${look} ${className}`}
      {...rest}
    />
  );
}

export function GlassAccordion(props: GlassAccordionProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassAccordion {...props} />;
  const {
    children,
    className = '',
    variant: _v,
    bounce: _b,
    tint: _t,
    blur: _bl,
    optics: _o,
    tempo: _tm,
    ...rest
  } = props;
  return (
    <Accordion className={`flex flex-col gap-2.5 ${className}`} {...rest}>
      {children}
    </Accordion>
  );
}

export function GlassAccordionItem(props: GlassAccordionItemProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassAccordionItem {...props} />;
  const { children, className = '', ...rest } = props;
  return (
    <AccordionItem
      className={`plain-glass-card overflow-hidden rounded-3xl ${className}`}
      {...rest}
    >
      {children}
    </AccordionItem>
  );
}

export function GlassAccordionTrigger(props: GlassAccordionTriggerProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassAccordionTrigger {...props} />;
  const { children, className = '', ...rest } = props;
  return (
    <AccordionHeader className="flex">
      <AccordionTrigger
        className={`flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold outline-none ${className}`}
        {...rest}
      >
        <span>{children}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0 opacity-65 transition-transform [[aria-expanded=true]>&]:rotate-180"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </AccordionTrigger>
    </AccordionHeader>
  );
}

export function GlassAccordionContent(props: GlassAccordionContentProps) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassAccordionContent {...props} />;
  const { children, className = '', ...rest } = props;
  return (
    <AccordionPanel
      className={`px-5 pb-4 text-sm leading-6 opacity-85 ${className}`}
      {...rest}
    >
      {children}
    </AccordionPanel>
  );
}
