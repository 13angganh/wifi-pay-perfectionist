// ══════════════════════════════════════════
// components/features/settings/SettingsRow.tsx — baris level-2 Pengaturan (REDESAIN T10, D1/D2)
// ListRow + lencana status opsional (PIN Aktif/Nonaktif, jumlah zona, Tanggal Otomatis/Manual, Tema, Bahasa).
// v11.11.2: lencana SELALU chip bernada — `badgeTone` 'on' (default; hijau: aktif / nilai yang sedang dipakai) atau
// 'off' (abu berkontras jelas: nonaktif / belum diatur). Tidak ada lagi lencana netral putih-di-atas-putih.
// Mengetuk baris membuka halaman isi (drill-down) — ditangani SettingsView.
// ══════════════════════════════════════════
'use client';

import { Badge } from '@/components/ui/Badge';
import { ListRow } from '@/components/ui/ListRow';
import type { AnyIcon } from '@/components/ui/icons';
import type { TileTone } from '@/components/ui/IconTile';

export interface SettingsRowProps {
  icon: AnyIcon;
  tone?: TileTone;
  title: string;
  description?: string;
  badge?: string | number;
  /** 'on' = hijau (aktif / nilai yang dipakai); 'off' = abu (nonaktif / belum diatur). */
  badgeTone?: 'on' | 'off';
  onOpen: () => void;
}

export default function SettingsRow({ icon, tone, title, description, badge, badgeTone = 'on', onOpen }: SettingsRowProps) {
  return (
    <ListRow
      icon={icon}
      tone={tone}
      title={title}
      description={description}
      trailing={badge !== undefined && badge !== '' ? <Badge variant={badgeTone === 'off' ? 'off' : 'lunas'} size="xs">{badge}</Badge> : undefined}
      onClick={onOpen}
    />
  );
}
