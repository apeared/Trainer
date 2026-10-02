// In-app notifications (live): what the coach said or changed and today's check-in reminder. It's the same
// news push would bring, so the app is complete without push (Expo Go, web, regions where Expo is blocked).
import { faDigits } from '@baseline/core';
import { useEffect } from 'react';
import { inbox, loadInbox, markInboxRead } from '../data/live';
import { useNav, type Nav } from '../navigation/types';
import { EmptyState, ListGroup, ListRow, MobileHeader, Screen, type IconRef } from '../ui';

type Item = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function when(iso: string): string {
  const d = new Date(iso);
  const hm = faDigits(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000);
  if (days <= 0) return 'امروز ' + hm;
  if (days === 1) return 'دیروز ' + hm;
  return d.toLocaleDateString('fa-IR-u-ca-persian', { day: 'numeric', month: 'long' });
}

/** Title, detail, icon and where tapping goes, per notification kind. */
function describe(x: Item, nav: Nav): { icon: IconRef; title: string; sub?: string; go: () => void } {
  switch (x.kind) {
    case 'message':
      return {
        icon: 'chat',
        title: (x.value > 1 ? faDigits(x.value) + ' پیام جدید از ' : 'پیام جدید از ') + x.coachName,
        sub: x.text,
        go: () => nav.navigate('Chat'),
      };
    case 'feedback':
      return {
        icon: 'chat',
        title: 'بازخورد مربی' + (x.title ? ' روی «' + x.title + '»' : ''),
        sub: x.text,
        go: () => nav.navigate('Session', { id: x.workoutId }),
      };
    case 'program':
      return { icon: 'dumbbell', title: 'مربی برنامه تمرینت را به‌روز کرد', sub: x.title, go: () => nav.navigate('Tabs', { screen: 'Workout' }) };
    case 'program.assigned':
      return { icon: 'dumbbell', title: 'برنامه تمرینی جدید', sub: x.title, go: () => nav.navigate('Tabs', { screen: 'Workout' }) };
    case 'nutrition':
      return { icon: 'utensils', title: 'برنامه غذایی‌ات به‌روز شد', go: () => nav.navigate('Tabs', { screen: 'Nutrition' }) };
    case 'recovery_plan':
      return { icon: 'moon', title: 'برنامه ریکاوری‌ات به‌روز شد', go: () => nav.navigate('Tabs', { screen: 'Recovery' }) };
    case 'checkin':
      return { icon: 'bed', title: 'چک‌این امروز مانده', sub: 'خواب، انرژی و کوفتگی امروز را ثبت کن', go: () => nav.navigate('Tabs', { screen: 'Recovery' }) };
    default:
      return { icon: 'bell', title: 'اعلان', go: () => {} };
  }
}

export function NotificationsScreen() {
  const nav = useNav();
  const { items, loaded } = inbox.use();
  useEffect(() => {
    // Refresh, then everything shown counts as seen.
    void loadInbox()
      .catch(() => {})
      .then(markInboxRead);
  }, []);
  return (
    <Screen gap={12} header={<MobileHeader title="اعلان‌ها" back="خانه" onBack={() => nav.goBack()} />}>
      {loaded && !items.length ? <EmptyState icon="bell" title="اعلان تازه‌ای نداری" description="پیام‌های مربی و تغییرات برنامه‌ات اینجا می‌آیند." /> : null}
      {items.length ? (
        <ListGroup>
          {items.map((x, i) => {
            const d = describe(x, nav);
            return (
              <ListRow
                key={x.kind + i}
                icon={d.icon}
                iconColor={x.unread ? 'brand-primary' : undefined}
                title={d.title}
                subtitle={[d.sub, when(x.at)].filter(Boolean).join(' · ')}
                onPress={d.go}
              />
            );
          })}
        </ListGroup>
      ) : null}
    </Screen>
  );
}
