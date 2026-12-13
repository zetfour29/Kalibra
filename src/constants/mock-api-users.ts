////////////////////////////////////////////////////////////////////////////////
// 🛑 Mock User Data Store - KALIBRA Sivitas & Teknisi UNJ
////////////////////////////////////////////////////////////////////////////////

import { matchSorter } from 'match-sorter';

export const delay = (_ms?: number) => Promise.resolve();

export type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  status: string;
  role: string;
  nim?: string;
  prodi?: string;
  created_at: string;
  updated_at: string;
};

// Data Mahasiswa dan Sivitas Resmi UNJ
const REAL_MAHASISWA_UNJ: Omit<User, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    first_name: 'Ahmad',
    last_name: 'Fauzi',
    nim: '1512621045',
    prodi: 'Pendidikan Teknik Informatika & Komputer',
    email: 'ahmad.fauzi@mhs.unj.ac.id',
    phone: '0812-8921-3401',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Siti',
    last_name: 'Nurhaliza',
    nim: '1512621088',
    prodi: 'Sistem dan Teknologi Informasi',
    email: 'siti.nurhaliza@mhs.unj.ac.id',
    phone: '0857-1122-3344',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Rian',
    last_name: 'Pratama',
    nim: '1503620012',
    prodi: 'Pendidikan Teknik Elektro',
    email: 'rian.pratama@mhs.unj.ac.id',
    phone: '0813-4455-6677',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Dewi',
    last_name: 'Sartika Putri',
    nim: '1501622030',
    prodi: 'Pendidikan Teknik Bangunan',
    email: 'dewi.sartika@mhs.unj.ac.id',
    phone: '0812-7788-9900',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Bagus',
    last_name: 'Kurniawan',
    nim: '1502621015',
    prodi: 'Pendidikan Teknik Mesin',
    email: 'bagus.kurniawan@mhs.unj.ac.id',
    phone: '0858-2233-4455',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Anisa',
    last_name: 'Rahmawati',
    nim: '1511621022',
    prodi: 'Pendidikan Tata Boga',
    email: 'anisa.rahmawati@mhs.unj.ac.id',
    phone: '0812-6677-8899',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Fajar',
    last_name: 'Hidayat',
    nim: '1512622050',
    prodi: 'Rekayasa Keselamatan Kerja',
    email: 'fajar.hidayat@mhs.unj.ac.id',
    phone: '0878-3344-5566',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Nadya',
    last_name: 'Putri Azzahra',
    nim: '1513620008',
    prodi: 'Pendidikan Tata Busana',
    email: 'nadya.putri@mhs.unj.ac.id',
    phone: '0813-1122-9988',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Dimas',
    last_name: 'Arya Nugraha',
    nim: '1503622041',
    prodi: 'Teknik Elektro Industri',
    email: 'dimas.arya@mhs.unj.ac.id',
    phone: '0856-7788-1122',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Lestari',
    last_name: 'Wulandari',
    nim: '1501621004',
    prodi: 'Teknik Sipil Terapan',
    email: 'lestari.wulandari@mhs.unj.ac.id',
    phone: '0812-3344-7788',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Kevin',
    last_name: 'Aditya Pratama',
    nim: '1512620077',
    prodi: 'Pendidikan Teknik Informatika & Komputer',
    email: 'kevin.aditya@mhs.unj.ac.id',
    phone: '0819-0011-2233',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Maya',
    last_name: 'Safitri',
    nim: '1514621019',
    prodi: 'Pendidikan Tata Rias',
    email: 'maya.safitri@mhs.unj.ac.id',
    phone: '0857-4455-6677',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Bayu',
    last_name: 'Ramadhan',
    nim: '1502620038',
    prodi: 'Pendidikan Teknik Mesin',
    email: 'bayu.ramadhan@mhs.unj.ac.id',
    phone: '0812-9988-7766',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Indah',
    last_name: 'Permatasari',
    nim: '1512622011',
    prodi: 'Sistem dan Teknologi Informasi',
    email: 'indah.permatasari@mhs.unj.ac.id',
    phone: '0877-2233-1144',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Rizky',
    last_name: 'Maulana',
    nim: '1503621062',
    prodi: 'Pendidikan Teknik Elektronika',
    email: 'rizky.maulana@mhs.unj.ac.id',
    phone: '0813-8899-0011',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Zahra',
    last_name: 'Aulia Khairunnisa',
    nim: '1501622088',
    prodi: 'Pendidikan Teknik Bangunan',
    email: 'zahra.aulia@mhs.unj.ac.id',
    phone: '0858-9900-1122',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Gilang',
    last_name: 'Saputra',
    nim: '1512621099',
    prodi: 'Pendidikan Teknik Informatika & Komputer',
    email: 'gilang.saputra@mhs.unj.ac.id',
    phone: '0812-5566-7788',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Clarissa',
    last_name: 'Nathania',
    nim: '1511620045',
    prodi: 'Pendidikan Tata Boga',
    email: 'clarissa.nathania@mhs.unj.ac.id',
    phone: '0819-3322-1100',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Farhan',
    last_name: 'Alamsyah',
    nim: '1502622002',
    prodi: 'Teknik Mesin Manufaktur',
    email: 'farhan.alamsyah@mhs.unj.ac.id',
    phone: '0813-7766-5544',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Putri',
    last_name: 'Kirana',
    nim: '1512620033',
    prodi: 'Sistem dan Teknologi Informasi',
    email: 'putri.kirana@mhs.unj.ac.id',
    phone: '0857-8899-2233',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Muhammad',
    last_name: 'Rifki Pratama',
    nim: '1503621020',
    prodi: 'Pendidikan Teknik Elektro',
    email: 'rifki.pratama@mhs.unj.ac.id',
    phone: '0812-4455-6677',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Nabila',
    last_name: 'Syahrani',
    nim: '1513621033',
    prodi: 'Pendidikan Tata Busana',
    email: 'nabila.syahrani@mhs.unj.ac.id',
    phone: '0856-1122-3399',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Aditya',
    last_name: 'Dwi Cahyo',
    nim: '1501620015',
    prodi: 'Pendidikan Teknik Bangunan',
    email: 'aditya.cahyo@mhs.unj.ac.id',
    phone: '0813-9988-1122',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Salma',
    last_name: 'Fitria',
    nim: '1514622010',
    prodi: 'Pendidikan Tata Rias',
    email: 'salma.fitria@mhs.unj.ac.id',
    phone: '0878-8877-6655',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  },
  {
    first_name: 'Ilham',
    last_name: 'Kurniawan',
    nim: '1512621012',
    prodi: 'Pendidikan Teknik Informatika & Komputer',
    email: 'ilham.kurniawan@mhs.unj.ac.id',
    phone: '0857-9911-2233',
    role: 'Pelapor (Mahasiswa)',
    status: 'Active'
  }
];

const REAL_DOSEN_STAF_UNJ: Omit<User, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    first_name: 'Dr. Eng. Muslim',
    last_name: 'M.T.',
    nim: '197508152002121001',
    prodi: 'Dosen Teknik Informatika',
    email: 'muslim@unj.ac.id',
    phone: '0811-2233-4455',
    role: 'Pelapor (Dosen/Staf)',
    status: 'Active'
  },
  {
    first_name: 'Ir. Sri Rahayu',
    last_name: 'M.Kom.',
    nim: '198003202005012002',
    prodi: 'Dosen Sistem Informasi',
    email: 'sri.rahayu@unj.ac.id',
    phone: '0812-3344-5566',
    role: 'Pelapor (Dosen/Staf)',
    status: 'Active'
  },
  {
    first_name: 'Drs. Bambang',
    last_name: 'Sutrisno, M.Pd.',
    nim: '196811101994031003',
    prodi: 'Dosen Teknik Mesin',
    email: 'bambang.sutrisno@unj.ac.id',
    phone: '0813-5566-7788',
    role: 'Pelapor (Dosen/Staf)',
    status: 'Active'
  },
  {
    first_name: 'Haryanto',
    last_name: 'S.Pd.',
    nim: '198506122010121004',
    prodi: 'Tata Usaha Fakultas Teknik',
    email: 'haryanto.tu@unj.ac.id',
    phone: '0856-7788-9900',
    role: 'Pelapor (Dosen/Staf)',
    status: 'Active'
  }
];

const REAL_TEKNISI_UNJ: Omit<User, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    first_name: 'Budi',
    last_name: 'Santoso',
    nim: 'TEK-HVAC-01',
    prodi: 'Tim Teknisi Pendingin Ruangan (HVAC)',
    email: 'budi.santoso@unj.ac.id',
    phone: '0812-9876-5432',
    role: 'Teknisi HVAC / AC',
    status: 'Active'
  },
  {
    first_name: 'Agus',
    last_name: 'Supriyadi',
    nim: 'TEK-ELK-02',
    prodi: 'Tim Teknisi Kelistrikan & Panel Daya',
    email: 'agus.supriyadi@unj.ac.id',
    phone: '0813-8765-4321',
    role: 'Teknisi Listrik',
    status: 'Active'
  },
  {
    first_name: 'Wahyu',
    last_name: 'Triyono',
    nim: 'TEK-SIPIL-03',
    prodi: 'Tim Teknisi Sarpras, Mebel & Bangunan',
    email: 'wahyu.triyono@unj.ac.id',
    phone: '0857-7654-3210',
    role: 'Teknisi Sarpras & Sipil',
    status: 'Active'
  },
  {
    first_name: 'Rudi',
    last_name: 'Hermawan',
    nim: 'TEK-PLMB-04',
    prodi: 'Tim Teknisi Saluran Air & Sanitasi',
    email: 'rudi.hermawan@unj.ac.id',
    phone: '0878-6543-2109',
    role: 'Teknisi Sarpras & Sipil',
    status: 'Active'
  }
];

const REAL_PIMPINAN_ADMIN: Omit<User, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    first_name: 'Prof. Dr. Hendra',
    last_name: 'M.Si.',
    nim: '196504221990031001',
    prodi: 'Pimpinan Sarpras FT UNJ / Wakil Rektor II',
    email: 'hendra.wr2@unj.ac.id',
    phone: '0811-9988-7766',
    role: 'Pimpinan Sarpras FT UNJ',
    status: 'Active'
  },
  {
    first_name: 'Super Admin',
    last_name: 'Sarpras FT UNJ Sarpras',
    nim: 'ADM-SARPRAS-01',
    prodi: 'Subbagian Umum & Sarana Prasarana FT UNJ UNJ',
    email: 'admin.sarpras@unj.ac.id',
    phone: '0812-1122-3344',
    role: 'Super Admin',
    status: 'Active'
  }
];

function parseRolesFilter(roles?: string | string[]): string[] {
  if (!roles) return [];
  if (Array.isArray(roles)) {
    return roles.flatMap((r) => parseRolesFilter(r));
  }
  let str = String(roles).trim();
  // Strip operator prefixes like "in." or "eq."
  if (str.startsWith('in.')) {
    str = str.slice(3);
  } else if (str.startsWith('eq.')) {
    str = str.slice(3);
  }

  // Parse comma-separated, taking care of quoted values
  const results: string[] = [];
  const regex = /"([^"]+)"|([^,]+)/g;
  let match;
  while ((match = regex.exec(str)) !== null) {
    const val = (match[1] || match[2] || '').trim();
    if (val && val !== 'in' && val !== 'eq') {
      results.push(val);
    }
  }
  return results;
}

// Mock user data store
export const fakeUsers = {
  records: [] as User[],

  initialize() {
    const allData = [
      ...REAL_MAHASISWA_UNJ,
      ...REAL_DOSEN_STAF_UNJ,
      ...REAL_TEKNISI_UNJ,
      ...REAL_PIMPINAN_ADMIN
    ];

    this.records = allData.map((item, index) => ({
      ...item,
      id: index + 1,
      created_at: new Date(Date.now() - (35 - index) * 86400000).toISOString(),
      updated_at: new Date(Date.now() - (index % 5) * 3600000).toISOString()
    }));
  },

  async getAll({ roles = [], search }: { roles?: string[]; search?: string }) {
    let users = [...this.records];

    if (roles.length > 0) {
      users = users.filter((user) =>
        roles.some((r) => {
          const roleLower = user.role.toLowerCase();
          const targetLower = r.toLowerCase();
          return roleLower === targetLower || roleLower.includes(targetLower);
        })
      );
    }

    if (search) {
      let cleanSearch = search;
      if (cleanSearch.startsWith('ilike.')) cleanSearch = cleanSearch.slice(6);
      if (cleanSearch.startsWith('eq.')) cleanSearch = cleanSearch.slice(3);
      cleanSearch = cleanSearch.replace(/^"|"$/g, '').trim();

      if (cleanSearch) {
        users = matchSorter(users, cleanSearch, {
          keys: ['first_name', 'last_name', 'email', 'nim', 'prodi', 'role']
        });
      }
    }

    return users;
  },

  async createUser(data: Omit<User, 'id' | 'created_at' | 'updated_at'>) {
    const newUser: User = {
      ...data,
      id: this.records.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.records.push(newUser);

    return {
      success: true,
      message: 'User created successfully',
      user: newUser
    };
  },

  async updateUser(id: number, data: Omit<User, 'id' | 'created_at' | 'updated_at'>) {
    const index = this.records.findIndex((user) => user.id === id);

    if (index === -1) {
      return { success: false, message: `User with ID ${id} not found` };
    }

    this.records[index] = {
      ...this.records[index],
      ...data,
      updated_at: new Date().toISOString()
    };

    return {
      success: true,
      message: 'User updated successfully',
      user: this.records[index]
    };
  },

  async deleteUser(id: number) {
    const index = this.records.findIndex((user) => user.id === id);

    if (index === -1) {
      return { success: false, message: `User with ID ${id} not found` };
    }

    this.records.splice(index, 1);

    return {
      success: true,
      message: 'User deleted successfully'
    };
  },

  async getUsers({
    page = 1,
    limit = 10,
    roles,
    search,
    sort
  }: {
    page?: number;
    limit?: number;
    roles?: string | string[];
    search?: string;
    sort?: string;
  }) {
    const rolesArray = parseRolesFilter(roles);
    const allUsers = await this.getAll({
      roles: rolesArray,
      search
    });

    // Sorting
    if (sort) {
      try {
        const sortItems = JSON.parse(sort) as {
          id: string;
          desc: boolean;
        }[];
        if (sortItems.length > 0) {
          const { id, desc } = sortItems[0];
          allUsers.sort((a, b) => {
            const aVal =
              id === 'name' ? `${a.first_name} ${a.last_name}` : (a as Record<string, unknown>)[id];
            const bVal =
              id === 'name' ? `${b.first_name} ${b.last_name}` : (b as Record<string, unknown>)[id];
            if (typeof aVal === 'number' && typeof bVal === 'number') {
              return desc ? bVal - aVal : aVal - bVal;
            }
            const aStr = String(aVal ?? '').toLowerCase();
            const bStr = String(bVal ?? '').toLowerCase();
            return desc ? bStr.localeCompare(aStr) : aStr.localeCompare(bStr);
          });
        }
      } catch {
        // Invalid sort param — ignore
      }
    }

    const totalUsers = allUsers.length;
    const offset = (page - 1) * limit;
    const paginatedUsers = allUsers.slice(offset, offset + limit);

    return {
      success: true,
      time: new Date().toISOString(),
      message: 'Sivitas & Teknisi UNJ Data',
      total_users: totalUsers,
      offset,
      limit,
      users: paginatedUsers
    };
  }
};

fakeUsers.initialize();
