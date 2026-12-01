import {
  LayoutDashboard,
  CalendarCheck2,
  Stethoscope,
  Users,
  UserRoundCheck,
  Building2,
  CreditCard,
  BarChart3,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'appointments', label: 'Janji Temu', icon: CalendarCheck2 },
  { id: 'treatments', label: 'Layanan & Tindakan', icon: Stethoscope },
  { id: 'patients', label: 'Data Pasien', icon: Users },
  { id: 'doctors', label: 'Dokter & Medis', icon: UserRoundCheck },
  { id: 'rooms', label: 'Ruang & Poli', icon: Building2 },
  { id: 'billing', label: 'Kasir & Tagihan', icon: CreditCard },
  { id: 'reports', label: 'Laporan', icon: BarChart3 },
];

export const ROLES = {
  admin: {
    id: 'admin',
    label: 'Admin Klinik',
    userName: 'dr. Raka Pratama',
    title: 'Administrator',
    email: 'admin@careflow.id',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Raka',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    allowedPages: [
      'dashboard',
      'appointments',
      'treatments',
      'patients',
      'doctors',
      'rooms',
      'billing',
      'reports',
    ],
  },
  resepsionis: {
    id: 'resepsionis',
    label: 'Resepsionis',
    userName: 'Nadia Putri',
    title: 'Front Office',
    email: 'nadia@careflow.id',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Nadia',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    allowedPages: ['dashboard', 'appointments', 'patients', 'doctors', 'rooms'],
  },
  dokter: {
    id: 'dokter',
    label: 'Dokter',
    userName: 'drg. Nabila Kusuma',
    title: 'Dokter Spesialis',
    email: 'nabila@careflow.id',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Nabila',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    allowedPages: ['dashboard', 'appointments', 'patients', 'doctors', 'rooms'],
  },
  kasir: {
    id: 'kasir',
    label: 'Kasir',
    userName: 'Andi Saputra',
    title: 'Staf Keuangan',
    email: 'andi@careflow.id',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Andi',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    allowedPages: ['dashboard', 'billing', 'appointments', 'reports'],
  },
};

export const ROLE_LIST = Object.values(ROLES);
