import React, { useState } from 'react';
import { 
  UserPlus, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  Upload, 
  IdCard, 
  Smartphone,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

interface VerificationFlowProps {
  onComplete: (user?: any) => void;
  onCancel: () => void;
  initialStep?: 'register' | 'verify' | 'login';
}

export const VerificationFlow = ({ onComplete, onCancel, initialStep = 'register' }: VerificationFlowProps) => {
  const [step, setStep] = useState<'register' | 'login' | 'otp_verify' | 'verify' | 'success'>(initialStep);
  const [loading, setLoading] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    phone: '',
    gender: 'male',
    birthDate: '',
    role: ''
  });

  React.useEffect(() => {
    fetch('/api/roles')
      .then(res => res.json())
      .then(data => {
        setAvailableRoles(data);
        if (data.length > 0 && !formData.role) {
          setFormData(prev => ({ ...prev, role: data[0].name }));
        }
      })
      .catch(err => console.error('Failed to fetch roles:', err));
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: formData.role || 'طالب'
        })
      });
      if (!response.ok) throw new Error('فشل إنشاء الحساب');
      const newUser = await response.json();
      setFormData({ ...formData, id: newUser.id } as any);
      setStep('otp_verify');
      // For registration, we might still want to pass the user if we consider them logged in
      // but usually we wait for OTP. For now, let's keep it simple.
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.email, // This field now holds either email or username
          password: formData.password
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'فشل تسجيل الدخول');
      }
      
      onComplete(data);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate OTP verification
    setTimeout(() => {
      setLoading(false);
      setStep('verify');
    }, 1000);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/verifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: (formData as any).id,
          documentType: 'إقامة',
          documentUrl: '#'
        })
      });
      if (!response.ok) throw new Error('فشل إرسال طلب التوثيق');
      setStep('success');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'حدث خطأ ما');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-jisr-blue/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="bg-slate-50 p-8 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-jisr-orange rounded-xl flex items-center justify-center text-white shadow-lg shadow-jisr-orange/20">
              {step === 'register' || step === 'login' ? <UserPlus size={20} /> : <ShieldCheck size={20} />}
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">
                {step === 'register' ? 'إنشاء حساب جديد' : 
                 step === 'login' ? 'تسجيل الدخول' :
                 step === 'otp_verify' ? 'تأكيد ملكية الحساب' :
                 step === 'verify' ? 'توثيق الهوية' : 'تم التوثيق بنجاح'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {step === 'register' ? 'خطوتك الأولى للانضمام لمجتمع جسر' : 
                 step === 'login' ? 'أهلاً بك مجدداً في جسر' :
                 step === 'otp_verify' ? 'يرجى إدخال الرموز المرسلة لبريدك وهاتفك' :
                 step === 'verify' ? 'نحتاج للتأكد من هويتك لضمان سلامة المجتمع' : 'يمكنك الآن استخدام كافة ميزات المنصة'}
              </p>
            </div>
          </div>
          <button 
            onClick={onCancel}
            className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ArrowLeft size={20} className="rotate-180" />
          </button>
        </div>

        {/* Content */}
        <div className="p-10">
          {step === 'login' && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">اسم المستخدم أو البريد الإلكتروني</label>
                <input required type="text" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="أدخل اسم المستخدم أو البريد" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">كلمة المرور</label>
                <input required type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="••••••••" />
              </div>
              <div className="flex justify-between items-center px-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-jisr-orange focus:ring-jisr-orange" />
                  <span className="text-xs font-bold text-slate-500">تذكرني</span>
                </label>
                <button type="button" className="text-xs font-bold text-jisr-orange hover:underline">نسيت كلمة المرور؟</button>
              </div>
              <button 
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-jisr-blue text-white font-extrabold rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-jisr-blue/20 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>تسجيل الدخول</span>
                    <ArrowLeft size={20} />
                  </>
                )}
              </button>
              <div className="text-center pt-4">
                <p className="text-xs text-slate-400 font-bold">
                  ليس لديك حساب؟{' '}
                  <button type="button" onClick={() => setStep('register')} className="text-jisr-orange hover:underline">إنشاء حساب جديد</button>
                </p>
              </div>
            </form>
          )}

          {step === 'register' && (
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 mr-2">الاسم الأول</label>
                  <input required type="text" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="أحمد" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 mr-2">اسم العائلة</label>
                  <input required type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="محمد" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">اسم المستخدم</label>
                <input required type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="ahmed_123" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">البريد الإلكتروني</label>
                <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="example@jisr.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">كلمة المرور</label>
                <input required type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" placeholder="••••••••" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">رقم الهاتف التركي</label>
                <div className="relative">
                  <input required type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 pr-14 pl-6 font-mono focus:ring-2 focus:ring-jisr-orange/20 outline-none text-right" dir="ltr" placeholder="5xx xxx xxxx" />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">+90</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 mr-2">النوع</label>
                  <select 
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none appearance-none"
                  >
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 mr-2">الدور</label>
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none appearance-none"
                  >
                    {availableRoles.map(role => (
                      <option key={role.id} value={role.name}>{role.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-2">تاريخ الميلاد (اختياري)</label>
                <input 
                  type="date" 
                  value={formData.birthDate}
                  onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-jisr-orange/20 outline-none" 
                />
              </div>
              <button 
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-jisr-blue text-white font-extrabold rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-jisr-blue/20 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>التالي: تأكيد البيانات</span>
                    <ArrowLeft size={20} />
                  </>
                )}
              </button>
              <div className="text-center pt-4">
                <p className="text-xs text-slate-400 font-bold">
                  لديك حساب بالفعل؟{' '}
                  <button type="button" onClick={() => setStep('login')} className="text-jisr-orange hover:underline">تسجيل الدخول</button>
                </p>
              </div>
            </form>
          )}

          {step === 'otp_verify' && (
            <form onSubmit={handleOtpVerify} className="space-y-8">
              <div className="text-center space-y-2">
                <p className="text-sm text-slate-600">لقد أرسلنا رموز التأكيد إلى:</p>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-jisr-blue">{formData.email || 'example@jisr.com'}</span>
                  <span className="text-xs font-bold text-jisr-blue" dir="ltr">+90 {formData.phone || '5xx xxx xxxx'}</span>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 block text-center">كود تأكيد البريد الإلكتروني</label>
                  <div className="flex justify-center gap-2" dir="ltr">
                    {[1, 2, 3, 4].map((i) => (
                      <input key={i} type="text" maxLength={1} className="w-12 h-14 bg-slate-50 border-2 border-transparent rounded-xl text-center text-xl font-bold focus:border-jisr-orange focus:bg-white outline-none transition-all" />
                    ))}
                  </div>
                  <button type="button" className="text-[10px] font-bold text-jisr-orange hover:underline block mx-auto">إعادة إرسال للبريد</button>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 block text-center">كود تأكيد رقم الهاتف</label>
                  <div className="flex justify-center gap-2" dir="ltr">
                    {[1, 2, 3, 4].map((i) => (
                      <input key={i} type="text" maxLength={1} className="w-12 h-14 bg-slate-50 border-2 border-transparent rounded-xl text-center text-xl font-bold focus:border-jisr-orange focus:bg-white outline-none transition-all" />
                    ))}
                  </div>
                  <button type="button" className="text-[10px] font-bold text-jisr-orange hover:underline block mx-auto">إعادة إرسال للهاتف</button>
                </div>
              </div>

              <button 
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-jisr-blue text-white font-extrabold rounded-2xl hover:bg-slate-800 transition-all shadow-xl flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>تأكيد الرموز والمتابعة</span>
                    <ArrowLeft size={20} />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 'verify' && (
            <form onSubmit={handleVerify} className="space-y-8">
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3 text-amber-700">
                <AlertCircle className="shrink-0" size={20} />
                <p className="text-xs leading-relaxed font-medium">
                  لإضافة إعلانات أو أماكن في الدليل، يجب رفع صورة من بطاقة الحماية المؤقتة (الكملك) أو الإقامة لضمان مصداقية المحتوى.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="border-2 border-dashed border-slate-200 rounded-[2rem] p-8 text-center hover:border-jisr-orange hover:bg-orange-50/30 transition-all cursor-pointer group">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-jisr-orange group-hover:text-white transition-colors">
                    <IdCard size={32} />
                  </div>
                  <h4 className="font-bold text-slate-800">صورة الهوية / الإقامة</h4>
                  <p className="text-xs text-slate-400 mt-1">ارفع صورة واضحة للوجه الأمامي</p>
                  <div className="mt-4 flex items-center justify-center gap-2 text-jisr-orange font-bold text-sm">
                    <Upload size={16} />
                    <span>اختر ملف</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl">
                  <Smartphone className="text-slate-400" size={20} />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-700">تأكيد رقم الهاتف</p>
                    <p className="text-[10px] text-slate-400">سنرسل كود OTP للتحقق</p>
                  </div>
                  <button type="button" className="text-xs font-bold text-jisr-orange hover:underline">إرسال الكود</button>
                </div>
              </div>

              <button 
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-jisr-orange text-white font-extrabold rounded-2xl hover:bg-orange-600 transition-all shadow-xl shadow-jisr-orange/20 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>إرسال طلب التوثيق</span>
                    <ShieldCheck size={20} />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="text-center space-y-6 py-10">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 size={48} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold text-slate-800">تهانينا! تم التوثيق</h3>
                <p className="text-slate-400 max-w-xs mx-auto">
                  تم توثيق حسابك بنجاح. يمكنك الآن إضافة الإعلانات والأماكن في الدليل بكل سهولة.
                </p>
              </div>
              <button 
                onClick={onComplete}
                className="w-full py-5 bg-jisr-blue text-white font-extrabold rounded-2xl hover:bg-slate-800 transition-all shadow-xl"
              >
                استمرار
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
