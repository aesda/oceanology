import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Heart,
  MapPin,
  Share2,
  Sliders,
  XCircle,
} from 'lucide-react';
import { BirthProfile } from '../types/oceanology';
import { NatalChartResult } from '../engines/astronomyEngine';
import { VedicReport } from '../engines/vedicEngine';
import { PanchangReport } from '../engines/panchangEngine';
import { NumerologyReport } from '../engines/numerologyEngine';
import { CosmicSynthesisReport } from '../engines/synthesisEngine';
import { computePersonalRelocationReport } from '../engines/relocationEngine';
import { calculateAshtakootaMatch } from '../engines/vedicEngine';
import { evaluateActionConsequence, scanUpcomingBestWindows } from '../data/karmaAndMuhurtaCodex';
import {
  formatCityForLang,
  formatCountryForLang,
  formatDisplayDate,
  toNepaliDigits,
  trPlanet,
  trSign,
  useLanguage,
} from '../i18n/i18n';
import { StatusBadge } from './ui/DashboardPrimitives';
import { ShareableCosmicCardModal, ShareCardPayload } from './ShareableCosmicCard';

interface Props {
  profile: BirthProfile;
  partnerProfile: BirthProfile;
  natalChart: NatalChartResult;
  partnerChart: NatalChartResult;
  vedicReport: VedicReport;
  panchangReport: PanchangReport;
  numerologyReport: NumerologyReport;
  synthesisReport: CosmicSynthesisReport;
  onEditProfile: () => void;
  onOpenReport: () => void;
  onOpenLoveMatch: () => void;
  onOpenBestCities: () => void;
  onOpenBestDates: () => void;
  onOpenHoraiClock: () => void;
}

const HORAI_PLAIN_GUIDE: Record<
  string,
  { en: string; ne: string; doEn: string; doNe: string }
> = {
  Sun: {
    en: 'Leadership, bold talks & career visibility',
    ne: 'नेतृत्व, आत्मविश्वास र उच्च अधिकारीसँग संवाद',
    doEn: 'Pitch your ideas or speak up with confidence',
    doNe: 'आफ्नो विचार आत्मविश्वासका साथ राख्नुहोस्',
  },
  Moon: {
    en: 'Warm connections, family & creative flow',
    ne: 'परिवार, आत्मीय भेटघाट र सृजनात्मक कार्य',
    doEn: 'Check in with loved ones and trust your gut',
    doNe: 'आत्मीय व्यक्तिसँग संवाद गर्नुहोस् र मनको आवाज सुन्नुहोस्',
  },
  Mars: {
    en: 'High energy, tackling tough tasks & workouts',
    ne: 'उच्च ऊर्जा, बाँकी काम सक्ने र साहसिक पहल',
    doEn: 'Finish hard chores or pay off a nagging bill',
    doNe: 'बाँकी रहेको कठिन काम सक्नुहोस् वा ऋण तिर्नुहोस्',
  },
  Mercury: {
    en: 'Deals, studying, writing & smart money moves',
    ne: 'सम्झौता, अध्ययन, लेखन र व्यापारिक निर्णय',
    doEn: 'Send important emails, sign paperwork, or learn',
    doNe: 'महत्त्वपूर्ण इमेल, सम्झौता वा अध्ययन कार्य गर्नुहोस्',
  },
  Jupiter: {
    en: 'Big luck, growth, money & major life decisions',
    ne: 'सफलता, धन लाभ, शिक्षा र ठूला निर्णय',
    doEn: 'Start something meaningful or ask for a favor',
    doNe: 'नयाँ शुभ काम सुरु गर्नुहोस् वा ठूला निर्णय लिनुहोस्',
  },
  Venus: {
    en: 'Love, attraction, shopping & good vibes',
    ne: 'प्रेम, आकर्षण, सृजना र रमाइलो भेटघाट',
    doEn: 'Plan a date, buy something nice, or connect',
    doNe: 'प्रेम भेटघाट, कला वा रमाइलो सामाजिक समय बिताउनुहोस्',
  },
  Saturn: {
    en: 'Slow, steady focus & long-term planning',
    ne: 'धैर्य, अनुशासन र दीर्घकालीन योजना निर्माण',
    doEn: 'Organize your schedule and play the long game',
    doNe: 'योजना व्यवस्थित गर्नुहोस् र हतार नगरी काम गर्नुहोस्',
  },
};

export const DailyVibeHub: React.FC<Props> = ({
  profile,
  partnerProfile,
  natalChart,
  partnerChart,
  vedicReport,
  panchangReport,
  numerologyReport,
  synthesisReport,
  onEditProfile,
  onOpenReport,
  onOpenLoveMatch,
  onOpenBestCities,
  onOpenBestDates,
  onOpenHoraiClock,
}) => {
  const { lang, t } = useLanguage();
  const [shareOpen, setShareOpen] = useState(false);

  const fmtNum = (val: number | string) => (lang === 'ne' ? toNepaliDigits(val) : String(val));

  const sunPlanet = natalChart.planets.find((p) => p.id === 'Sun') || natalChart.planets[0];
  const moonPlanet = natalChart.planets.find((p) => p.id === 'Moon') || natalChart.planets[1];

  const todayActionEval = useMemo(() => {
    const now = new Date();
    return evaluateActionConsequence(
      'SIGN_CONTRACT',
      now,
      profile.location,
      moonPlanet.nakshatraIndex,
      moonPlanet.signIndex
    );
  }, [profile.location, moonPlanet.nakshatraIndex, moonPlanet.signIndex]);

  const bestUpcomingDay = useMemo(() => {
    const now = new Date();
    return scanUpcomingBestWindows(
      'SIGN_CONTRACT',
      now,
      profile.location,
      moonPlanet.nakshatraIndex,
      moonPlanet.signIndex,
      10
    )[0];
  }, [profile.location, moonPlanet.nakshatraIndex, moonPlanet.signIndex]);

  const reloc = useMemo(
    () => computePersonalRelocationReport(profile, natalChart, vedicReport, lang),
    [profile, natalChart, vedicReport, lang]
  );

  const loveMatch = useMemo(
    () => calculateAshtakootaMatch(natalChart, partnerChart),
    [natalChart, partnerChart]
  );

  // Blend today's timing + overall chart harmony into a crisp, relatable 0-100 daily vibe score
  const dailyScore = Math.min(
    96,
    Math.max(
      48,
      Math.round(todayActionEval.score * 0.65 + synthesisReport.overallResonanceScore * 0.35)
    )
  );

  const scoreTone: 'optimal' | 'favorable' | 'mixed' =
    dailyScore >= 75 ? 'optimal' : dailyScore >= 60 ? 'favorable' : 'mixed';

  const vibeBadge =
    dailyScore >= 75
      ? t('Green Light Day', 'अत्यन्त शुभ दिन')
      : dailyScore >= 60
      ? t('Steady & Good Day', 'सन्तुलित र राम्रो दिन')
      : t('Slow & Mindful Day', 'धैर्य राख्ने दिन');

  const horaiGuide =
    HORAI_PLAIN_GUIDE[panchangReport.activeHorai.lord] || HORAI_PLAIN_GUIDE.Jupiter;

  const dailyOneLiner =
    dailyScore >= 75
      ? t(
          'Strong day to act. Send the message or make the call you have been putting off.',
          'आज अघि बढ्ने राम्रो दिन छ। लामो समयदेखि रोकिएको मुख्य काम सुरु गर्नुहोस्।'
        )
      : dailyScore >= 60
      ? t(
          'Steady day. Pick one main priority, finish it cleanly, and skip side arguments.',
          'आज स्थिर प्रगतिको दिन छ। एउटा मुख्य काम छान्नुहोस् र अनावश्यक विवादबाट टाढा रहनुहोस्।'
        )
      : t(
          'Quiet day. Double-check details, rest early, and hold major risks for tomorrow.',
          'आज शान्त रहेर योजना बनाउने दिन हो। विवरण ध्यानले जाँच्नुहोस् र ठूला जोखिम भोलिका लागि राख्नुहोस्।'
        );

  const cityDisplay = formatCityForLang(profile.location.name, lang);
  const countryDisplay = formatCountryForLang(profile.location.country, lang);
  const bestWindow = panchangReport.nallaNeram[0]
    ? `${panchangReport.nallaNeram[0].startTime} – ${panchangReport.nallaNeram[0].endTime}`
    : synthesisReport.bestWindowToday;

  const doTodayList = [
    lang === 'ne' ? horaiGuide.doNe : horaiGuide.doEn,
    t(
      `Use your lucky window (${bestWindow}) for big calls`,
      `महत्त्वपूर्ण काम र संवाद शुभ समय (${bestWindow}) मा गर्नुहोस्`
    ),
    t(
      `Personal Year #${numerologyReport.personalYear.final}: focus on one clear step at a time`,
      `व्यक्तिगत वर्ष #${fmtNum(numerologyReport.personalYear.final)}: एक पटकमा एउटै स्पष्ट कदम चाल्नुहोस्`
    ),
  ];

  const rahuSlot = panchangReport.muhurats.find((m) =>
    m.name.toLowerCase().includes('rahu')
  );
  const lowWindowText = rahuSlot
    ? `${rahuSlot.startTime}–${rahuSlot.endTime}`
    : t('mid-afternoon low', 'कमजोर समय');

  const skipTodayList = [
    t(
      `Skip risky deals during your low hour (${lowWindowText})`,
      `कमजोर समय (${lowWindowText}) मा ठूला आर्थिक जोखिम नलिनुहोस्`
    ),
    t(
      'Don’t overthink texts or force impatient answers',
      'साना कुरामा शङ्का वा हतारको प्रतिक्रिया नदिनुहोस्'
    ),
    t(
      'Avoid lending money without clear terms today',
      'स्पष्ट सम्झौता बिना आज सापटी वा उधारो नदिनुहोस्'
    ),
  ];

  const bigThreePills =
    lang === 'ne'
      ? [
          `${trSign(sunPlanet.signName, 'ne')} सूर्य`,
          `${trSign(moonPlanet.signName, 'ne')} चन्द्र`,
          `${trSign(natalChart.ascendant.signName, 'ne')} लग्न`,
        ]
      : [
          `${sunPlanet.signName} Sun`,
          `${moonPlanet.signName} Moon`,
          `${natalChart.ascendant.signName} Rising`,
        ];

  const sharePayload: ShareCardPayload = {
    mode: 'DAILY_VIBE',
    title: `${profile.firstName} — ${t('Daily Chart', 'दैनिक फल')}`,
    subtitle: `${cityDisplay}, ${countryDisplay} • ${formatDisplayDate(panchangReport.dateStr, lang, false)}`,
    scoreLabel: vibeBadge,
    scoreValue: dailyScore,
    headline: dailyOneLiner,
    pills: bigThreePills,
    highlightLabel: t(
      `Top City in ${reloc.countryNameLabel}`,
      `${reloc.countryNameLabel} मा शीर्ष सहर`
    ),
    highlightValue: `${reloc.bestOverallInCountry.cityLabel} (${fmtNum(
      reloc.bestOverallInCountry.overallScore
    )}%) • ${t('Best Window', 'शुभ समय')}: ${bestWindow}`,
    footerTag: t(
      'oceanology.vercel.app',
      'oceanology.vercel.app'
    ),
    fileNameBase: `Oceanology_Day_${profile.firstName || 'Chart'}`,
  };

  const firstBestDate = bestUpcomingDay
    ? formatDisplayDate(bestUpcomingDay.dateStr, lang, false)
    : formatDisplayDate(panchangReport.dateStr, lang, false);

  return (
    <div className="max-w-[1040px] mx-auto space-y-6 pb-12">
      {/* ==================== 1. HERO: 10-SECOND DAILY ALMANAC CARD ==================== */}
      <section className="sc-hero-card relative overflow-hidden p-5 sm:p-8 space-y-6">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={scoreTone} label={vibeBadge} />
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {cityDisplay}, {countryDisplay} • {formatDisplayDate(panchangReport.dateStr, lang, false)}
              </span>
            </div>

            <h1 className="font-scSerif text-2xl sm:text-4xl font-normal text-[var(--text)] tracking-[-0.02em] leading-tight">
              {t(`Today for ${profile.firstName}`, `${profile.firstName} — आजको दैनिक फल`)}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {dailyOneLiner}
            </p>
          </div>

          {/* Clean Editorial Daily Score Ring */}
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-[var(--accent)]/60 bg-[var(--surface-muted)] flex flex-col items-center justify-center shrink-0">
              <span className="font-scSerif text-3xl sm:text-4xl font-semibold text-[var(--text)] tabular-nums leading-none">
                {fmtNum(dailyScore)}
                <span className="text-sm text-[var(--text-muted)]">%</span>
              </span>
              <span className="text-[11px] font-medium text-[var(--accent)] mt-1">
                {t('Daily Score', 'आजको अङ्क')}
              </span>
            </div>
          </div>
        </div>

        {/* Big 3 Identity Chips + Quick Action Buttons */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2">
            {bigThreePills.map((pill) => (
              <span
                key={pill}
                className="px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text)]"
              >
                {pill}
              </span>
            ))}
            <button
              type="button"
              onClick={onEditProfile}
              className="px-3 py-1 rounded-full bg-transparent hover:bg-[var(--bg-elevated)] border border-dashed border-[var(--border-strong)] text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1.5 transition"
            >
              <Sliders className="w-3 h-3" />
              <span>{t('Edit Birthday', 'जन्म मिति बदल्नुहोस्')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="open-share-vibe-card"
              onClick={() => setShareOpen(true)}
              className="btn-editorial-primary text-xs sm:text-sm px-4 py-2 inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              <span>{t('Share My Card', 'मेरो कार्ड सेयर')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenReport}
              className="btn-editorial-secondary text-xs sm:text-sm px-4 py-2 inline-flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4 text-[var(--accent)]" />
              <span>{t('Read My Story', 'मेरो पूर्ण रिपोर्ट')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ==================== 2. DO TODAY vs SKIP TODAY (CO-STAR STYLE CLARITY) ==================== */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="obs-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--sage)]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t('Best Things To Do Today', 'आज गर्न उत्तम कामहरू')}</span>
          </div>
          <ul className="space-y-2.5 text-sm text-[var(--text)]">
            {doTodayList.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)] mt-2 shrink-0" />
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="obs-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--amber)]">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>{t('What To Skip Today', 'आज टार्नुपर्ने कुराहरू')}</span>
          </div>
          <ul className="space-y-2.5 text-sm text-[var(--text)]">
            {skipTodayList.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--amber)] mt-2 shrink-0" />
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ==================== 3. YOUR RIGHT-NOW LUCKY HOUR STRIP ==================== */}
      <section className="obs-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-bg)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--accent)] shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--accent)]">
              <span>{t('Right Now in', 'अहिलेको समय —')} {cityDisplay}</span>
              <span>•</span>
              <span className="tabular-nums">
                {fmtNum(panchangReport.activeHorai.minutesRemaining)} {t('min left', 'मि. बाँकी')}
              </span>
            </div>
            <div className="text-sm sm:text-base font-bold text-[var(--text)] mt-0.5">
              {lang === 'ne' ? horaiGuide.ne : horaiGuide.en}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t('Peak lucky window today:', 'आजको सर्वोत्तम शुभ घण्टा:')}{' '}
              <strong className="text-[var(--text)] tabular-nums">{bestWindow}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenHoraiClock}
          className="btn-editorial-secondary text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0"
        >
          <span>{t('See 24h Schedule', '२४-घण्टा तालिका हेर्नुहोस्')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* ==================== 4. FOUR ONE-TAP LIFE ANSWERS ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Career & Life Chapter */}
        <button
          type="button"
          onClick={onOpenReport}
          className="obs-card p-5 text-left hover:border-[var(--accent)] transition group space-y-2.5 flex flex-col justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] uppercase tracking-wider">
                <Briefcase className="w-3.5 h-3.5" />
                {t('My Life & Career', 'मेरो जीवन र करियर')}
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition" />
            </div>
            <div className="text-lg font-bold text-[var(--text)]">
              {t(
                `${vedicReport.activeMahadasha.lord} Growth Season`,
                `${trPlanet(vedicReport.activeMahadasha.lord, 'ne')} उन्नति कालखण्ड`
              )}
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
              {t(
                'See your plain-English personality, money strengths, turning-point ages, and download your full PDF.',
                'आफ्नो सरल स्वभाव, धन-करियर सबल पक्ष, भाग्योदय उमेर र पूर्ण नेपाली PDF रिपोर्ट हेर्नुहोस्।'
              )}
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--accent)]">
            {t('Open Easy 2-Min Report →', 'सरल रिपोर्ट पढ्नुहोस् →')}
          </span>
        </button>

        {/* Love & Friend Match */}
        <button
          type="button"
          onClick={onOpenLoveMatch}
          className="obs-card p-5 text-left hover:border-[var(--accent)] transition group space-y-2.5 flex flex-col justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--crimson)] uppercase tracking-wider">
                <Heart className="w-3.5 h-3.5" />
                {t('Love & Friend Match', 'प्रेम र जोडी मिलान')}
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition" />
            </div>
            <div className="text-lg font-bold text-[var(--text)] tabular-nums">
              {profile.firstName} &amp; {partnerProfile.firstName} • {fmtNum(loveMatch.percentage)}%
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
              {t(
                'Enter anyone’s birthday to check compatibility, communication style, and save a shareable card.',
                'कुनै पनि व्यक्तिको जन्म मिति राखेर प्रेम, विवाह र संवाद मिलान स्कोर तुरुन्त जाँच्नुहोस्।'
              )}
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--crimson)]">
            {t('Check a Match →', 'जोडी मिलान जाँच्नुहोस् →')}
          </span>
        </button>

        {/* Best Cities in User's Country */}
        <button
          type="button"
          onClick={onOpenBestCities}
          className="obs-card p-5 text-left hover:border-[var(--accent)] transition group space-y-2.5 flex flex-col justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--sage)] uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" />
                {t(`Best Cities in ${reloc.countryNameLabel}`, `${reloc.countryNameLabel} का उत्तम सहर`)}
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition" />
            </div>
            <div className="text-lg font-bold text-[var(--text)] tabular-nums">
              #1 {reloc.bestOverallInCountry.cityLabel} ({fmtNum(reloc.bestOverallInCountry.overallScore)}%)
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
              {t(
                `Your current city (${reloc.currentLocation.cityLabel}) scores ${reloc.currentLocation.overallScore}%. Explore your luckiest cities for career, peace & love.`,
                `तपाईंको हालको सहर (${reloc.currentLocation.cityLabel}) को स्कोर ${fmtNum(reloc.currentLocation.overallScore)}% छ। करियर, शान्ति र प्रेमका शीर्ष सहर हेर्नुहोस्।`
              )}
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--sage)]">
            {t('Explore World Map →', 'विश्व नक्सा खोल्नुहोस् →')}
          </span>
        </button>

        {/* Should I Do It Today? / Best Dates */}
        <button
          type="button"
          onClick={onOpenBestDates}
          className="obs-card p-5 text-left hover:border-[var(--accent)] transition group space-y-2.5 flex flex-col justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                {t('Pick Your Best Date', 'शुभ मिति छान्नुहोस्')}
              </span>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition" />
            </div>
            <div className="text-lg font-bold text-[var(--text)]">
              {t(`Next Top Date: ${firstBestDate}`, `आगामी उत्तम मिति: ${firstBestDate}`)}
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
              {t(
                'Signing a contract, starting a job, buying gold, or planning travel? Get an instant Green Light or Wait verdict.',
                'सम्झौता, व्यापार, यात्रा वा विवाहको मिति छान्दै हुनुहुन्छ? आजको शुभ/अशुभ तुरुन्त जाँच्नुहोस्।'
              )}
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--accent)]">
            {t('Test 20 Life Decisions →', '२० जीवन निर्णय जाँच्नुहोस् →')}
          </span>
        </button>
      </section>

      <ShareableCosmicCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={sharePayload}
      />
    </div>
  );
};
