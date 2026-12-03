'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function EmployeePrintPage() {
  const router = useRouter();
  const [devices, setDevices] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState('');

  const headers = () => ({
    Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}`,
    'Content-Type': 'application/json',
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user.role || user.user_type || '';
    if (role !== 'employee') {
      router.replace('/crm-customer/profile');
      return;
    }
    fetch('/api/employee/shop-devices', { headers: headers(), cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'โหลดเครื่องไม่สำเร็จ');
        setDevices(Array.isArray(data) ? data : []);
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, [router]);

  const print = async (id) => {
    const message = text.trim();
    if (!message) {
      toast.error('กรุณาใส่ข้อความที่จะพิมพ์');
      return;
    }
    setSending(id);
    try {
      const response = await fetch(`/api/employee/shop-devices/${id}/print`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ text: message }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'สั่งพิมพ์ไม่สำเร็จ');
      toast.success('ส่งให้เครื่องแล้ว');
      setText('');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending('');
    }
  };

  return (
    <div className="box-border flex min-h-[100dvh] w-full min-w-0 flex-col bg-[#f4f7fb] px-4 py-8">
      <div className="m-auto w-full max-w-md space-y-4 rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">สั่งพิมพ์ Sunmi</h1>
          <Link href="/crm-customer/profile" className="text-sm text-muted-foreground">กลับ</Link>
        </div>
        <p className="text-sm text-muted-foreground">ข้อความนี้จะพิมพ์ออกที่เครื่องของร้าน แอปบนเครื่องต้องเปิดอยู่</p>
        <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="ข้อความที่จะพิมพ์" maxLength={500} />
        {loading ? <p className="text-sm">กำลังโหลดเครื่อง...</p> : null}
        {!loading && devices.length === 0 ? (
          <p className="text-sm text-muted-foreground">ร้านนี้ยังไม่มีเครื่อง Sunmi ให้แอดมินลงทะเบียนเครื่องก่อน</p>
        ) : null}
        <div className="space-y-3">
          {devices.map((device) => (
            <div key={device.id} className="flex items-center justify-between gap-3 rounded-2xl border p-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{device.name}</p>
                <p className="truncate text-xs text-muted-foreground">{device.serial}</p>
              </div>
              <Button disabled={sending === device.id} onClick={() => print(device.id)}>
                {sending === device.id ? 'กำลังส่ง...' : 'สั่งพิมพ์'}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
