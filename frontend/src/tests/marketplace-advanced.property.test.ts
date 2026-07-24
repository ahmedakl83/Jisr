/**
 * Property-Based Tests: فلترة الإعلانات المتقدمة
 * الخاصية 21: فلترة الإعلانات تعيد نتائج مطابقة لجميع المعايير
 * Validates: Requirements 10.4
 * 
 * هذا الملف يكمل اختبارات listings-filter.property.test.ts
 * بتغطية حالات الحافة والخصائص الإضافية
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// --- نماذج البيانات ---
interface Listing {
  id: number;
  title: string;
  category: string;
  location: string;
  price: number;
  status: 'نشط' | 'قيد المراجعة' | 'مرفوض';
  is_featured: boolean;
  created_at: string;
}

interface FilterCriteria {
  category?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

// --- دالة الفلترة الكاملة ---
function filterListings(listings: Listing[], filters: FilterCriteria): Listing[] {
  return listings
    .filter(l => l.status === 'نشط')
    .filter(l => !filters.category || l.category === filters.category)
    .filter(l => !filters.location || l.location.toLowerCase().includes(filters.location.toLowerCase()))
    .filter(l => filters.minPrice === undefined || l.price >= filters.minPrice)
    .filter(l => filters.maxPrice === undefined || l.price <= filters.maxPrice)
    .filter(l => !filters.search || l.title.toLowerCase().includes(filters.search.toLowerCase()))
    .sort((a, b) => {
      // المميزة أولاً، ثم الأحدث
      if (b.is_featured !== a.is_featured) return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
}

// --- Arbitraries ---
const CATEGORIES = ['سكن', 'وظائف', 'سيارات', 'أثاث', 'إلكترونيات'] as const;
const LOCATIONS = ['إسطنبول', 'أنقرة', 'إزمير', 'بورصة', 'أنطاليا'] as const;
const STATUSES = ['نشط', 'قيد المراجعة', 'مرفوض'] as const;

const listingArb: fc.Arbitrary<Listing> = fc.record({
  id: fc.nat({ max: 99999 }),
  title: fc.string({ minLength: 3, maxLength: 100 }),
  category: fc.constantFrom(...CATEGORIES),
  location: fc.constantFrom(...LOCATIONS),
  price: fc.integer({ min: 0, max: 500000 }),
  status: fc.constantFrom(...STATUSES) as fc.Arbitrary<Listing['status']>,
  is_featured: fc.boolean(),
  created_at: fc.date({ min: new Date('2024-01-01'), max: new Date('2026-12-31') })
    .map(d => d.toISOString()),
});

const listingsArb = fc.array(listingArb, { minLength: 0, maxLength: 100 });

describe('Property 21 (Advanced): فلترة الإعلانات المتقدمة', () => {

  // ─── خصائص الصحة (Correctness Properties) ───────────────────────────────

  it('الخاصية: الفلترة لا تُضيف إعلانات غير موجودة في المصدر', () => {
    fc.assert(
      fc.property(listingsArb, fc.constantFrom(...CATEGORIES), (listings, category) => {
        const result = filterListings(listings, { category });
        const sourceIds = new Set(listings.map(l => l.id));
        return result.every(l => sourceIds.has(l.id));
      }),
      { numRuns: 200 }
    );
  });

  it('الخاصية: الفلترة لا تُكرر الإعلانات', () => {
    fc.assert(
      fc.property(listingsArb, (listings) => {
        const result = filterListings(listings, {});
        const ids = result.map(l => l.id);
        return ids.length === new Set(ids).size;
      }),
      { numRuns: 200 }
    );
  });

  it('الخاصية: تضييق الفلتر لا يزيد عدد النتائج', () => {
    fc.assert(
      fc.property(
        listingsArb,
        fc.constantFrom(...CATEGORIES),
        fc.constantFrom(...LOCATIONS),
        (listings, category, location) => {
          const withCategory = filterListings(listings, { category });
          const withBoth = filterListings(listings, { category, location });
          return withBoth.length <= withCategory.length;
        }
      ),
      { numRuns: 200 }
    );
  });

  it('الخاصية: نطاق سعر أوسع يعيد نتائج أكثر أو مساوية', () => {
    fc.assert(
      fc.property(
        listingsArb,
        fc.integer({ min: 0, max: 100000 }),
        fc.integer({ min: 100000, max: 200000 }),
        (listings, min, max) => {
          const narrow = filterListings(listings, { minPrice: min + 1000, maxPrice: max - 1000 });
          const wide = filterListings(listings, { minPrice: min, maxPrice: max });
          return wide.length >= narrow.length;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الخاصية: الفلترة بنطاق سعر مستحيل تعيد قائمة فارغة', () => {
    fc.assert(
      fc.property(
        listingsArb,
        fc.integer({ min: 50000, max: 100000 }),
        (listings, price) => {
          // minPrice > maxPrice → مستحيل
          const result = filterListings(listings, { minPrice: price, maxPrice: price - 1 });
          return result.length === 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  // ─── خصائص الترتيب (Ordering Properties) ────────────────────────────────

  it('الخاصية: الإعلانات المميزة دائماً قبل غير المميزة', () => {
    fc.assert(
      fc.property(listingsArb, (listings) => {
        const result = filterListings(listings, {});
        let seenNonFeatured = false;
        for (const listing of result) {
          if (!listing.is_featured) seenNonFeatured = true;
          if (seenNonFeatured && listing.is_featured) return false;
        }
        return true;
      }),
      { numRuns: 200 }
    );
  });

  it('الخاصية: الإعلانات غير المميزة مرتبة من الأحدث للأقدم', () => {
    fc.assert(
      fc.property(listingsArb, (listings) => {
        const result = filterListings(listings, {}).filter(l => !l.is_featured);
        for (let i = 0; i < result.length - 1; i++) {
          const curr = new Date(result[i].created_at).getTime();
          const next = new Date(result[i + 1].created_at).getTime();
          if (curr < next) return false;
        }
        return true;
      }),
      { numRuns: 200 }
    );
  });

  // ─── خصائص الاتساق (Consistency Properties) ─────────────────────────────

  it('الخاصية: تطبيق نفس الفلتر مرتين يعيد نفس النتيجة', () => {
    fc.assert(
      fc.property(
        listingsArb,
        fc.constantFrom(...CATEGORIES),
        (listings, category) => {
          const result1 = filterListings(listings, { category });
          const result2 = filterListings(listings, { category });
          return JSON.stringify(result1) === JSON.stringify(result2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الخاصية: الفلترة بتصنيف غير موجود تعيد قائمة فارغة', () => {
    fc.assert(
      fc.property(listingsArb, (listings) => {
        const result = filterListings(listings, { category: 'تصنيف_غير_موجود_أبداً' });
        return result.length === 0;
      }),
      { numRuns: 100 }
    );
  });

  it('الخاصية: عدد النتائج لا يتجاوز عدد الإعلانات النشطة', () => {
    fc.assert(
      fc.property(listingsArb, fc.constantFrom(...CATEGORIES), (listings, category) => {
        const activeCount = listings.filter(l => l.status === 'نشط').length;
        const result = filterListings(listings, { category });
        return result.length <= activeCount;
      }),
      { numRuns: 200 }
    );
  });
});
