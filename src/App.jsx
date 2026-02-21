import { useEffect, useState } from 'react';
import './index.css';

function App() {
  const [timings, setTimings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Salé');
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');

  // جلب مواقيت الصلاة من API
  useEffect(() => {
    const fetchPrayerTimes = async () => {
      try {
        setLoading(true);

        const today = new Date().toISOString().split('T')[0];
        const url = `https://api.aladhan.com/v1/timingsByCity/${today}?city=${city}&country=Morocco`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.code === 200) {
          setTimings(data.data.timings);
        } else {
          console.error('Error from API', data);
        }
      } catch (err) {
        console.error('Fetch error', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrayerTimes();
  }, [city]);

  // حساب الصلاة القادمة والوقت المتبقي
  useEffect(() => {
    if (!timings) return;

    const interval = setInterval(() => {
      const now = new Date();

      const prayerOrder = [
        { key: 'Fajr', name: 'الفجر' },
        { key: 'Dhuhr', name: 'الظهر' },
        { key: 'Asr', name: 'العصر' },
        { key: 'Maghrib', name: 'المغرب' },
        { key: 'Isha', name: 'العشاء' },
      ];

      let upcoming = null;

      for (const p of prayerOrder) {
        const [h, m] = timings[p.key].split(':').map(Number);
        const prayerTime = new Date();
        prayerTime.setHours(h, m, 0, 0);

        if (prayerTime > now) {
          upcoming = { ...p, time: prayerTime };
          break;
        }
      }

      // إذا تعدات جميع الصلوات، نخلي القادمة الفجر ديال غدا (بشكل بسيط)
      if (!upcoming) {
        const [h, m] = timings['Fajr'].split(':').map(Number);
        const prayerTime = new Date();
        prayerTime.setDate(prayerTime.getDate() + 1);
        prayerTime.setHours(h, m, 0, 0);
        upcoming = { key: 'Fajr', name: 'الفجر', time: prayerTime };
      }

      setNextPrayer(upcoming);

      const diff = upcoming.time - now;
      const totalSeconds = Math.max(0, Math.floor(diff / 1000));
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setTimeLeft(
        `${hours.toString().padStart(2, '0')} : ${minutes
          .toString()
          .padStart(2, '0')} : ${seconds.toString().padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [timings]);

  const prayers = timings
    ? [
        { key: 'Fajr', name: 'الفجر', color: '#38bdf8' },
        { key: 'Dhuhr', name: 'الظهر', color: '#facc15' },
        { key: 'Asr', name: 'العصر', color: '#4ade80' },
        { key: 'Maghrib', name: 'المغرب', color: '#fb923c' },
        { key: 'Isha', name: 'العشاء', color: '#a855f7' },
      ]
    : [];

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          maxWidth: '1000px',
          width: '100%',
          textAlign: 'center',
          background: 'rgba(255,255,255,0.08)',
          borderRadius: '24px',
          padding: '32px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.2)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* العنوان */}
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>🕌 مواقيت الصلاة</h1>

        {/* المدينة */}
        <p style={{ opacity: 0.9, marginBottom: '16px' }}>
          {city} - المغرب
        </p>

        {/* اختيار المدينة */}
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.5)',
            marginBottom: '24px',
            background: 'rgba(0,0,0,0.3)',
            color: 'white',
          }}
        >
          <option value="Salé">Salé</option>
          <option value="Rabat">Rabat</option>
          <option value="Casablanca">Casablanca</option>
          <option value="Marrakesh">Marrakesh</option>
          <option value="Fes">Fes</option>
          <option value="Tangier">Tangier</option>
        </select>

        {/* حالة التحميل */}
        {loading && <p>جاري جلب المواقيت...</p>}

        {/* العدّاد للصلاة القادمة */}
        {!loading && nextPrayer && (
          <div
            style={{
              marginBottom: '24px',
              padding: '12px 16px',
              borderRadius: '16px',
              background: 'rgba(0,0,0,0.35)',
              border: '1px solid rgba(255,255,255,0.25)',
            }}
          >
            <p style={{ marginBottom: '4px', fontSize: '18px' }}>
              الصلاة القادمة: <strong>{nextPrayer.name}</strong>
            </p>
            <p style={{ fontSize: '22px', fontWeight: 'bold' }}>{timeLeft}</p>
          </div>
        )}

        {/* الكروت ديال مواقيت الصلاة */}
        {!loading && timings && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '16px',
            }}
          >
            {prayers.map((p) => (
              <div
                key={p.key}
                style={{
                  padding: '16px',
                  borderRadius: '16px',
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
              >
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    marginBottom: '8px',
                    color: p.color,
                  }}
                >
                  {timings[p.key]}
                </div>
                <div style={{ fontSize: '18px' }}>{p.name}</div>
              </div>
            ))}
          </div>
        )}

        {!loading && !timings && (
          <p>وقع خطأ في جلب مواقيت الصلاة. حاول مرة أخرى.</p>
        )}
      </div>
    </div>
  );
}

export default App;
