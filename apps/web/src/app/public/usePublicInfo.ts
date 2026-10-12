import { useEffect, useState } from 'react';
import { http } from '@/data/http';

/** Support email etc. for signed-out pages (`GET /public/`). */
export function useSupportEmail(): string {
  const [email, setEmail] = useState('');
  useEffect(() => {
    http
      .get<{ supportEmail: string }>('/public/')
      .then((r) => setEmail(r.supportEmail))
      .catch(() => {});
  }, []);
  return email;
}
