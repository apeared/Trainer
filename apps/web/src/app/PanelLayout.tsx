import type { CSSProperties, ReactNode } from 'react';
import { useCoachBrand } from '@/data/panel';

export interface PanelLayoutProps {
  /** White-label theme (`data-theme`), e.g. `brand` or a coach theme. */
  theme?: string;
  sidebar: ReactNode;
  topBar: ReactNode;
  /** Modals/drawers rendered above the page. */
  overlays?: ReactNode;
  /** Viewport-height page without document scroll (e.g. chat); content scrolls internally. */
  fullHeight?: boolean;
  /** The screen still shows the design's sample data (not yet backed by the API): say so in live mode. */
  children?: ReactNode;
}

const rootStyle: CSSProperties = {
  width: '100%',
  position: 'relative',
  background: 'var(--background)',
  color: 'var(--text-primary)',
  fontFamily: "'Vazirmatn',var(--font-sans)",
  boxSizing: 'border-box',
  display: 'flex',
};

/**
 * Admin/Coach desktop frame: collapsible sidebar (sticky, full viewport height) + main column
 * with the top bar and page content. Matches the frame shared by every A02–A08 / C10–C33 design.
 */
export function PanelLayout({ theme = 'brand', sidebar, topBar, overlays, fullHeight, children }: PanelLayoutProps) {
  // Live coach panel: the coach's own white-label theme.
  const coachBrand = useCoachBrand();
  if (coachBrand?.theme) theme = coachBrand.theme;
  return (
    <div data-theme={theme} dir="rtl" className="bl-panel" style={{ ...rootStyle, ...(fullHeight ? { height: '100vh', overflow: 'hidden' } : { minHeight: '100vh' }) }}>
      <div className="bl-panel-side">{sidebar}</div>
      <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', ...(fullHeight ? { minHeight: 0 } : null) }}>
        {topBar}
        {children}
      </div>
      {overlays}
    </div>
  );
}
