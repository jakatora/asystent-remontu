export type DesignerShortcut =
  | { type: 'rotate'; stepDeg: 15 | 90 }
  | { type: 'remove' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'nudge'; dx: number; dy: number };

export function shortcutFromKeyboardEvent(event: {
  key: string;
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey?: boolean;
}): DesignerShortcut | null {
  const key = event.key;
  const mod = event.metaKey || event.ctrlKey;
  if (mod && (key === 'z' || key === 'Z')) {
    return event.shiftKey ? { type: 'redo' } : { type: 'undo' };
  }
  if (mod && (key === 'y' || key === 'Y')) return { type: 'redo' };
  if (key === 'Delete' || key === 'Backspace') return { type: 'remove' };
  if (key === 'r' || key === 'R') return { type: 'rotate', stepDeg: event.shiftKey ? 15 : 90 };
  if (key === 'ArrowLeft') return { type: 'nudge', dx: -0.1, dy: 0 };
  if (key === 'ArrowRight') return { type: 'nudge', dx: 0.1, dy: 0 };
  if (key === 'ArrowUp') return { type: 'nudge', dx: 0, dy: -0.1 };
  if (key === 'ArrowDown') return { type: 'nudge', dx: 0, dy: 0.1 };
  return null;
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const node = target as { tagName?: string; isContentEditable?: boolean };
  const tag = node.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(node.isContentEditable);
}
