import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode
} from "react";

interface TabsContextValue {
  baseId: string;
  activeValue: string;
  setActiveValue: (value: string) => void;
  registerTab: (value: string, el: HTMLButtonElement | null) => void;
  getOrderedTabs: () => Array<{ value: string; el: HTMLButtonElement }>;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tab components must be used inside <Tabs>.");
  return ctx;
}

export interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}

export function Tabs({
  defaultValue,
  value,
  onValueChange,
  children,
  className = ""
}: TabsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const tabMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const activeValue = value !== undefined ? value : internalValue;

  const setActiveValue = (next: string) => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  const registerTab = (tabValue: string, el: HTMLButtonElement | null) => {
    if (el) {
      tabMapRef.current.set(tabValue, el);
    } else {
      tabMapRef.current.delete(tabValue);
    }
  };

  const getOrderedTabs = () => {
    return Array.from(tabMapRef.current.entries())
      .filter(([, el]) => !el.disabled)
      .map(([v, el]) => ({ value: v, el }));
  };

  return (
    <TabsContext.Provider
      value={{ baseId, activeValue, setActiveValue, registerTab, getOrderedTabs }}
    >
      <div className={`gui-tabs ${className}`.trim()}>{children}</div>
    </TabsContext.Provider>
  );
}

export interface TabListProps {
  label: string;
  children: ReactNode;
}

export function TabList({ label, children }: TabListProps) {
  return (
    <div className="gui-tablist" role="tablist" aria-label={label}>
      {children}
    </div>
  );
}

export interface TabProps {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

export function Tab({ value, disabled = false, children }: TabProps) {
  const { baseId, activeValue, setActiveValue, registerTab, getOrderedTabs } =
    useTabsContext();
  const isSelected = activeValue === value;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const tabs = getOrderedTabs();
    const index = tabs.findIndex((item) => item.value === value);
    if (index === -1 || tabs.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const target = tabs[nextIndex];
      setActiveValue(target.value);
      target.el.focus();
    }
  };

  return (
    <button
      ref={(el) => registerTab(value, el)}
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={isSelected}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      className="gui-tab"
      onClick={() => setActiveValue(value)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
}

export interface TabPanelProps {
  value: string;
  children: ReactNode;
}

export function TabPanel({ value, children }: TabPanelProps) {
  const { baseId, activeValue } = useTabsContext();
  const isSelected = activeValue === value;

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={!isSelected}
      tabIndex={0}
      className="gui-tabpanel"
    >
      {isSelected ? children : null}
    </div>
  );
}
