import { useState } from 'react';
import api from '../../services/api';

interface SetupData {
  secret: string;
  qr_code_url: string;
}

export default function TwoFactorSetup({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState<'idle' | 'setup' | 'confirm' | 'done'>('idle');
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const startSetup = async () => {
    const { data } = await api.post<SetupData & { message: string }>('/2fa/setup');
    setSetupData(data);
    setStep('setup');
  };

  const confirmSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post<{ recovery_codes: string[] }>('/2fa/confirm', { code });
      setRecoveryCodes(data.recovery_codes);
      setStep('done');
    } catch (err: any) {
      setError(err.response?.data?.message || 'رمز غير صحيح');
    }
  };

  if (step === 'idle') {
    return (
      <button onClick={startSetup} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        تفعيل التحقق بخطوتين
      </button>
    );
  }

  if (step === 'setup' && setupData) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">امسح رمز QR بتطبيق المصادقة (Google Authenticator أو Authy)</p>
        <img src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(setupData.qr_code_url)}&size=200x200`} alt="QR Code" className="mx-auto" />
        <p className="text-xs text-gray-500 text-center">أو أدخل المفتاح يدوياً: <code className="bg-gray-100 px-1 rounded">{setupData.secret}</code></p>
        <form onSubmit={confirmSetup} className="space-y-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="أدخل رمز التحقق"
            maxLength={6}
            className="w-full border rounded-lg px-3 py-2 text-center tracking-widest"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
            تأكيد التفعيل
          </button>
        </form>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="space-y-4">
        <p className="text-green-600 font-medium">تم تفعيل التحقق بخطوتين بنجاح!</p>
        <p className="text-sm text-gray-600">احفظ هذه الرموز الاحتياطية في مكان آمن:</p>
        <div className="bg-gray-100 rounded-lg p-4 grid grid-cols-2 gap-2">
          {recoveryCodes.map((c) => (
            <code key={c} className="text-sm font-mono">{c}</code>
          ))}
        </div>
        <button onClick={onDone} className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
          تم
        </button>
      </div>
    );
  }

  return null;
}
