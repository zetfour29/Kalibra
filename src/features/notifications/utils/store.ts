'use client';

import { create } from 'zustand';
import { usePathname } from 'next/navigation';
import type { NotificationStatus, NotificationAction } from '@/components/ui/notification-card';
import { APP_NAME } from '@/lib/brand';

export type NotificationRole = 'pelapor' | 'teknisi' | 'pimpinan' | 'admin';

export type Notification = {
  id: string;
  title: string;
  body: string;
  status: NotificationStatus;
  createdAt: string;
  actions?: NotificationAction[];
  role?: NotificationRole;
};

export function getRoleFromPathname(pathname: string): NotificationRole {
  if (pathname.startsWith('/pelapor')) return 'pelapor';
  if (pathname.startsWith('/teknisi')) return 'teknisi';
  if (pathname.startsWith('/pimpinan')) return 'pimpinan';
  return 'admin';
}

export const ROLE_NOTIFICATION_LABELS: Record<NotificationRole, string> = {
  pelapor: 'Pelapor (Sivitas UNJ)',
  teknisi: 'Teknisi Sarpras FT UNJ',
  pimpinan: 'Pimpinan Sarpras FT UNJ',
  admin: 'Administrator Sarpras'
};

export const ROLE_NOTIFICATION_PAGES: Record<NotificationRole, string> = {
  pelapor: '/pelapor/notifikasi',
  teknisi: '/teknisi/notifikasi',
  pimpinan: '/pimpinan/notifikasi',
  admin: '/dashboard/notifications'
};

export const mockNotificationsByRole: Record<NotificationRole, Notification[]> = {
  pelapor: [
    {
      id: 'pelapor-1',
      title: 'Laporan Sedang Diproses Teknisi',
      body: 'Laporan LAP-2026-001 (AC R. 402 Dewi Sartika) sedang ditangani oleh Teknisi Budi Santoso.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      role: 'pelapor',
      actions: [
        {
          id: 'view-riwayat',
          label: 'Lihat Status',
          type: 'redirect',
          style: 'primary',
          href: '/pelapor/riwayat'
        }
      ]
    },
    {
      id: 'pelapor-2',
      title: 'Perbaikan Selesai - Berikan Ulasan',
      body: 'Perbaikan Lampu LED Koridor Lt. 2 (Bung Hatta) telah selesai. Mohon berikan penilaian kepuasan Anda.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      role: 'pelapor',
      actions: [
        {
          id: 'give-feedback',
          label: 'Beri Ulasan',
          type: 'redirect',
          style: 'primary',
          href: '/pelapor/feedback'
        }
      ]
    },
    {
      id: 'pelapor-3',
      title: 'Pesan Baru dari Petugas Sarpras FT UNJ',
      body: 'Petugas Sarpras FT UNJ: "Mohon konfirmasi letak kunci ruangan R. 402 agar teknisi kami dapat melakukan pengecekan."',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      role: 'pelapor',
      actions: [
        {
          id: 'open-chat',
          label: 'Buka Chat',
          type: 'redirect',
          style: 'primary',
          href: '/pelapor/chat'
        }
      ]
    },
    {
      id: 'pelapor-4',
      title: 'Laporan Baru Berhasil Dibuat',
      body: 'Laporan LAP-2026-003 terkait keran wastafel di Ki Hajar Dewantara telah dicatat dalam antrean sistem.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      role: 'pelapor',
      actions: [
        {
          id: 'view-riwayat',
          label: 'Detail Laporan',
          type: 'redirect',
          style: 'primary',
          href: '/pelapor/riwayat'
        }
      ]
    },
    {
      id: 'pelapor-5',
      title: `Helpdesk Layanan ${APP_NAME} Siap Membantu`,
      body: 'Gunakan fitur Helpdesk Layanan untuk panduan cepat prosedur pelaporan, estimasi waktu penanganan, dan pemeliharaan fasilitas kampus.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      role: 'pelapor',
      actions: [
        {
          id: 'open-faq',
          label: 'Buka Helpdesk',
          type: 'redirect',
          style: 'primary',
          href: '/pelapor/ai-chat'
        }
      ]
    }
  ],

  teknisi: [
    {
      id: 'teknisi-1',
      title: 'Penugasan Perbaikan Baru',
      body: 'Anda ditugaskan pada laporan LAP-2026-001: "AC Ruang Kuliah 402 Tidak Dingin" di Gedung Dewi Sartika.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      role: 'teknisi',
      actions: [
        {
          id: 'view-tugas',
          label: 'Lihat Tugas',
          type: 'redirect',
          style: 'primary',
          href: '/teknisi/tugas'
        }
      ]
    },
    {
      id: 'teknisi-2',
      title: 'Laporan Prioritas Tinggi Masuk',
      body: 'Pipa saluran air toilet pria Lt. 1 Gedung Ki Hajar Dewantara bocor dan memerlukan penanganan segera.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
      role: 'teknisi',
      actions: [
        {
          id: 'view-tugas',
          label: 'Tindak Lanjut',
          type: 'redirect',
          style: 'primary',
          href: '/teknisi/tugas'
        }
      ]
    },
    {
      id: 'teknisi-3',
      title: 'Pesan Koordinasi Sarpras',
      body: 'Koordinator Sarpras Sarpras FT UNJ: "Material freon R32 dan kapasitor cadangan sudah dapat diambil di gudang teknisi."',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      role: 'teknisi',
      actions: [
        {
          id: 'open-chat',
          label: 'Buka Chat',
          type: 'redirect',
          style: 'primary',
          href: '/teknisi/chat'
        }
      ]
    },
    {
      id: 'teknisi-4',
      title: 'Ulasan Bintang 5 dari Sivitas',
      body: 'Siti Rahmawati memberikan ulasan sempurna atas perbaikan instalasi lampu koridor di Gedung Bung Hatta.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      role: 'teknisi',
      actions: [
        {
          id: 'view-tugas',
          label: 'Lihat Riwayat',
          type: 'redirect',
          style: 'primary',
          href: '/teknisi/tugas'
        }
      ]
    },
    {
      id: 'teknisi-5',
      title: 'Jadwal Pemeliharaan Preventif',
      body: 'Pemeriksaan rutin panel listrik utama Lab & Bengkel Teknik Elektro FT dijadwalkan hari Jumat pagi.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      role: 'teknisi',
      actions: [
        {
          id: 'view-tugas',
          label: 'Cek Jadwal',
          type: 'redirect',
          style: 'primary',
          href: '/teknisi/tugas'
        }
      ]
    }
  ],

  pimpinan: [
    {
      id: 'pimpinan-1',
      title: 'Ringkasan Kinerja Sarpras Mingguan',
      body: 'Tingkat penyelesaian aduan minggu ini mencapai 92.4% (18 perbaikan selesai, rata-rata respon 2.1 jam).',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      role: 'pimpinan',
      actions: [
        {
          id: 'view-dashboard',
          label: 'Buka Dashboard',
          type: 'redirect',
          style: 'primary',
          href: '/pimpinan/dashboard'
        }
      ]
    },
    {
      id: 'pimpinan-2',
      title: 'Eskalasi Kendala Fasilitas Kampus',
      body: 'Perbaikan motor Lift Gedung Bung Hatta memerlukan persetujuan disposisi suku cadang khusus.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      role: 'pimpinan',
      actions: [
        {
          id: 'view-laporan',
          label: 'Tinjau Kendala',
          type: 'redirect',
          style: 'primary',
          href: '/pimpinan/laporan'
        }
      ]
    },
    {
      id: 'pimpinan-3',
      title: 'Pesan Koordinasi Rektorat',
      body: 'Wakil Rektor II mengonfirmasi evaluasi kesiapan sarana prasarana perkuliahan semester ganjil.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      role: 'pimpinan',
      actions: [
        {
          id: 'open-chat',
          label: 'Buka Koordinasi',
          type: 'redirect',
          style: 'primary',
          href: '/pimpinan/chat'
        }
      ]
    },
    {
      id: 'pimpinan-4',
      title: 'Indeks Kepuasan Sivitas Meningkat',
      body: 'Skor rata-rata kepuasan sivitas UNJ bulan ini mencapai 4.8 / 5.0 dari total 142 respon pengaduan.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
      role: 'pimpinan',
      actions: [
        {
          id: 'view-dashboard',
          label: 'Lihat Analisis',
          type: 'redirect',
          style: 'primary',
          href: '/pimpinan/dashboard'
        }
      ]
    },
    {
      id: 'pimpinan-5',
      title: 'Audit Kelayakan Fasilitas Rampung',
      body: 'Laporan inspeksi keselamatan dan fungsi sarana Gedung Dewi Sartika & Ki Hajar Dewantara siap ditinjau.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      role: 'pimpinan',
      actions: [
        {
          id: 'view-dashboard',
          label: 'Tinjau Laporan',
          type: 'redirect',
          style: 'primary',
          href: '/pimpinan/dashboard'
        }
      ]
    }
  ],

  admin: [
    {
      id: 'admin-1',
      title: 'Laporan Kerusakan Baru Masuk',
      body: 'Laporan baru #LAP-2026-004 "Proyektor Lab Komputer Mati" di Dewi Sartika menunggu disposisi teknisi.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
      role: 'admin',
      actions: [
        {
          id: 'view-kanban',
          label: 'Buka Kanban',
          type: 'redirect',
          style: 'primary',
          href: '/dashboard/kanban'
        }
      ]
    },
    {
      id: 'admin-2',
      title: 'Pekerjaan Selesai oleh Teknisi',
      body: 'Teknisi Budi Santoso menandai perbaikan LAP-2026-002 (Lampu LED Bung Hatta) telah berstatus Selesai.',
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
      role: 'admin',
      actions: [
        {
          id: 'view-product',
          label: 'Lihat Laporan',
          type: 'redirect',
          style: 'primary',
          href: '/dashboard/product'
        }
      ]
    },
    {
      id: 'admin-3',
      title: 'Pendaftaran Sivitas UNJ Baru',
      body: `Ahmad Fauzi (Fakultas Teknik) telah melakukan aktivasi akun pelapor di portal ${APP_NAME}.`,
      status: 'unread',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      role: 'admin',
      actions: [
        {
          id: 'view-users',
          label: 'Kelola Pengguna',
          type: 'redirect',
          style: 'primary',
          href: '/dashboard/users'
        }
      ]
    },
    {
      id: 'admin-4',
      title: 'Pesan Pertanyaan dari Pelapor',
      body: 'Ahmad Fauzi mengirim pertanyaan: "Berapa lama estimasi perbaikan AC di Ruang 402 selesai?"',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      role: 'admin',
      actions: [
        {
          id: 'open-chat',
          label: 'Balas di Chat',
          type: 'redirect',
          style: 'primary',
          href: '/dashboard/chat'
        }
      ]
    },
    {
      id: 'admin-5',
      title: 'Sinkronisasi Master Sarpras Selesai',
      body: 'Pembaruan data inventaris gedung dan ruangan kampus UNJ berhasil diintegrasikan ke sistem.',
      status: 'read',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      role: 'admin',
      actions: [
        {
          id: 'view-overview',
          label: 'Lihat Overview',
          type: 'redirect',
          style: 'primary',
          href: '/dashboard/overview'
        }
      ]
    }
  ]
};

type NotificationState = {
  notificationsByRole: Record<NotificationRole, Notification[]>;
  notifications: Notification[];
  markAsRead: (id: string, role?: NotificationRole) => void;
  markAllAsRead: (role?: NotificationRole) => void;
  removeNotification: (id: string, role?: NotificationRole) => void;
  addNotification: (notification: Omit<Notification, 'status'>, role?: NotificationRole) => void;
  unreadCount: (role?: NotificationRole) => number;
};

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notificationsByRole: mockNotificationsByRole,
  notifications: mockNotificationsByRole.admin,

  markAsRead: (id, targetRole) =>
    set((state) => {
      const newByRole = { ...state.notificationsByRole };

      if (targetRole) {
        newByRole[targetRole] = (newByRole[targetRole] || []).map((n) =>
          n.id === id ? { ...n, status: 'read' as const } : n
        );
      } else {
        // Mark across all roles if role not provided
        (Object.keys(newByRole) as NotificationRole[]).forEach((r) => {
          newByRole[r] = newByRole[r].map((n) =>
            n.id === id ? { ...n, status: 'read' as const } : n
          );
        });
      }

      return {
        notificationsByRole: newByRole,
        notifications: targetRole ? newByRole[targetRole] : newByRole.admin
      };
    }),

  markAllAsRead: (targetRole) =>
    set((state) => {
      const newByRole = { ...state.notificationsByRole };

      if (targetRole) {
        newByRole[targetRole] = (newByRole[targetRole] || []).map((n) => ({
          ...n,
          status: 'read' as const
        }));
      } else {
        (Object.keys(newByRole) as NotificationRole[]).forEach((r) => {
          newByRole[r] = newByRole[r].map((n) => ({
            ...n,
            status: 'read' as const
          }));
        });
      }

      return {
        notificationsByRole: newByRole,
        notifications: targetRole ? newByRole[targetRole] : newByRole.admin
      };
    }),

  removeNotification: (id, targetRole) =>
    set((state) => {
      const newByRole = { ...state.notificationsByRole };

      if (targetRole) {
        newByRole[targetRole] = (newByRole[targetRole] || []).filter((n) => n.id !== id);
      } else {
        (Object.keys(newByRole) as NotificationRole[]).forEach((r) => {
          newByRole[r] = newByRole[r].filter((n) => n.id !== id);
        });
      }

      return {
        notificationsByRole: newByRole,
        notifications: targetRole ? newByRole[targetRole] : newByRole.admin
      };
    }),

  addNotification: (notification, targetRole = 'admin') =>
    set((state) => {
      const newByRole = { ...state.notificationsByRole };
      const roleList = newByRole[targetRole] || [];
      const newNotif: Notification = {
        ...notification,
        status: 'unread',
        role: targetRole
      };

      newByRole[targetRole] = [newNotif, ...roleList];

      return {
        notificationsByRole: newByRole,
        notifications: newByRole.admin
      };
    }),

  unreadCount: (role) => {
    const state = get();
    if (role) {
      return (state.notificationsByRole[role] || []).filter((n) => n.status === 'unread').length;
    }
    return state.notifications.filter((n) => n.status === 'unread').length;
  }
}));

/**
 * Hook to automatically connect notifications to the active role based on the URL pathname,
 * or an explicit role if passed.
 */
export function useRoleNotification(explicitRole?: NotificationRole) {
  const pathname = usePathname();
  const role = explicitRole ?? getRoleFromPathname(pathname || '/');

  const notifications = useNotificationStore(
    (state) => state.notificationsByRole[role] || []
  );
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const removeNotification = useNotificationStore((state) => state.removeNotification);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const unreadCount = notifications.filter((n) => n.status === 'unread').length;

  return {
    role,
    roleLabel: ROLE_NOTIFICATION_LABELS[role],
    notificationsPageUrl: ROLE_NOTIFICATION_PAGES[role],
    notifications,
    unreadCount,
    markAsRead: (id: string) => markAsRead(id, role),
    markAllAsRead: () => markAllAsRead(role),
    removeNotification: (id: string) => removeNotification(id, role),
    addNotification: (notif: Omit<Notification, 'status'>) => addNotification(notif, role)
  };
}
