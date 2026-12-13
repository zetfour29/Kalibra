////////////////////////////////////////////////////////////////////////////////
// 🛑 Nothing in here has anything to do with Nextjs, it's just a fake database
////////////////////////////////////////////////////////////////////////////////

import { faker } from '@faker-js/faker';
import { matchSorter } from 'match-sorter'; // For filtering

export const delay = (_ms?: number) => Promise.resolve();

// Define the shape of Facility Report / Product data
export type UrgensiLaporan = 'Rendah' | 'Sedang' | 'Tinggi' | 'Darurat';

export type Product = {
  photo_url: string;
  name: string;
  description: string;
  created_at: string;
  price: number;
  prioritas?: UrgensiLaporan;
  status?: string;
  teknisiNama?: string;
  alasanPenolakan?: string;
  id: number;
  category: string;
  updated_at: string;
};

function generateRandomProductData(id: number): Product {
  const facilityItems = [
    {
      name: 'AC Split Daikin 2 PK (Gedung Dewi Sartika Lt. 4)',
      category: 'Elektrikal',
      desc: 'Unit AC mengeluarkan suara dengung dan tidak mendinginkan ruangan.'
    },
    {
      name: 'Lampu LED Panel 36W (Lab Komputer FT)',
      category: 'Elektrikal',
      desc: 'Panel lampu LED mati total di deretan meja praktikum 3.'
    },
    {
      name: 'Proyektor Epson EB-X400 (Ruang Kuliah FT 204)',
      category: 'Elektrikal',
      desc: 'Lampu proyektor berkedip merah dan tidak memancarkan proyeksi.'
    },
    {
      name: 'Kran Wastafel & Pipa Saluran (Toilet Gedung L FT UNJ Lt. 2)',
      category: 'Plumbing / Sanitasi',
      desc: 'Kran air patah dan rembesan air membasahi lantai koridor.'
    },
    {
      name: '15 Unit Kursi Kuliah Lipat (Ruang 305 Gedung KHD)',
      category: 'Bangunan & Fasilitas Kelas',
      desc: 'Sandaran dan meja lipat goyang, butuh pengelasan dan baut ulang.'
    },
    {
      name: 'Pintu Kaca Utama Macet (Gedung L Lab & Bengkel FT)',
      category: 'Bangunan & Fasilitas Kelas',
      desc: 'Door closer rusak sehingga pintu tidak dapat menutup rapat.'
    },
    {
      name: 'Stop Kontak Dinding Terbakar (Lab Elektronika FT Lt. 3)',
      category: 'Elektrikal',
      desc: 'Terjadi percikan api saat dicolokkan perangkat audio.'
    },
    {
      name: 'Access Point WiFi Sinyal Lemah (Gedung L Lab & Bengkel FT Lt. 2)',
      category: 'Elektrikal',
      desc: 'Koneksi internet civitas di ruang praktikum sering terputus-putus.'
    },
    {
      name: 'Plafon Gypsum Rembes Air Hujan (Gedung Dewi Sartika Lt. 6)',
      category: 'Bangunan & Fasilitas Kelas',
      desc: 'Terdapat bercak air dan risiko plafon runtuh jika hujan lebat.'
    },
    {
      name: 'Papan Tulis Whiteboard Retak (Ruang Teori FT 102)',
      category: 'Bangunan & Fasilitas Kelas',
      desc: 'Lapisan melamin papan tulis mengelupas dan sulit dihapus.'
    },
    {
      name: 'Pompa Air & Saluran Drainase (Gedung Kuliah FT)',
      category: 'Plumbing / Sanitasi',
      desc: 'Otomatis radar pompa tidak memutus aliran saat tandon penuh.'
    },
    {
      name: 'Genangan & Drainase Taman Terbuka (Area Luar Gedung L FT)',
      category: 'Dampak Lingkungan',
      desc: 'Saluran resapan tersumbat daun dan menimbulkan genangan saat hujan.'
    }
  ];

  const item = facilityItems[(id - 1) % facilityItems.length];
  const defaultPrioritasList: UrgensiLaporan[] = ['Sedang', 'Tinggi', 'Darurat', 'Rendah'];

  return {
    id,
    name: item.name,
    description: item.desc,
    created_at: faker.date.between({ from: '2026-01-01', to: '2026-10-20' }).toISOString(),
    price: ((id * 7) % 28) + 2,
    prioritas: defaultPrioritasList[(id - 1) % defaultPrioritasList.length],
    photo_url: `https://api.slingacademy.com/public/sample-products/${(id % 20) + 1}.png`,
    category: item.category,
    updated_at: faker.date.recent().toISOString()
  };
}

// Mock product data store
export const fakeProducts = {
  records: [] as Product[], // Holds the list of product objects

  // Initialize with sample data
  initialize() {
    const sampleProducts: Product[] = [];
    // Generate remaining records
    for (let i = 1; i <= 20; i++) {
      sampleProducts.push(generateRandomProductData(i));
    }

    this.records = sampleProducts;
  },

  // Get all products with optional category filtering and search
  async getAll({ categories = [], search }: { categories?: string[]; search?: string }) {
    let products = [...this.records];

    // Filter products based on selected categories
    if (categories.length > 0) {
      products = products.filter((product) => categories.includes(product.category));
    }

    // Search functionality across multiple fields
    if (search) {
      products = matchSorter(products, search, {
        keys: ['name', 'description', 'category']
      });
    }

    return products;
  },

  // Get paginated results with optional category filtering, search, and sorting
  async getProducts({
    page = 1,
    limit = 10,
    categories,
    search,
    sort
  }: {
    page?: number;
    limit?: number;
    categories?: string | string[];
    search?: string;
    sort?: string;
  }) {
    const categoriesArray = categories
      ? Array.isArray(categories)
        ? categories
        : String(categories).split(/[.,]/)
      : [];
    const allProducts = await this.getAll({
      categories: categoriesArray,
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
          allProducts.sort((a, b) => {
            const aVal = (a as Record<string, unknown>)[id];
            const bVal = (b as Record<string, unknown>)[id];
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

    const totalProducts = allProducts.length;

    // Pagination logic
    const offset = (page - 1) * limit;
    const paginatedProducts = allProducts.slice(offset, offset + limit);

    // Mock current time
    const currentTime = new Date().toISOString();

    // Return paginated response
    return {
      success: true,
      time: currentTime,
      message: 'Sample data for testing and learning purposes',
      total_products: totalProducts,
      offset,
      limit,
      products: paginatedProducts
    };
  },

  // Get a specific product by its ID
  async getProductById(id: number) {
    // Find the product by its ID
    const product = this.records.find((product) => product.id === id);

    if (!product) {
      return {
        success: false,
        message: `Product with ID ${id} not found`
      };
    }

    // Mock current time
    const currentTime = new Date().toISOString();

    return {
      success: true,
      time: currentTime,
      message: `Product with ID ${id} found`,
      product
    };
  },

  // Create a new product
  async createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'photo_url'>) {
    const newProduct: Product = {
      ...data,
      id: this.records.length + 1,
      photo_url: `https://api.slingacademy.com/public/sample-products/${this.records.length + 1}.png`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.records.push(newProduct);

    return {
      success: true,
      message: 'Product created successfully',
      product: newProduct
    };
  },

  // Update an existing product
  async updateProduct(
    id: number,
    data: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'photo_url'>
  ) {
    const index = this.records.findIndex((product) => product.id === id);

    if (index === -1) {
      return {
        success: false,
        message: `Product with ID ${id} not found`
      };
    }

    this.records[index] = {
      ...this.records[index],
      ...data,
      updated_at: new Date().toISOString()
    };

    return {
      success: true,
      message: 'Product updated successfully',
      product: this.records[index]
    };
  },

  // Delete a product
  async deleteProduct(id: number) {
    const index = this.records.findIndex((product) => product.id === id);

    if (index === -1) {
      return { success: false, message: `Product with ID ${id} not found` };
    }

    this.records.splice(index, 1);

    return {
      success: true,
      message: 'Product deleted successfully'
    };
  }
};

// Initialize sample products
fakeProducts.initialize();
