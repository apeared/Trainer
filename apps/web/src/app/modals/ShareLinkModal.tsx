import { useEffect, useState } from 'react';
import { api } from '@/data/api';
import { Button, Modal, TextField } from '@/ds';
import { toast } from '@/lib/toast';

export interface LinkTarget {
  kind: 'invite' | 'reset';
  /** User id (reset) — the invite kind uses the email. */
  id: string;
  name: string;
  email: string;
  inviteKind?: 'coach' | 'athlete' | 'admin';
}

const EMAIL = /^\S+@\S+\.\S+$/;

/**
 * Invite / password-reset link for someone else (A03, A06, A08): send to an email *or* copy the
 * link and send it manually. Reset links: 24h single use; invites: 7 days single use. Copying is
 * audit-logged. (Self-service "forgot password" on login pages only emails — never shows — the link.)
 */
export function ShareLinkModal({ target, onClose }: { target: LinkTarget; onClose: () => void }) {
  const invite = target.kind === 'invite';
  const [email, setEmail] = useState(target.email);
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    const req = invite ? api.auth.inviteLink(target.inviteKind || 'coach', target.email, 'app.baseline.fit') : api.auth.resetLink(target.id, 'app.baseline.fit');
    req.then((r) => live && setUrl(r.url));
    return () => {
      live = false;
    };
  }, [invite, target]);
  const e = email.trim();
  const ok = EMAIL.test(e);

  const copy = () => {
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    toast('لینک کپی شد', 'آن را در پیام‌رسان برای ' + target.name + ' بفرستید.');
  };
  const send = () => {
    if (!ok) return;
    onClose();
    toast(invite ? 'دعوت ارسال شد' : 'لینک بازنشانی ارسال شد', target.name + ' · ' + e);
  };

  return (
    <Modal
      title={(invite ? 'لینک دعوت · ' : 'لینک بازنشانی رمز · ') + target.name}
      description={
        invite ? 'لینک دعوت را به ایمیل بفرستید یا کپی کنید و از پیام‌رسان برای خود کاربر بفرستید.' : 'لینک تغییر رمز را به ایمیل بفرستید یا کپی کنید و مستقیم برای کاربر بفرستید.'
      }
      primaryLabel="ارسال به ایمیل"
      primaryDisabled={!ok}
      secondaryLabel="بستن"
      onPrimary={send}
      onClose={onClose}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <TextField label="ایمیل" dir="ltr" value={email} placeholder="name@example.com" error={e && !ok ? 'این ایمیل معتبر نیست.' : undefined} onChange={setEmail} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', fontSize: 12, lineHeight: '18px' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span>یا لینک را خودتان بفرستید</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <TextField key={url} label="لینک" dir="ltr" readOnly value={url} />
          </div>
          <Button variant={copied ? 'secondary' : 'primary'} icon={copied ? 'check' : 'copy'} disabled={!url} onClick={copy}>
            {copied ? 'کپی شد' : 'کپی لینک'}
          </Button>
        </div>
        <p style={{ margin: 0, fontSize: 12, lineHeight: '18px', color: 'var(--text-muted)' }}>
          {invite ? 'لینک دعوت ۷ روز و فقط یک بار معتبر است.' : 'لینک ۲۴ ساعت و فقط یک بار معتبر است. کپی کردن لینک در گزارش رویدادها ثبت می‌شود.'}
        </p>
      </div>
    </Modal>
  );
}
