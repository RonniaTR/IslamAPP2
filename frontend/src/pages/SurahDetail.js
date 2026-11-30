import { useTx } from '../i18n';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Play, Pause, MoreVertical, BookOpen, Share2, Info } from 'lucide-react';
import { Typography } from '../components/ui/Typography';
import { quranData } from '../data/quranContent';
import { SURAHS } from '../data/surahData';
import { useAuth } from '../contexts/AuthContext';
import { HistoryService } from '../services/HistoryService';
import { fetchMeal, fetchTafsir, mealCredit } from '../services/mealService';
import { useLang } from '../contexts/LangContext';
import { useTheme } from '../contexts/ThemeContext';
import { alfa, karistir } from '../styles/renk';

export default function SurahDetail() {
  const tt = useTx();
  const { surahNumber } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lang } = useLang() || {};
  const { theme } = useTheme();
  const koyu = theme.isDark;
  const altin = koyu ? theme.gold : karistir(theme.gold, '#000000', 0.25);
  const yesil = koyu ? karistir(theme.primaryLight || theme.primary, '#FFFFFF', 0.35) : theme.primary;
  const [hata, setHata] = useState(false);
  const mealLang = lang === 'en' ? 'en' : 'tr';
  const [surah, setSurah] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [activeAyah, setActiveAyah] = useState(null);
  const [showTafsir, setShowTafsir] = useState({});

  const audioRef = useRef(null);

  useEffect(() => {
    const fetchSurahDetail = async () => {
      const localSurah = quranData.find(s => s.id === Number(surahNumber));

      try {
        // Meal QuranEnc'ten gelir (bkz. services/mealService.js, data/sources.json).
        // Meal alınamazsa sure yine açılır; meal satırı boş kalır, uydurma metin konmaz.
        const [arRes, audioRes, meal, tafsir] = await Promise.all([
          fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`),
          fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/ar.alafasy`),
          fetchMeal(surahNumber, mealLang).catch(() => null),
          // Tefsir: QuranEnc'teki Muhtasar Tefsir (Türkçe). Yapay zekâ üretimi değildir.
          fetchTafsir(surahNumber, 'tr').catch(() => null)
        ]);

        const arData = await arRes.json();
        const audioData = await audioRes.json();
        const mealByAya = new Map((meal?.ayahs || []).map(a => [a.aya, a]));
        const tafsirByAya = new Map((tafsir?.ayahs || []).map(a => [a.aya, a.text]));

        if (arData.data && audioData.data) {
          const verses = arData.data.ayahs.map((ayah, i) => {
            return {
              number: ayah.numberInSurah,
              arabic: ayah.text,
              // QuranEnc şartı: çeviri metni değiştirilmez, yerel metinle karıştırılmaz.
              turkish: mealByAya.get(ayah.numberInSurah)?.text || '',
              footnotes: mealByAya.get(ayah.numberInSurah)?.footnotes || '',
              // Yalnız kaynağı belli tefsir gösterilir; kaynak yoksa alan boş kalır ve düğme gizlenir.
              tafsir: tafsirByAya.get(ayah.numberInSurah) || '',
              audio_url: audioData.data.ayahs[i].audio
            };
          });
          
          setSurah({
            number: Number(surahNumber),
            name: SURAHS[Number(surahNumber) - 1]?.name || arData.data.englishName,
            arabicName: arData.data.name,
            translation: localSurah?.translation || arData.data.englishNameTranslation,
            revelationType: arData.data.revelationType === 'Meccan' ? 'Mekki' : 'Medeni',
            totalVerses: arData.data.numberOfAyahs,
            verses,
            reciter: 'Mishary Rashid Alafasy',
            mealCredit: meal ? mealCredit(meal.source, meal.version) : null,
            mealUrl: meal?.source?.url || null,
            tafsirCredit: tafsir ? mealCredit(tafsir.source, tafsir.version) : null,
            full_audio_url: `https://server8.mp3quran.net/afs/${String(surahNumber).padStart(3, '0')}.mp3`
          });
          
          // Fetch History to restore position
          const userId = user?.uid || 'anonymous';
          const history = await HistoryService.getRecentHistory(userId, 50);
          const surahHistory = history.find(h => h.contentId === Number(surahNumber) || h.contentId === String(surahNumber));
          if (surahHistory && surahHistory.currentPosition) {
            setActiveAyah(surahHistory.currentPosition);
            // Wait for render then scroll
            setTimeout(() => {
              const el = document.getElementById(`ayah-${surahHistory.currentPosition}`);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 500);
          }

          setLoading(false);
        }
      } catch (err) {
        console.error("AlQuran API failed", err);
        setHata(true);
        setLoading(false);
      }
    };

    fetchSurahDetail();
  }, [surahNumber, user, mealLang]);

  // Save progress whenever activeAyah changes
  useEffect(() => {
    if (surah && activeAyah) {
      // Ana ekrandaki "Son okunan sure" kartı ve Nur Yolu'nun "Kur'an oku" algılaması bunu okur.
      try {
        localStorage.setItem('quran_last', JSON.stringify({
          surah: surah.number, name: surah.name, ayah: activeAyah, total: surah.totalVerses, ts: Date.now(),
        }));
      } catch { /* kota */ }
      const userId = user?.uid || 'anonymous';
      const progressPercent = Math.round((activeAyah / surah.totalVerses) * 100);
      HistoryService.saveProgress(userId, {
        id: surah.number,
        type: 'quran',
        title: surah.name,
        slug: `quran/${surah.number}`,
        image: 'https://images.unsplash.com/photo-1609599006353-e629aaab31f5'
      }, progressPercent, activeAyah);
    }
  }, [activeAyah, surah, user]);

  useEffect(() => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.play().catch(e => console.log('Audio play error:', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [playing]);

  const togglePlay = () => setPlaying(!playing);

  const playAyah = (ayah) => {
    if (audioRef.current) {
      audioRef.current.src = ayah.audio_url;
      setActiveAyah(ayah.number);
      setPlaying(true);
      audioRef.current.play();
    }
  };

  const toggleTafsir = (ayahNum) => {
    setShowTafsir(prev => ({ ...prev, [ayahNum]: !prev[ayahNum] }));
  };

  if (loading || !surah) {
    return (
      <div style={{ minHeight: '100vh', background: theme.bg, color: theme.textPrimary, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
        {hata || (!loading && !surah) ? (
          <>
            <Typography variant="bodySmall" style={{ color: theme.textPrimary, fontWeight: 700, fontSize: 17 }}>{tt("Sure şu an açılamadı")}</Typography>
            <Typography variant="bodySmall" style={{ color: theme.textSecondary, maxWidth: 320 }}>{tt("Ayet ve meal için internet bağlantısı gerekiyor. Mushaf'ı cihazdaki sayfalarla açabilirsin.")}</Typography>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" onClick={() => window.location.reload()} style={{ height: 44, padding: '0 18px', borderRadius: 22, border: `1px solid ${theme.cardBorder}`, background: theme.surface, color: theme.textPrimary, fontWeight: 700 }}>{tt("Tekrar dene")}</button>
              <button type="button" onClick={() => navigate('/mushaf')} style={{ height: 44, padding: '0 18px', borderRadius: 22, border: 'none', background: theme.gold, color: '#1A1406', fontWeight: 700 }}>{tt("Mushaf'ı aç")}</button>
            </div>
          </>
        ) : (
          <Typography variant="bodySmall" style={{ color: altin, fontWeight: 700 }}>{tt("Sure yükleniyor…")}</Typography>
        )}
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: theme.bg, color: theme.textPrimary, position: 'relative', paddingBottom: '120px' }}>
      <audio 
        ref={audioRef} 
        src={surah.full_audio_url} 
        onEnded={() => setPlaying(false)}
      />

      {/* Header Bar */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: alfa(theme.bg, 0.94), backdropFilter: 'blur(10px)', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${theme.cardBorder}` }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: theme.textPrimary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ChevronLeft size={24} />
          <Typography variant="bodySmall" style={{ color: theme.textPrimary, fontWeight: 600 }}>{tt("Geri")}</Typography>
        </button>
        <Typography variant="bodySmall" style={{ color: theme.textPrimary, fontWeight: 700, fontSize: '18px' }}>
          {surah.name}
        </Typography>
        <button style={{ background: 'none', border: 'none', color: theme.textPrimary, cursor: 'pointer' }}>
          <MoreVertical size={24} />
        </button>
      </div>

      {/* Surah Banner */}
      <div style={{ padding: '24px' }}>
        <div style={{
          background: `linear-gradient(135deg, ${alfa(theme.gold, 0.18)} 0%, ${alfa(yesil, 0.08)} 100%)`,
          border: `1px solid ${alfa(theme.gold, 0.35)}`,
          borderRadius: '24px', padding: '32px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden'
        }}>
          
          <Typography variant="h2" style={{ color: theme.textPrimary, fontSize: '36px', fontFamily: "'Amiri', serif", marginBottom: '8px', position: 'relative', zIndex: 2 }}>
            {surah.arabicName}
          </Typography>
          <Typography variant="bodySmall" style={{ color: altin, fontWeight: 800, fontSize: '18px', letterSpacing: '1px', marginBottom: '8px', position: 'relative', zIndex: 2 }}>
            {surah.name.toLocaleUpperCase('tr')}
          </Typography>
          <div style={{ width: '60%', height: '1px', background: theme.cardBorder, margin: '16px auto', position: 'relative', zIndex: 2 }} />
          <Typography variant="caption" style={{ color: theme.textSecondary, fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', position: 'relative', zIndex: 2 }}>
            <span>{surah.revelationType}</span> • <span>{surah.totalVerses} {tt("Ayet")}</span>
          </Typography>

          <button 
            onClick={togglePlay}
            style={{
              marginTop: '24px', width: '64px', height: '64px', borderRadius: '50%',
              background: theme.gold, border: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 8px 24px ${alfa(theme.gold, 0.4)}`, cursor: 'pointer', position: 'relative', zIndex: 2
            }}
          >
            {playing && !activeAyah ? <Pause size={28} color="#000" /> : <Play size={28} color="#000" style={{ marginInlineStart: '4px' }} />}
          </button>
        </div>
      </div>

      {/* Bismillah */}
      {surah.number !== 1 && surah.number !== 9 && (
        <div style={{ textAlign: 'center', padding: '24px', marginBottom: '16px' }}>
          <Typography variant="h2" style={{ color: theme.textPrimary, fontSize: '28px', fontFamily: "'Amiri', serif" }}>
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </Typography>
        </div>
      )}

      {/* Verses List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '0 24px' }}>
        {surah.verses.map((ayah) => (
          <div key={ayah.number} id={`ayah-${ayah.number}`} style={{
            background: activeAyah === ayah.number ? alfa(theme.gold, 0.08) : theme.surface,
            border: activeAyah === ayah.number ? `1px solid ${alfa(theme.gold, 0.4)}` : `1px solid ${theme.cardBorder}`,
            borderRadius: '20px', padding: '20px', transition: 'all 0.3s'
          }}>
            {/* Top Bar for Ayah */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%', background: alfa(yesil, 0.12),
                border: `1px solid ${alfa(yesil, 0.35)}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: yesil, fontWeight: 800, fontSize: '13px'
              }}>
                {ayah.number}
              </div>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => toggleTafsir(ayah.number)} style={{ background: 'none', border: 'none', color: altin, cursor: 'pointer' }}>
                  <Info size={20} />
                </button>
                <button onClick={() => playAyah(ayah)} style={{ background: 'none', border: 'none', color: yesil, cursor: 'pointer' }}>
                  {activeAyah === ayah.number && playing ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <button style={{ background: 'none', border: 'none', color: theme.textSecondary, cursor: 'pointer' }}>
                  <Share2 size={20} />
                </button>
              </div>
            </div>

            {/* Arabic Text */}
            <div style={{ textAlign: 'right', marginBottom: '24px' }}>
              <Typography variant="h2" style={{ color: theme.textPrimary, fontSize: '32px', fontFamily: "'Amiri', serif", lineHeight: 1.8 }}>
                {ayah.arabic}
              </Typography>
            </div>

            {/* Translation */}
            <div>
              <Typography variant="bodySmall" style={{ color: theme.textPrimary, fontSize: '16px', fontFamily: 'var(--font-okuma)', lineHeight: 1.6 }}>
                {ayah.turkish}
              </Typography>
              {ayah.footnotes ? (
                <Typography variant="bodySmall" style={{ color: theme.textSecondary, fontSize: '12px', lineHeight: 1.5, marginTop: '6px', whiteSpace: 'pre-line' }}>
                  {ayah.footnotes}
                </Typography>
              ) : null}
            </div>

            {/* Tafsir Expandable */}
            {showTafsir[ayah.number] && ayah.tafsir && (
              <div style={{
                marginTop: '16px', padding: '16px', background: alfa(theme.gold, 0.06), borderRadius: '12px',
                borderInlineStart: `4px solid ${theme.gold}`
              }}>
                <Typography variant="caption" style={{ color: altin, fontWeight: 700, marginBottom: '8px', display: 'block' }}>{tt("TEFSİR")}</Typography>
                <Typography variant="bodySmall" style={{ color: theme.textSecondary, fontSize: '14px', lineHeight: 1.6 }}>
                  {ayah.tafsir}
                </Typography>
                {surah.tafsirCredit && (
                  <Typography variant="caption" style={{ color: theme.textSecondary, fontSize: '10px', marginTop: '8px', display: 'block' }}>
                    {surah.tafsirCredit}
                  </Typography>
                )}
              </div>
            )}
          </div>
        ))}
        {/* QuranEnc yeniden yayın şartı: yayıncı, kaynak ve sürüm açıkça gösterilir. */}
        {surah.mealCredit && (
          <a href={surah.mealUrl} target="_blank" rel="noopener noreferrer"
            style={{ display: 'block', textAlign: 'center', color: theme.textSecondary, fontSize: '11px', padding: '8px 0 24px', textDecoration: 'none' }}>
            {tt("Meal:")} {surah.mealCredit}
          </a>
        )}
      </div>
    </div>
  );
}
