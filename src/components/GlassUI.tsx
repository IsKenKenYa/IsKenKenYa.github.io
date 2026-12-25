import {
  Children,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  useLiquidGlassControlsKit,
  useLiquidGlassKit,
  useLiquidGlassOverlayKit,
  useStaggeredGlassCardKit,
} from '../lib/liquid-glass-theme';
import type { CheckboxProps } from './liquid-glass/controls/Checkbox';
import type { SwitchProps } from './liquid-glass/controls/Switch';
import type {
  GlassAccordionContentProps,
  GlassAccordionItemProps,
  GlassAccordionProps,
  GlassAccordionTriggerProps,
} from './liquid-glass/glass-accordion';
import type { GlassActionButtonProps } from './liquid-glass/glass-action-button';
import type { GlassBadgeProps } from './liquid-glass/glass-badge';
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
  GlassDropdownMenuContentProps,
  GlassDropdownMenuItemProps,
  GlassDropdownMenuProps,
  GlassDropdownMenuTriggerProps,
} from './liquid-glass/glass-dropdown-menu';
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
import type { GlassSelectProps } from './liquid-glass/glass-select';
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

const PlainMenuContext = createContext<{
  open: boolean;
  setOpen: (next: boolean) => void;
}>({ open: false, setOpen: () => {} });

const PlainMenuRadioContext = createContext<{
  value?: string;
  onValueChange?: (val: string) => void;
}>({});

const PlainPopoverContext = createContext<{
  open: boolean;
  setOpen: (next: boolean) => void;
}>({ open: false, setOpen: () => {} });

const PlainDialogContext = createContext<{
  open: boolean;
  setOpen: (next: boolean) => void;
  titleId: string;
}>({ open: false, setOpen: () => {}, titleId: '' });

const PlainAccordionContext = createContext<{
  openValues: string[];
  toggle: (val: string) => void;
}>({ openValues: [], toggle: () => {} });

const PlainAccordionItemContext = createContext<{ value: string; isOpen: boolean }>({
  value: '',
  isOpen: false,
});

function useDismissOutside(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [ref, open, onClose]);
}

/* ==================== Plain (Zero-WebGL2, Zero-@ui-sdk) Fallbacks ==================== */

function PlainGlassCard(props: GlassCardProps) {
  const {
    children,
    material = 'clear',
    surface = 'frosted',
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
    <div
      data-glass-surface={material === 'clear' ? surface : undefined}
      className={`${corners} ${base} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

function PlainGlassButton(props: GlassButtonProps) {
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
    <button
      type={type}
      className={`${classes} ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    >
      {content(children)}
    </button>
  );
}

function PlainGlassButtonGroup(props: GlassButtonGroupProps) {
  const {
    children,
    orientation = 'horizontal',
    size = 'md',
    material: ownMaterial,
    surface: _s,
    tint: _t,
    disabled: _d,
    loop: _l,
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
    <div
      role="toolbar"
      aria-orientation={orientation}
      className={`inline-flex shrink-0 ${vertical ? 'flex-col items-stretch' : 'items-center'} ${corners} ${GROUP_BODIES[size].pad} font-semibold whitespace-nowrap select-none ${look} ${className}`}
      {...(rest as ComponentPropsWithoutRef<'div'>)}
    >
      <PlainGroupContext.Provider value={{ size, vertical }}>
        {children}
      </PlainGroupContext.Provider>
    </div>
  );
}

function PlainGlassButtonGroupItem(props: GlassButtonGroupItemProps) {
  const { children, asChild = false, reveal, className = '', type = 'button', ...rest } = props;
  const { size } = useContext(PlainGroupContext);
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${GROUP_ITEMS[size]} outline-none transition hover:bg-current/8 focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0 ${className}`;
  if (asChild) {
    const child = Children.only(children) as ReactElement<{ className?: string }>;
    return cloneElement(child, {
      ...rest,
      'aria-label': rest['aria-label'] ?? reveal,
      title: rest.title ?? reveal,
      className: `${classes} ${child.props.className ?? ''}`,
    } as Record<string, unknown>);
  }
  return (
    <button
      type={type}
      aria-label={rest['aria-label'] ?? reveal}
      title={rest.title ?? reveal}
      className={classes}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    >
      {children}
    </button>
  );
}

function PlainGlassButtonGroupSeparator({ className = '' }: { className?: string }) {
  const { size, vertical } = useContext(PlainGroupContext);
  return (
    <span
      role="separator"
      aria-orientation={vertical ? 'horizontal' : 'vertical'}
      className={`shrink-0 bg-current opacity-20 ${vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${GROUP_RULES[size]} w-px`} ${className}`}
    />
  );
}

function PlainGlassTabs<T extends string>(props: GlassTabsProps<T>) {
  const {
    options,
    value,
    onValueChange,
    orientation = 'horizontal',
    name: _n,
    size = 'md',
    surface: _s,
    highlightClassName: _h,
    className = '',
    ...aria
  } = props;
  const vertical = orientation === 'vertical';
  const hasSelection = options.some((o) => o.value === value);
  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = vertical ? 'ArrowDown' : 'ArrowRight';
    let targetIdx = -1;
    if (e.key === nextKey || e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      targetIdx = (idx + 1) % options.length;
    } else if (e.key === prevKey || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      targetIdx = (idx - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      targetIdx = 0;
    } else if (e.key === 'End') {
      targetIdx = options.length - 1;
    }
    if (targetIdx < 0) return;
    e.preventDefault();
    onValueChange(options[targetIdx].value);
    const parent = e.currentTarget.parentElement;
    parent?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[targetIdx]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={aria['aria-label']}
      aria-orientation={orientation}
      className={`plain-glass-tabs inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 rounded-full p-1 ${className}`}
    >
      {options.map((o, idx) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={o['aria-label']}
            tabIndex={selected || (!hasSelection && idx === 0) ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${TAB_SIZES[size]} ${
              selected ? 'plain-glass-tab-active' : 'opacity-75 hover:opacity-100'
            }`}
          >
            {o.icon && <span className="flex">{o.icon}</span>}
            {o.label !== undefined && o.label !== null && o.label !== '' && <span>{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

function PlainGlassTabBar<T extends string>(props: GlassTabBarProps<T>) {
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
  const [internal, setInternal] = useState<T | undefined>(() => defaultValue ?? items[0]?.value);
  const chosen = value ?? internal;

  const select = (next: T) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <>
      {children}
      <div
        className={`max-w-full ${className}`}
        style={{ width: items.length * 86 + 16, ...style }}
      >
        <nav
          role="tablist"
          aria-label={ariaLabel}
          className="plain-glass-control relative flex h-[62px] w-full items-center rounded-full px-2 py-1 select-none"
        >
          {items.map((item) => {
            const selected = item.value === chosen;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={selected}
                disabled={item.disabled}
                onClick={() => select(item.value)}
                className={`relative flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-px rounded-full px-0.5 text-[10px] leading-3 font-semibold tracking-[.01em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:opacity-40 ${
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
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}

function PlainGlassMenu(props: GlassMenuProps) {
  const { children, open: controlledOpen, defaultOpen = false, onOpenChange } = props;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const containerRef = useRef<HTMLDivElement>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, undefined as never);
    },
    [controlledOpen, onOpenChange],
  );

  useDismissOutside(containerRef, open, useCallback(() => setOpen(false), [setOpen]));

  return (
    <PlainMenuContext.Provider value={{ open, setOpen }}>
      <div ref={containerRef} className="relative inline-block">
        {children}
      </div>
    </PlainMenuContext.Provider>
  );
}

function PlainGlassMenuTrigger(props: GlassMenuTriggerProps) {
  const { children, asChild = false, className = '', onClick, ...rest } = props;
  const { open, setOpen } = useContext(PlainMenuContext);
  const toggle = (e: MouseEvent<HTMLElement>) => {
    (onClick as ((ev: MouseEvent<HTMLElement>) => void) | undefined)?.(e);
    if (!e.defaultPrevented) setOpen(!open);
  };
  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      onClick?: (ev: MouseEvent<HTMLElement>) => void;
    }>;
    return cloneElement(child, {
      ...rest,
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      onClick: (e: MouseEvent<HTMLElement>) => {
        child.props.onClick?.(e);
        toggle(e);
      },
    } as Record<string, unknown>);
  }
  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={toggle}
      className={`plain-glass-control inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    >
      {children}
    </button>
  );
}

function PlainGlassMenuContent(props: GlassMenuContentProps) {
  const { open, setOpen } = useContext(PlainMenuContext);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !menuRef.current) return;
    const target =
      menuRef.current.querySelector<HTMLElement>('[role="menuitemradio"][aria-checked="true"]') ??
      menuRef.current.querySelector<HTMLElement>('[role="menuitemradio"]');
    target?.focus();
  }, [open]);

  if (!open) return null;
  const {
    children,
    className = '',
    side = 'bottom',
    align = 'start',
    sideOffset: _so,
    ...rest
  } = props;
  const posY = side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';
  const posX = align === 'end' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0';

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!menuRef.current) return;
    const items = Array.from(
      menuRef.current.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    );
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(current + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(current - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div
      ref={menuRef}
      role="menu"
      onKeyDown={onKeyDown}
      className={`plain-glass-popup absolute z-50 min-w-44 rounded-3xl p-1.5 text-[15px] shadow-xl outline-none ${posY} ${posX} ${className}`}
      {...(rest as ComponentPropsWithoutRef<'div'>)}
    >
      {children}
    </div>
  );
}

function PlainGlassMenuRadioItem(props: GlassMenuRadioItemProps) {
  const { children, value, className = '', ...rest } = props;
  const { value: current, onValueChange } = useContext(PlainMenuRadioContext);
  const { setOpen } = useContext(PlainMenuContext);
  const checked = current === value;
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      data-checked={checked ? '' : undefined}
      onClick={() => {
        onValueChange?.(value);
        setOpen(false);
      }}
      className={`flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 text-left font-medium whitespace-nowrap outline-none select-none hover:bg-current/10 data-[checked]:bg-current/8 [&_svg]:size-4 [&_svg]:shrink-0 ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    >
      {children}
      {checked && (
        <span className="ml-auto pl-4">
          <span aria-hidden className="block size-2 rounded-full bg-current" />
        </span>
      )}
    </button>
  );
}

function PlainGlassPopover(props: GlassPopoverProps) {
  const { children, open: controlledOpen, defaultOpen = false, onOpenChange } = props;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const containerRef = useRef<HTMLDivElement>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, undefined as never);
    },
    [controlledOpen, onOpenChange],
  );

  useDismissOutside(containerRef, open, useCallback(() => setOpen(false), [setOpen]));

  return (
    <PlainPopoverContext.Provider value={{ open, setOpen }}>
      <div ref={containerRef} className="relative inline-block">
        {children}
      </div>
    </PlainPopoverContext.Provider>
  );
}

function PlainGlassPopoverTrigger(props: GlassPopoverTriggerProps) {
  const { children, className = '', onClick, ...rest } = props;
  const { open, setOpen } = useContext(PlainPopoverContext);
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={(e) => {
        (onClick as ((ev: MouseEvent<HTMLButtonElement>) => void) | undefined)?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      className={`plain-glass-control inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-5 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:size-[18px] ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    >
      {children}
    </button>
  );
}

function PlainGlassPopoverContent(props: GlassPopoverContentProps) {
  const { open } = useContext(PlainPopoverContext);
  if (!open) return null;
  const {
    children,
    className = '',
    over: _o,
    side = 'top',
    align = 'center',
    sideOffset: _so,
    ...rest
  } = props;
  const desktopY = side === 'top' ? 'sm:bottom-full sm:mb-2.5 sm:top-auto' : 'sm:top-full sm:mt-2.5 sm:bottom-auto';
  const desktopX =
    align === 'end'
      ? 'sm:right-0 sm:left-auto sm:translate-x-0'
      : align === 'start'
        ? 'sm:left-0 sm:right-auto sm:translate-x-0'
        : 'sm:left-1/2 sm:right-auto sm:-translate-x-1/2';
  return (
    <div
      role="dialog"
      className={`plain-glass-popup fixed inset-x-4 bottom-24 z-50 mx-auto w-72 max-w-[calc(100vw-2rem)] rounded-[26px] p-4 text-[15px] shadow-xl outline-none sm:absolute sm:inset-auto sm:mx-0 ${desktopY} ${desktopX} ${className}`}
      {...(rest as ComponentPropsWithoutRef<'div'>)}
    >
      {children}
    </div>
  );
}

function PlainGlassPopoverClose(props: GlassPopoverCloseProps) {
  const { variant = 'quiet', className = '', onClick, ...rest } = props;
  const { setOpen } = useContext(PlainPopoverContext);
  const look =
    variant === 'solid'
      ? 'bg-accent text-white dark:text-bg hover:opacity-90'
      : 'bg-current/10 hover:bg-current/15';
  return (
    <button
      type="button"
      onClick={(e) => {
        (onClick as ((ev: MouseEvent<HTMLButtonElement>) => void) | undefined)?.(e);
        setOpen(false);
      }}
      className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold transition ${look} ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    />
  );
}

function PlainGlassDialog(props: GlassDialogProps) {
  const { children, open: controlledOpen, defaultOpen = false, onOpenChange } = props;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const titleId = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, undefined as never);
    },
    [controlledOpen, onOpenChange],
  );

  return (
    <PlainDialogContext.Provider value={{ open, setOpen, titleId }}>
      {children}
    </PlainDialogContext.Provider>
  );
}

function PlainGlassDialogTrigger(props: GlassDialogTriggerProps) {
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
    onClick,
    ...rest
  } = props;
  const { setOpen } = useContext(PlainDialogContext);
  const openDialog = (e: MouseEvent<HTMLElement>) => {
    (onClick as ((ev: MouseEvent<HTMLElement>) => void) | undefined)?.(e);
    if (!e.defaultPrevented) setOpen(true);
  };
  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      onClick?: (ev: MouseEvent<HTMLElement>) => void;
    }>;
    return cloneElement(child, {
      ...rest,
      onClick: (e: MouseEvent<HTMLElement>) => {
        child.props.onClick?.(e);
        openDialog(e);
      },
    } as Record<string, unknown>);
  }
  return (
    <PlainGlassButton
      material={material}
      size={size}
      icon={icon}
      iconPosition={iconPosition}
      className={className}
      onClick={openDialog}
    >
      {children}
    </PlainGlassButton>
  );
}

function PlainGlassDialogContent(props: GlassDialogContentProps) {
  const { open, setOpen, titleId } = useContext(PlainDialogContext);
  const { children, className = '' } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    const el = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (el && !el.open) {
      el.showModal();
    }
    return () => {
      if (el?.open) el.close();
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        setOpen(false);
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) setOpen(false);
      }}
      className="fixed inset-0 z-50 m-0 flex h-dvh max-h-none w-screen max-w-none items-center justify-center bg-transparent p-4 backdrop:bg-black/45 backdrop:backdrop-blur-xs"
    >
      <div
        className={`plain-glass-dialog relative flex max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] flex-col gap-3 rounded-[28px] p-5 shadow-2xl outline-none ${className}`}
      >
        {children}
      </div>
    </dialog>
  );
}

function PlainGlassDialogTitle({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'h2'>) {
  const { titleId } = useContext(PlainDialogContext);
  return (
    <h2 id={titleId} className={`text-[17px] font-bold tracking-tight ${className}`} {...rest}>
      {children}
    </h2>
  );
}

function PlainGlassDialogClose(props: GlassDialogCloseProps) {
  const { variant = 'quiet', className = '', onClick, ...rest } = props;
  const { setOpen } = useContext(PlainDialogContext);
  const look =
    variant === 'solid'
      ? 'bg-accent text-white dark:text-bg hover:opacity-90'
      : variant === 'destructive'
        ? 'bg-red-500/12 text-red-600 dark:text-red-400 hover:bg-red-500/20'
        : 'bg-current/10 hover:bg-current/15';
  return (
    <button
      type="button"
      onClick={(e) => {
        (onClick as ((ev: MouseEvent<HTMLButtonElement>) => void) | undefined)?.(e);
        setOpen(false);
      }}
      className={`inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition ${look} ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    />
  );
}

function PlainGlassAccordion(props: GlassAccordionProps) {
  const {
    children,
    className = '',
    value: controlled,
    defaultValue = [],
    onValueChange,
    multiple = false,
  } = props;
  const [uncontrolled, setUncontrolled] = useState<string[]>(() =>
    Array.isArray(defaultValue) ? defaultValue.map(String) : [],
  );
  const openValues = controlled ? controlled.map(String) : uncontrolled;

  const toggle = useCallback(
    (val: string) => {
      const exists = openValues.includes(val);
      const next = exists
        ? openValues.filter((v) => v !== val)
        : multiple
          ? [...openValues, val]
          : [val];
      if (!controlled) setUncontrolled(next);
      onValueChange?.(next, undefined as never);
    },
    [controlled, multiple, onValueChange, openValues],
  );

  return (
    <PlainAccordionContext.Provider value={{ openValues, toggle }}>
      <div className={`flex flex-col gap-2.5 ${className}`}>{children}</div>
    </PlainAccordionContext.Provider>
  );
}

function PlainGlassAccordionItem(props: GlassAccordionItemProps) {
  const { children, value, className = '' } = props;
  const { openValues } = useContext(PlainAccordionContext);
  const key = String(value ?? '');
  const isOpen = openValues.includes(key);
  return (
    <PlainAccordionItemContext.Provider value={{ value: key, isOpen }}>
      <div className={`plain-glass-card overflow-hidden rounded-3xl ${className}`}>{children}</div>
    </PlainAccordionItemContext.Provider>
  );
}

function PlainGlassAccordionTrigger(props: GlassAccordionTriggerProps) {
  const { children, className = '' } = props;
  const { toggle } = useContext(PlainAccordionContext);
  const { value, isOpen } = useContext(PlainAccordionItemContext);
  return (
    <h3 className="flex">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => toggle(value)}
        className={`flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold outline-none ${className}`}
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
          className={`size-4 shrink-0 opacity-65 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </h3>
  );
}

function PlainGlassAccordionContent(props: GlassAccordionContentProps) {
  const { children, className = '' } = props;
  const { isOpen } = useContext(PlainAccordionItemContext);
  if (!isOpen) return null;
  return <div className={`px-5 pb-4 text-sm leading-6 opacity-85 ${className}`}>{children}</div>;
}

/* ==================== Public Theme-Boundary Exports (Single Hook Each) ==================== */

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
  const kit = useStaggeredGlassCardKit();
  return kit ? <kit.GlassCard {...props} /> : <PlainGlassCard {...props} />;
}

export function GlassButton(props: GlassButtonProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassButton {...props} /> : <PlainGlassButton {...props} />;
}

export function GlassButtonGroup(props: GlassButtonGroupProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassButtonGroup {...props} /> : <PlainGlassButtonGroup {...props} />;
}

export function GlassButtonGroupItem(props: GlassButtonGroupItemProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassButtonGroupItem {...props} /> : <PlainGlassButtonGroupItem {...props} />;
}

export function GlassButtonGroupSeparator(props: { className?: string }) {
  const kit = useLiquidGlassKit();
  return kit ? (
    <kit.GlassButtonGroupSeparator {...props} />
  ) : (
    <PlainGlassButtonGroupSeparator {...props} />
  );
}

export function GlassTabs<T extends string>(props: GlassTabsProps<T>) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassTabs {...props} /> : <PlainGlassTabs {...props} />;
}

export function GlassTabBar<T extends string>(props: GlassTabBarProps<T>) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassTabBar {...props} /> : <PlainGlassTabBar {...props} />;
}

export function GlassMenu(props: GlassMenuProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassMenu {...props} /> : <PlainGlassMenu {...props} />;
}

export function GlassMenuTrigger(props: GlassMenuTriggerProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassMenuTrigger {...props} /> : <PlainGlassMenuTrigger {...props} />;
}

export function GlassMenuContent(props: GlassMenuContentProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassMenuContent {...props} /> : <PlainGlassMenuContent {...props} />;
}

export function GlassMenuGroup({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'div'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuGroup className={className}>{children}</kit.GlassMenuGroup>;
  return (
    <div role="group" className={className} {...rest}>
      {children}
    </div>
  );
}

export function GlassMenuLabel({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'div'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassMenuLabel className={className}>{children}</kit.GlassMenuLabel>;
  return (
    <div className={`px-3.5 pt-2 pb-1 text-xs font-medium opacity-65 select-none ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function GlassMenuRadioGroup({
  value,
  onValueChange,
  children,
  className = '',
}: {
  value?: string;
  onValueChange?: (val: string) => void;
  children?: ReactNode;
  className?: string;
}) {
  const kit = useLiquidGlassKit();
  if (kit) {
    return (
      <kit.GlassMenuRadioGroup value={value} onValueChange={onValueChange} className={className}>
        {children}
      </kit.GlassMenuRadioGroup>
    );
  }
  return (
    <PlainMenuRadioContext.Provider value={{ value, onValueChange }}>
      <div role="radiogroup" className={className}>
        {children}
      </div>
    </PlainMenuRadioContext.Provider>
  );
}

export function GlassMenuRadioItem(props: GlassMenuRadioItemProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassMenuRadioItem {...props} /> : <PlainGlassMenuRadioItem {...props} />;
}

export function GlassPopover(props: GlassPopoverProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassPopover {...props} /> : <PlainGlassPopover {...props} />;
}

export function GlassPopoverTrigger(props: GlassPopoverTriggerProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassPopoverTrigger {...props} /> : <PlainGlassPopoverTrigger {...props} />;
}

export function GlassPopoverContent(props: GlassPopoverContentProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassPopoverContent {...props} /> : <PlainGlassPopoverContent {...props} />;
}

export function GlassPopoverTitle({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'h3'>) {
  const kit = useLiquidGlassKit();
  if (kit) return <kit.GlassPopoverTitle className={className}>{children}</kit.GlassPopoverTitle>;
  return (
    <h3 className={`text-[15px] font-semibold ${className}`} {...rest}>
      {children}
    </h3>
  );
}

export function GlassPopoverDescription({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'p'>) {
  const kit = useLiquidGlassKit();
  if (kit) {
    return (
      <kit.GlassPopoverDescription className={className}>{children}</kit.GlassPopoverDescription>
    );
  }
  return (
    <p className={`mt-1 text-[13px] leading-snug opacity-70 ${className}`} {...rest}>
      {children}
    </p>
  );
}

export function GlassPopoverClose(props: GlassPopoverCloseProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassPopoverClose {...props} /> : <PlainGlassPopoverClose {...props} />;
}

export function GlassDialog(props: GlassDialogProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassDialog {...props} /> : <PlainGlassDialog {...props} />;
}

export function GlassDialogTrigger(props: GlassDialogTriggerProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassDialogTrigger {...props} /> : <PlainGlassDialogTrigger {...props} />;
}

export function GlassDialogContent(props: GlassDialogContentProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassDialogContent {...props} /> : <PlainGlassDialogContent {...props} />;
}

export function GlassDialogTitle({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'h2'>) {
  const kit = useLiquidGlassOverlayKit();
  if (kit) return <kit.GlassDialogTitle className={className}>{children}</kit.GlassDialogTitle>;
  return (
    <PlainGlassDialogTitle className={className} {...rest}>
      {children}
    </PlainGlassDialogTitle>
  );
}

export function GlassDialogDescription({
  className = '',
  children,
  ...rest
}: { className?: string; children?: ReactNode } & ComponentPropsWithoutRef<'p'>) {
  const kit = useLiquidGlassOverlayKit();
  if (kit) {
    return (
      <kit.GlassDialogDescription className={className}>{children}</kit.GlassDialogDescription>
    );
  }
  return (
    <p className={`text-sm leading-relaxed opacity-75 ${className}`} {...rest}>
      {children}
    </p>
  );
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
  const kit = useLiquidGlassOverlayKit();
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
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassDialogClose {...props} /> : <PlainGlassDialogClose {...props} />;
}

export function GlassAccordion(props: GlassAccordionProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassAccordion {...props} /> : <PlainGlassAccordion {...props} />;
}

export function GlassAccordionItem(props: GlassAccordionItemProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassAccordionItem {...props} /> : <PlainGlassAccordionItem {...props} />;
}

export function GlassAccordionTrigger(props: GlassAccordionTriggerProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassAccordionTrigger {...props} /> : <PlainGlassAccordionTrigger {...props} />;
}

export function GlassAccordionContent(props: GlassAccordionContentProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassAccordionContent {...props} /> : <PlainGlassAccordionContent {...props} />;
}

/* ==================== Extended Official Controls & Popups ==================== */

function PlainGlassBadge({ children, className = '' }: GlassBadgeProps) {
  return (
    <span
      className={`inline-flex h-[22px] min-w-[54px] items-center justify-center rounded-full bg-sky-500 px-2.5 font-mono text-[10px] font-bold tracking-wider text-white shadow-sm select-none ${className}`}
    >
      {children}
    </span>
  );
}

export function GlassBadge(props: GlassBadgeProps) {
  const kit = useLiquidGlassKit();
  return kit ? <kit.GlassBadge {...props} /> : <PlainGlassBadge {...props} />;
}

function PlainGlassActionButton(props: GlassActionButtonProps) {
  const {
    children,
    onAction,
    onActionError,
    pendingLabel,
    successLabel,
    errorLabel,
    resetAfter = 0,
    resetKey,
    icon,
    material = 'clear',
    size = 'md',
    className = '',
    disabled,
    sweep,
  } = props;
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setStatus('idle');
  }, [resetKey]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async () => {
    if (disabled || status === 'pending') return;
    setStatus('pending');
    try {
      await onAction();
      setStatus('success');
      if (typeof sweep === 'object' && sweep?.change) {
        await sweep.change();
      }
      if (resetAfter > 0) {
        timerRef.current = window.setTimeout(() => setStatus('idle'), resetAfter);
      }
    } catch (err) {
      setStatus('error');
      onActionError?.(err);
    }
  };

  const label =
    status === 'pending'
      ? (pendingLabel ?? children)
      : status === 'success'
        ? (successLabel ?? children)
        : status === 'error'
          ? (errorLabel ?? children)
          : children;
  const look = material === 'clear' ? 'plain-glass-control' : '';

  return (
    <button
      type="button"
      disabled={disabled || status === 'pending'}
      onClick={() => void handleClick()}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap select-none transition hover:brightness-95 active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0 ${BTN_SIZES[size]} ${look} ${className}`}
    >
      <span>{label}</span>
      {status === 'success' ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        icon ?? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        )
      )}
    </button>
  );
}

export function GlassActionButton(props: GlassActionButtonProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassActionButton {...props} /> : <PlainGlassActionButton {...props} />;
}

const PlainDropdownContext = createContext<{
  open: boolean;
  setOpen: (next: boolean) => void;
}>({ open: false, setOpen: () => {} });

function PlainGlassDropdownMenu(props: GlassDropdownMenuProps) {
  const { children, open: controlledOpen, defaultOpen = false, onOpenChange } = props;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const containerRef = useRef<HTMLDivElement>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, undefined as never);
    },
    [controlledOpen, onOpenChange],
  );

  useDismissOutside(containerRef, open, useCallback(() => setOpen(false), [setOpen]));

  return (
    <PlainDropdownContext.Provider value={{ open, setOpen }}>
      <div ref={containerRef} className="relative inline-block">
        {children}
      </div>
    </PlainDropdownContext.Provider>
  );
}

function PlainGlassDropdownMenuTrigger(props: GlassDropdownMenuTriggerProps) {
  const { children, asChild = false, className = '', onClick, ...rest } = props;
  const { open, setOpen } = useContext(PlainDropdownContext);
  const toggle = (e: MouseEvent<HTMLElement>) => {
    (onClick as ((ev: MouseEvent<HTMLElement>) => void) | undefined)?.(e);
    if (!e.defaultPrevented) setOpen(!open);
  };
  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      onClick?: (ev: MouseEvent<HTMLElement>) => void;
    }>;
    return cloneElement(child, {
      ...rest,
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      onClick: (e: MouseEvent<HTMLElement>) => {
        child.props.onClick?.(e);
        toggle(e);
      },
    } as Record<string, unknown>);
  }
  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={toggle}
      className={`plain-glass-control inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:size-4 ${className}`}
      {...(rest as ComponentPropsWithoutRef<'button'>)}
    >
      {children}
    </button>
  );
}

function PlainGlassDropdownMenuContent(props: GlassDropdownMenuContentProps) {
  const { open } = useContext(PlainDropdownContext);
  if (!open) return null;
  const { children, className = '', align = 'center' } = props;
  const posX =
    align === 'end' ? 'right-0' : align === 'start' ? 'left-0' : 'left-1/2 -translate-x-1/2';
  return (
    <div
      role="menu"
      className={`plain-glass-popup absolute top-full z-50 mt-2 flex min-w-44 flex-col rounded-3xl p-1.5 text-[14px] shadow-xl outline-none ${posX} ${className}`}
    >
      {children}
    </div>
  );
}

function PlainGlassDropdownMenuItem(props: GlassDropdownMenuItemProps) {
  const { children, className = '', onSelect, destructive, disabled } = props;
  const { setOpen } = useContext(PlainDropdownContext);
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={(e) => {
        onSelect?.(e.nativeEvent);
        setOpen(false);
      }}
      className={`flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 text-left font-medium whitespace-nowrap outline-none select-none hover:bg-current/10 disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0 ${
        destructive ? 'text-red-600 dark:text-red-400' : ''
      } ${className}`}
    >
      {typeof children === 'function' ? null : children}
    </button>
  );
}

function PlainGlassDropdownMenuSeparator({ className = '' }: { className?: string }) {
  return <div role="separator" className={`mx-3.5 my-1 h-px shrink-0 bg-current/15 ${className}`} />;
}

export function GlassDropdownMenu(props: GlassDropdownMenuProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassDropdownMenu {...props} /> : <PlainGlassDropdownMenu {...props} />;
}

export function GlassDropdownMenuTrigger(props: GlassDropdownMenuTriggerProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? (
    <kit.GlassDropdownMenuTrigger {...props} />
  ) : (
    <PlainGlassDropdownMenuTrigger {...props} />
  );
}

export function GlassDropdownMenuContent(props: GlassDropdownMenuContentProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? (
    <kit.GlassDropdownMenuContent {...props} />
  ) : (
    <PlainGlassDropdownMenuContent {...props} />
  );
}

export function GlassDropdownMenuItem(props: GlassDropdownMenuItemProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassDropdownMenuItem {...props} /> : <PlainGlassDropdownMenuItem {...props} />;
}

export function GlassDropdownMenuSeparator(props: { className?: string }) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? (
    <kit.GlassDropdownMenuSeparator {...props} />
  ) : (
    <PlainGlassDropdownMenuSeparator {...props} />
  );
}

function PlainGlassSelect(props: GlassSelectProps) {
  const {
    label,
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder = 'Select…',
    disabled,
    className = '',
  } = props;
  const selectId = useId();
  const [internal, setInternal] = useState<string>(defaultValue ?? '');
  const current = value !== undefined ? (value ?? '') : internal;
  return (
    <div className={`inline-flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="px-1 text-xs font-medium opacity-75">
          {label}
        </label>
      )}
      <select
        id={selectId}
        disabled={disabled}
        value={current}
        onChange={(e) => {
          const next = e.target.value || null;
          if (value === undefined) setInternal(next ?? '');
          onValueChange?.(next);
        }}
        className="plain-glass-control h-12 min-w-52 cursor-pointer rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF]"
      >
        {!current && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {typeof opt.label === 'string' ? opt.label : opt.value}
          </option>
        ))}
      </select>
    </div>
  );
}

export function GlassSelect(props: GlassSelectProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassSelect {...props} /> : <PlainGlassSelect {...props} />;
}

function PlainGlassSwitch(props: SwitchProps) {
  const { checked = false, onChange, label, description, labelSide = 'right', disabled } = props;
  const track = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:opacity-40 ${
        checked ? 'bg-accent' : 'bg-current/20'
      }`}
    >
      <span
        className={`inline-block size-4.5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium select-none">
      {labelSide === 'left' && label && <span>{label}</span>}
      {track}
      {labelSide !== 'left' && (label || description) && (
        <span className="flex flex-col">
          {label && <span>{label}</span>}
          {description && <span className="text-[11px] opacity-65">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function GlassSwitch(props: SwitchProps) {
  const kit = useLiquidGlassControlsKit();
  return kit ? <kit.Switch {...props} /> : <PlainGlassSwitch {...props} />;
}

function PlainGlassCheckbox(props: CheckboxProps) {
  const { checked = false, onChange, label, description, disabled } = props;
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium select-none">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="size-4 cursor-pointer rounded accent-accent"
      />
      {(label || description) && (
        <span className="flex flex-col">
          {label && <span>{label}</span>}
          {description && <span className="text-[11px] opacity-65">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function GlassCheckbox(props: CheckboxProps) {
  const kit = useLiquidGlassControlsKit();
  return kit ? <kit.Checkbox {...props} /> : <PlainGlassCheckbox {...props} />;
}
