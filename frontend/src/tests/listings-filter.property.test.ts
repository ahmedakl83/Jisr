/**
 * Property-Based Tests: فلترة الإعلانات
 * الخاصية 21: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير
 * Validates: Requirements 10.4
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// --- نموذج الإعلان ---
interface Listing {
  id: number;
  title: string;
  category: string;
  location: string;
  price: number;
  status: 'نشط' | 'قيد المراجعة' | 'مرفوض';
  is_featured: boolean;
}

// --- دالة الفلترة (تطابق منطق MarketplacePage) ---
function filterListings(
  listings: Listing[],
  filters: { category?: string; location?: string; minPrice?: number; maxPrice?: number }
): Listing[] {
  return listings
    .filter(l => l.status === 'نشط')
    .filter(l => !filters.category || l.category === filters.category)
    .filter(l => !filters.location || l.location.toLowerCase().includes(filters.location.toLowerCase()))
    .filter(l => filters.minPrice === undefined || l.price >= filters.minPrice)
    .filter(l => filters.maxPrice === undefined || l.price <= filters.maxPrice)
    .sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));
}

// --- Arbitraries ---
const categoryArb = fc.constantFrom('سكن', 'وظائف', 'سيارات', 'إلكترونيات', 'أثاث');
const locationArb = fc.constantFrom('إسطنبول', 'أنقرة', 'إزمير', 'بورصة', 'أنطاليا');
const statusArb = fc.constantFrom('نشط', 'قيد المراجعة', 'مرفوض') as fc.Arbitrary<Listing['status']>;

const listingArb: fc.Arbitrary<Listing> = fc.record({
  id: fc.nat({ max: 10000 }),
  title: fc.string({ minLength: 3, maxLength: 50 }),
  category: categoryArb,
  location: locationArb,
  price: fc.integer({ min: 0, max: 100000 }),
  status: statusArb,
  is_featured: fc.boolean(),
});

describe('Property 21: فلترة الإعلانات', () => {

  it('النتائج تحتوي فقط على إعلانات نشطة', () => {
    fc.assert(
      fc.property(fc.array(listingArb, { minLength: 0, maxLength: 50 }), (listings) => {
        const result = filterListings(listings, {});
        return result.every(l => l.status === 'نشط');
      }),
      { numRuns: 100 }
    );
  });

  it('الفلترة بالتصنيف تعيد فقط الإعلانات المطابقة', () => {
    fc.assert(
      fc.property(
        fc.array(listingArb, { minLength: 0, maxLength: 50 }),
        categoryArb,
        (listings, category) => {
          const result = filterListings(listings, { category });
          return result.every(l => l.category === category);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الفلترة بالموقع تعيد فقط الإعلانات المطابقة', () => {
    fc.assert(
      fc.property(
        fc.array(listingArb, { minLength: 0, maxLength: 50 }),
        locationArb,
        (listings, location) => {
          const result = filterListings(listings, { location });
          return result.every(l => l.location.toLowerCase().includes(location.toLowerCase()));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الفلترة بنطاق السعر تعيد فقط الإعلانات ضمن النطاق', () => {
    fc.assert(
      fc.property(
        fc.array(listingArb, { minLength: 0, maxLength: 50 }),
        fc.integer({ min: 0, max: 50000 }),
        fc.integer({ min: 50000, max: 100000 }),
        (listings, minPrice, maxPrice) => {
          const result = filterListings(listings, { minPrice, maxPrice });
          return result.every(l => l.price >= minPrice && l.price <= maxPrice);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الإعلانات المميزة تظهر أولاً في النتائج', () => {
    fc.assert(
      fc.property(fc.array(listingArb, { minLength: 2, maxLength: 30 }), (listings) => {
        const result = filterListings(listings, {});
        if (result.length < 2) return true;
        // إذا وُجد إعلان غير مميز قبل مميز → خطأ
        let foundNonFeatured = false;
        for (const l of result) {
          if (!l.is_featured) foundNonFeatured = true;
          if (foundNonFeatured && l.is_featured) return false;
        }
        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('تطبيق فلترين معاً يعيد تقاطع النتائج', () => {
    fc.assert(
      fc.property(
        fc.array(listingArb, { minLength: 0, maxLength: 50 }),
        categoryArb,
        locationArb,
        (listings, category, location) => {
          const result = filterListings(listings, { category, location });
          return result.every(l =>
            l.category === category &&
            l.location.toLowerCase().includes(location.toLowerCase())
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الفلترة بدون معايير تعيد جميع الإعلانات النشطة', () => {
    fc.assert(
      fc.property(fc.array(listingArb, { minLength: 0, maxLength: 50 }), (listings) => {
        const activeCount = listings.filter(l => l.status === 'نشط').length;
        const result = filterListings(listings, {});
        return result.length === activeCount;
      }),
      { numRuns: 100 }
    );
  });

  it('الفلترة بسعر أدنى = أقصى تعيد فقط الإعلانات بهذا السعر بالضبط', () => {
    fc.assert(
      fc.property(
        fc.array(listingArb, { minLength: 0, maxLength: 50 }),
        fc.integer({ min: 0, max: 100000 }),
        (listings, exactPrice) => {
          const result = filterListings(listings, { minPrice: exactPrice, maxPrice: exactPrice });
          return result.every(l => l.price === exactPrice);
        }
      ),
      { numRuns: 100 }
    );
  });
});
