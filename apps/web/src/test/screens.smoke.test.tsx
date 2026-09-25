import { cleanup } from '@testing-library/react';
import type { ComponentType } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { resetMockDb } from '@/data/api';
import { renderScreen } from './render';

/** Every ported screen must render without throwing (catches broken ports early). The live-only
 * account pages (`screens/auth`) need a signed-in session and are not design screens. */
const modules = import.meta.glob<{ default: ComponentType }>(['../screens/**/*.tsx', '!../screens/**/*.test.tsx', '!../screens/auth/**'], { eager: true });
const screens = Object.entries(modules).filter(([file]) => !file.endsWith('/Screen.tsx'));

afterEach(cleanup);

describe('screens render', () => {
  it('finds all 34 screens', () => {
    expect(screens).toHaveLength(34);
  });

  it.each(screens)('%s', (_file, mod) => {
    resetMockDb({ latencyMs: 0 });
    const Page = mod.default;
    const { container } = renderScreen(<Page />);
    expect(container.querySelector('[dir="rtl"]')).not.toBeNull();
  });
});
