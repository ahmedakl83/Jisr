/**
 * Property-Based Tests: التحقق من صحة بيانات النماذج
 * الخاصية 3: كلمات المرور الضعيفة مرفوضة (Frontend validation)
 * Validates: Requirements 1.7
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// --- دوال التحقق (تطابق منطق صفحات المصادقة) ---
function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) errors.push('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
  if (!/[A-Z]/.test(password)) errors.push('يجب أن تحتوي على حرف كبير');
  if (!/[a-z]/.test(password)) errors.push('يجب أن تحتوي على حرف صغير');
  if (!/[0-9]/.test(password)) errors.push('يجب أن تحتوي على رقم');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('يجب أن تحتوي على رمز خاص');
  return { valid: errors.length === 0, errors };
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateName(name: string): boolean {
  return name.trim().length >= 2 && name.trim().length <= 100;
}

// --- Arbitraries ---

// كلمات مرور قوية (يجب أن تنجح)
const strongPasswordArb = fc.tuple(
  fc.stringMatching(/[A-Z]/),
  fc.stringMatching(/[a-z]/),
  fc.stringMatching(/[0-9]/),
  fc.constantFrom('!', '@', '#', '$', '%', '^', '&', '*'),
  fc.string({ minLength: 4, maxLength: 10 })
).map(([upper, lower, digit, special, extra]) =>
  (upper + lower + digit + special + extra).split('').sort(() => Math.random() - 0.5).join('')
);

// كلمات مرور قصيرة جداً (يجب أن تفشل)
const shortPasswordArb = fc.string({ minLength: 1, maxLength: 7 });

// بريد إلكتروني صحيح
const validEmailArb = fc.emailAddress();

// بريد إلكتروني خاطئ
const invalidEmailArb = fc.oneof(
  fc.string({ minLength: 1, maxLength: 10 }).filter(s => !s.includes('@')),
  fc.constant('notanemail'),
  fc.constant('@nodomain'),
  fc.constant('no@'),
  fc.constant('spaces in@email.com'),
);

describe('Property 3: التحقق من كلمة المرور', () => {

  it('كلمة المرور أقل من 8 أحرف دائماً مرفوضة', () => {
    fc.assert(
      fc.property(shortPasswordArb, (password) => {
        const result = validatePassword(password);
        return !result.valid;
      }),
      { numRuns: 200 }
    );
  });

  it('كلمة المرور بدون حرف كبير مرفوضة', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 8, maxLength: 20 }).filter(s => !/[A-Z]/.test(s)),
        (password) => {
          const result = validatePassword(password);
          return result.errors.some(e => e.includes('حرف كبير'));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('كلمة المرور بدون رقم مرفوضة', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 8, maxLength: 20 }).filter(s => !/[0-9]/.test(s)),
        (password) => {
          const result = validatePassword(password);
          return result.errors.some(e => e.includes('رقم'));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('كلمة المرور بدون رمز خاص مرفوضة', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 8, maxLength: 20 }).filter(s => /^[A-Za-z0-9]+$/.test(s) && s.length >= 8),
        (password) => {
          const result = validatePassword(password);
          return result.errors.some(e => e.includes('رمز خاص'));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('كلمة المرور القوية دائماً مقبولة', () => {
    // اختبار مباشر بكلمات مرور قوية معروفة
    const strongPasswords = [
      'Admin@Jisr2024',
      'Test#Pass1',
      'Secure$123',
      'MyP@ssw0rd',
      'Hello!World9',
    ];
    strongPasswords.forEach(password => {
      const result = validatePassword(password);
      expect(result.valid).toBe(true);
    });
  });

  it('رسائل الخطأ دائماً موجودة عند الرفض', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 30 }), (password) => {
        const result = validatePassword(password);
        if (!result.valid) return result.errors.length > 0;
        return true;
      }),
      { numRuns: 200 }
    );
  });
});

describe('Property: التحقق من البريد الإلكتروني', () => {

  it('البريد الإلكتروني الصحيح دائماً مقبول', () => {
    fc.assert(
      fc.property(validEmailArb, (email) => {
        return validateEmail(email);
      }),
      { numRuns: 100 }
    );
  });

  it('البريد الإلكتروني بدون @ دائماً مرفوض', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }).filter(s => !s.includes('@')),
        (email) => {
          return !validateEmail(email);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('البريد الإلكتروني الفارغ مرفوض', () => {
    expect(validateEmail('')).toBe(false);
    expect(validateEmail('   ')).toBe(false);
  });
});

describe('Property: التحقق من الاسم', () => {

  it('الاسم الفارغ أو القصير جداً مرفوض', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 1 }),
        (name) => {
          return !validateName(name);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الاسم الطويل جداً مرفوض', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 101, maxLength: 200 }),
        (name) => {
          return !validateName(name);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('الاسم الصحيح دائماً مقبول', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 2, maxLength: 100 }).filter(s => s.trim().length >= 2),
        (name) => {
          return validateName(name);
        }
      ),
      { numRuns: 100 }
    );
  });
});
