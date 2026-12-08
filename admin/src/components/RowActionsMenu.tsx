"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

export interface RowAction {
  label: string;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

interface Position {
  top: number;
  left: number;
}

export default function RowActionsMenu({
  label,
  items,
  disabled = false,
}: {
  label: string;
  items: RowAction[];
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    setPosition(null);
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    if (!trigger || !menu) return;

    const triggerRect = trigger.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const margin = 8;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const menuWidth = menuRect.width || 184;
    const menuHeight = Math.min(menuRect.height, viewportHeight - margin * 2);
    const belowTop = triggerRect.bottom + 4;
    const top =
      belowTop + menuHeight <= viewportHeight - margin
        ? belowTop
        : Math.max(margin, triggerRect.top - menuHeight - 4);
    const left = Math.max(
      margin,
      Math.min(
        triggerRect.right - menuWidth,
        viewportWidth - menuWidth - margin
      )
    );

    setPosition({ top, left });
  }, []);

  useEffect(() => {
    if (!open) return;

    const focusFirstItem = () => {
      menuRef.current
        ?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
        ?.focus();
    };
    const frame = window.requestAnimationFrame(() => {
      updatePosition();
      focusFirstItem();
    });

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        close();
      }
    };

    const handleResizeOrScroll = () => updatePosition();
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleResizeOrScroll);
    window.addEventListener("scroll", handleResizeOrScroll, true);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleResizeOrScroll);
      window.removeEventListener("scroll", handleResizeOrScroll, true);
    };
  }, [open, close, updatePosition]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const menu = menuRef.current;
    if (!menu) return;
    const menuItems = Array.from(
      menu.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)'
      )
    );
    if (menuItems.length === 0) return;
    const activeIndex = menuItems.findIndex(
      (item) => item === document.activeElement
    );

    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex =
        (activeIndex + step + menuItems.length) % menuItems.length;
      menuItems[nextIndex]?.focus();
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      menuItems[event.key === "Home" ? 0 : menuItems.length - 1]?.focus();
      return;
    }

    if (event.key === "Tab") {
      const tabbable = Array.from(
        document.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          !menu.contains(element) &&
          element.getClientRects().length > 0 &&
          getComputedStyle(element).visibility !== "hidden"
      );
      const trigger = triggerRef.current;
      const triggerIndex = trigger ? tabbable.indexOf(trigger) : -1;
      const next = tabbable[triggerIndex + (event.shiftKey ? -1 : 1)];
      close();
      if (next) {
        event.preventDefault();
        next.focus();
      }
    }
  };

  const handleSelect = (item: RowAction) => {
    setOpen(false);
    setPosition(null);
    item.onSelect();
    window.requestAnimationFrame(() => {
      if (!document.querySelector('[aria-modal="true"]')) {
        triggerRef.current?.focus();
      }
    });
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="row-actions-menu-trigger"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => {
          if (open) close();
          else setOpen(true);
        }}
      >
        <span aria-hidden="true">⋯</span>
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              className="row-actions-menu"
              role="menu"
              aria-label={`${label} actions`}
              onKeyDown={handleMenuKeyDown}
              style={{
                top: position?.top ?? 0,
                left: position?.left ?? 0,
                visibility: position ? "visible" : "hidden",
              }}
            >
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className={`row-actions-menu__item${item.destructive ? " row-actions-menu__item--destructive" : ""}`}
                  disabled={item.disabled}
                  onClick={() => handleSelect(item)}
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
