import { describe, it, expect, vi } from 'vitest';
import { onFocusSelectAll } from './utils';

describe('onFocusSelectAll', () => {
  it('calls select() on the currentTarget', () => {
    const select = vi.fn();
    const event = { currentTarget: { select } } as unknown as React.FocusEvent<HTMLInputElement>;
    onFocusSelectAll(event);
    expect(select).toHaveBeenCalledOnce();
  });
});
