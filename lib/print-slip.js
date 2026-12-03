import { toast } from 'sonner';

export async function printShopSlip(slip) {
  const token = localStorage.getItem('auth_token') || '';
  const response = await fetch('/api/shop-slips/print', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(slip),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'สั่งพิมพ์ไม่สำเร็จ');
}

export function offerPrint(message, slip) {
  toast.success(message, {
    duration: 20000,
    action: {
      label: 'พิมพ์',
      onClick: () => {
        printShopSlip(slip)
          .then(() => toast.success('ส่งให้เครื่อง Sunmi แล้ว'))
          .catch((error) => toast.error(error.message || 'สั่งพิมพ์ไม่สำเร็จ'));
      },
    },
  });
}
