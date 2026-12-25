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
  useLiquidGlassOverlayKit,
} from '../lib/liquid-glass-theme';
import { BTN_SIZES, PlainGlassButton, useDismissOutside } from './GlassUI';
import type { CheckboxProps } from './liquid-glass/controls/Checkbox';
import type { RangeSliderProps } from './liquid-glass/controls/RangeSlider';
import type { SwitchProps } from './liquid-glass/controls/Switch';
import type {
  GlassAccordionContentProps,
  GlassAccordionItemProps,
  GlassAccordionProps,
  GlassAccordionTriggerProps,
} from './liquid-glass/glass-accordion';
import type { GlassActionButtonProps } from './liquid-glass/glass-action-button';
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
import type { GlassSelectProps } from './liquid-glass/glass-select';

const PlainDialogContext = createContext<{
  open: boolean;
  setOpen: (next: boolean) => void;
  titleId: string;
  alert: boolean;
}>({ open: false, setOpen: () => {}, titleId: '', alert: false });

const PlainAccordionContext = createContext<{
  openValues: string[];
  toggle: (val: string) => void;
}>({ openValues: [], toggle: () => {} });

const PlainAccordionItemContext = createContext<{ value: string; isOpen: boolean }>({
  value: '',
  isOpen: false,
});

const PlainDropdownContext = createContext<{
  open: boolean;
  setOpen: (next: boolean) => void;
}>({ open: false, setOpen: () => {} });

/* ==================== Dialog ==================== */

function PlainGlassDialog(props: GlassDialogProps) {
  const {
    children,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    alert = false,
  } = props;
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
    <PlainDialogContext.Provider value={{ open, setOpen, titleId, alert }}>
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
  const { open, setOpen, titleId, alert } = useContext(PlainDialogContext);
  const { children, className = '' } = props;
  const darkStage = (props as Record<string, unknown>)['data-dark-stage'] as string | undefined;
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
      role={alert ? 'alertdialog' : undefined}
      data-dark-stage={darkStage}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!alert) setOpen(false);
      }}
      onClick={(e) => {
        if (!alert && e.target === dialogRef.current) setOpen(false);
      }}
      className="fixed inset-0 z-50 m-0 flex h-dvh max-h-none w-screen max-w-none items-center justify-center bg-transparent p-4 backdrop:bg-black/45 backdrop:backdrop-blur-xs"
    >
      <div
        className={`plain-glass-dialog relative flex max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] flex-col gap-3 overflow-hidden rounded-[28px] p-5 shadow-2xl outline-none ${className}`}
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

/* ==================== Accordion ==================== */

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

/* ==================== ActionButton / DropdownMenu / Select ==================== */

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
  const labelId = useId();
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState<string>(defaultValue ?? '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = value !== undefined ? (value ?? '') : internal;
  const selectedOpt = options.find((o) => o.value === current);

  useDismissOutside(wrapRef, open, () => setOpen(false));

  const choose = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    setOpen(false);
  };

  const enabledOptions = options.filter((o) => !o.disabled);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      if (enabledOptions.length === 0) return;
      const curIdx = enabledOptions.findIndex((o) => o.value === current);
      let nextIdx = curIdx;
      if (e.key === 'ArrowDown') nextIdx = curIdx < 0 ? 0 : (curIdx + 1) % enabledOptions.length;
      else if (e.key === 'ArrowUp')
        nextIdx = curIdx <= 0 ? enabledOptions.length - 1 : curIdx - 1;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = enabledOptions.length - 1;
      const picked = enabledOptions[nextIdx];
      if (picked) {
        if (value === undefined) setInternal(picked.value);
        onValueChange?.(picked.value);
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div
      ref={wrapRef}
      onKeyDown={handleKeyDown}
      className={`relative inline-flex flex-col gap-1 ${className}`}
    >
      {label && (
        <span id={labelId} className="px-1 text-xs font-medium opacity-75">
          {label}
        </span>
      )}
      <button
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? labelId : undefined}
        onClick={() => !disabled && setOpen((v) => !v)}
        className="plain-glass-control inline-flex h-10 w-full min-w-52 cursor-pointer items-center justify-between gap-2 rounded-full px-4 text-left text-sm font-semibold outline-none transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:opacity-40"
      >
        <span className="min-w-0 truncate">{selectedOpt ? selectedOpt.label : placeholder}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-4 shrink-0 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={label ? labelId : undefined}
          className="plain-glass-popup absolute top-full right-0 left-0 z-50 mt-2 max-h-64 overflow-y-auto rounded-[20px] p-1.5 shadow-xl"
        >
          {options.map((opt) => {
            const active = opt.value === current;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  disabled={opt.disabled}
                  onClick={() => choose(opt.value)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[14px] px-3 py-2 text-left text-sm font-medium transition hover:bg-current/10 disabled:opacity-40 ${
                    active ? 'bg-current/12 font-semibold' : ''
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <span aria-hidden="true" className="text-xs opacity-80">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function GlassSelect(props: GlassSelectProps) {
  const kit = useLiquidGlassOverlayKit();
  return kit ? <kit.GlassSelect {...props} /> : <PlainGlassSelect {...props} />;
}

/* ==================== Three.js Controls (Switch / Checkbox / RangeSlider) ==================== */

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

function PlainGlassRangeSlider(props: RangeSliderProps) {
  const { value = 0, onChange, min = 0, max = 100, step = 1, label, showValue = true } = props;
  const sliderId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs font-medium opacity-80">
          <label htmlFor={sliderId}>{label}</label>
          {showValue && <span className="font-mono tabular-nums">{value}</span>}
        </div>
      )}
      <input
        id={sliderId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-current/20 accent-sky-400"
      />
    </div>
  );
}

export function GlassRangeSlider(props: RangeSliderProps) {
  const kit = useLiquidGlassControlsKit();
  return kit ? <kit.RangeSlider {...props} /> : <PlainGlassRangeSlider {...props} />;
}
