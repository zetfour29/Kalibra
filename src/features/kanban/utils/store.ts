import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type { StatusLaporan } from '@/lib/constants/report-status';

export type Priority = 'low' | 'medium' | 'high';

export type Task = {
  id: string;
  title: string;
  priority: Priority;
  description?: string;
  assignee?: string;
  dueDate?: string;
};

type KanbanState = {
  columns: Record<string, Task[]>;
  setColumns: (columns: Record<string, Task[]>) => void;
  addTask: (title: string, description?: string) => void;
  deleteTask: (id: string) => void;
};

const initialColumns: Record<string, Task[]> = {
  DITUGASKAN: [
    {
      id: '1',
      title: 'Perbaikan AC Bocor (Gedung Dewi Sartika R. 402)',
      priority: 'high',
      assignee: 'Budi Santoso (HVAC)',
      dueDate: '2026-10-24'
    },
    {
      id: '2',
      title: 'Penggantian Lampu LED Koridor Gedung L FT Lt. 2',
      priority: 'medium',
      assignee: 'Ahmad Fauzi (Listrik)',
      dueDate: '2026-10-25'
    },
    {
      id: '3',
      title: 'Perbaikan Engsel Pintu Ruang Dosen FT UNJ',
      priority: 'low',
      assignee: 'Suryono (Sarpras)',
      dueDate: '2026-10-26'
    },
    {
      id: '9',
      title: 'Pengecekan Kebocoran Pipa Wastafel FT',
      priority: 'medium',
      assignee: 'Rian Hidayat (Sanitasi)',
      dueDate: '2026-10-25'
    }
  ],
  DALAM_PERBAIKAN: [
    {
      id: '4',
      title: 'Penggantian Kabel Power Proyektor Lab Komputer & STI Gedung L FT',
      priority: 'high',
      assignee: 'Ahmad Fauzi (Listrik)',
      dueDate: '2026-10-23'
    },
    {
      id: '5',
      title: 'Servis & Cuci Filter AC Lab Bahasa Lt. 3',
      priority: 'medium',
      assignee: 'Budi Santoso (HVAC)',
      dueDate: '2026-10-24'
    },
    {
      id: '10',
      title: 'Perbaikan 10 Unit Kursi Lipat Gedung KHD',
      priority: 'high',
      assignee: 'Suryono (Sarpras)',
      dueDate: '2026-10-23'
    }
  ],
  MENUNGGU_PERSETUJUAN: [
    {
      id: '11',
      title: 'Proyektor LCD Ruang 301 Gedung KHD (Menunggu ACC Pimpinan)',
      priority: 'high',
      assignee: 'Budi Santoso, S.T.',
      dueDate: '2026-10-24'
    }
  ],
  SELESAI: [
    {
      id: '6',
      title: 'Instalasi Stop Kontak Tambahan Lab Robotika FT',
      priority: 'high',
      assignee: 'Ahmad Fauzi (Listrik)',
      dueDate: '2026-10-22'
    },
    {
      id: '7',
      title: 'Pemasangan Saklar Lampu Ruang Teori FEB',
      priority: 'medium',
      assignee: 'Ahmad Fauzi (Listrik)',
      dueDate: '2026-10-21'
    },
    {
      id: '8',
      title: 'Penggantian Kran Air Otomatis Musholla Kampus A',
      priority: 'low',
      assignee: 'Rian Hidayat (Sanitasi)',
      dueDate: '2026-10-20'
    }
  ]
};

export const useTaskStore = create<KanbanState>()(
  persist(
    (set) => ({
      columns: initialColumns,

      setColumns: (columns) => set({ columns }),

      addTask: (title, description) =>
        set((state) => {
          const newTask: Task = {
            id: uuid(),
            title: title.trim(),
            description: description?.trim() || undefined,
            priority: 'medium',
            assignee: 'Teknisi Sarpras FT UNJ',
            dueDate: new Date().toISOString().split('T')[0]
          };

          return {
            columns: {
              ...state.columns,
              DITUGASKAN: [newTask, ...(state.columns.DITUGASKAN ?? [])]
            }
          };
        }),

      deleteTask: (id) =>
        set((state) => {
          const nextColumns: Record<string, Task[]> = {};
          for (const [colKey, tasks] of Object.entries(state.columns)) {
            nextColumns[colKey] = tasks.filter((t) => t.id !== id);
          }
          return { columns: nextColumns };
        })
    }),
    {
      name: 'kalibra-kanban-v2',
      storage: createJSONStorage(() => localStorage)
    }
  )
);

export type KanbanColumnStatus = Extract<
  StatusLaporan,
  'DITUGASKAN' | 'DALAM_PERBAIKAN' | 'MENUNGGU_PERSETUJUAN' | 'SELESAI'
>;
