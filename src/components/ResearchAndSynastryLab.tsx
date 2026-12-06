import React, { useState } from 'react';
import { HeartHandshake, Sparkles, Compass, Search, Share2 } from 'lucide-react';
import { NatalChartResult, searchEphemerisEvents } from '../engines/astronomyEngine';
import { calculateAshtakootaMatch } from '../engines/vedicEngine';
import { BirthProfile } from '../types/oceanology';
import { NatalWheelSvg } from './NatalWheelSvg';
import { GlobalLocationPicker } from './GlobalLocationPicker';
import {
  EmptyStateCard,
  KpiStatCard,
  SegmentedTabs,
  StatusBadge,
  WorkspacePageHeader,
} from './ui/DashboardPrimitives';
import { ShareableCosmicCardModal, ShareCardPayload } from './ShareableCosmicCard';
import { toNepaliDigits, trNakshatra, trPlanet, trSign, useLanguage } from '../i18n/i18n';

interface Props {
  primaryProfile: BirthProfile;
  primaryChart: NatalChartResult;
  partnerProfile: BirthProfile;
  partnerChart: NatalChartResult;
  onPartnerChange: (updated: BirthProfile) => void;
}

type SynastrySubView = 'SIMPLE_MATCH' | 'SYNASTRY_MILAN' | 'EPHEMERIS_SEARCH';

export const ResearchAndSynastryLab: React.FC<Props> = ({
  primaryProfile,
  primaryChart,
  partnerProfile,
  partnerChart,
  onPartnerChange,
}) => {
  const { lang, t } = useLanguage();
  const [subView, setSubView] = useState<SynastrySubView>('SIMPLE_MATCH');
  const [searchYear, setSearchYear] = useState(new Date().getFullYear());
  const [filterPlanet, setFilterPlanet] = useState('ALL');
  const [shareOpen, setShareOpen] = useState(false);

  const matchReport = calculateAshtakootaMatch(primaryChart, partnerChart);
  const ephemerisHits = searchEphemerisEvents(searchYear, filterPlanet);

  const moonA = primaryChart.planets.find((p) => p.id === 'Moon') || primaryChart.planets[0];
  const moonB = partnerChart.planets.find((p) => p.id === 'Moon') || partnerChart.planets[0];
  const fmtNum = (val: number | string) => (lang === 'ne' ? toNepaliDigits(val) : String(val));
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const partnerDateIso = `${String(partnerProfile.year).padStart(4, '0')}-${pad2(
    partnerProfile.month
  )}-${pad2(partnerProfile.day)}`;

  const simpleVerdictLabel =
    matchReport.totalPoints >= 25
      ? t('Strong Natural Match', 'अत्यन्त उत्तम मिलान')
      : matchReport.totalPoints >= 18
      ? t('Good & Compatible Match', 'राम्रो र अनुकूल मिलान')
      : t('Growth & Patience Match', 'धैर्य र समझदारी आवश्यक');

  const matchSharePayload: ShareCardPayload = {
    mode: 'LOVE_MATCH',
    title: `${primaryProfile.firstName} × ${partnerProfile.firstName}`,
    subtitle: t('Cosmic Love & Chemistry Match', 'प्रेम तथा दाम्पत्य मिलान स्कोर'),
    scoreLabel: simpleVerdictLabel,
    scoreValue: matchReport.percentage,
    headline:
      lang === 'ne'
        ? matchReport.dashakootaPoruthams.coupleChemistry.venusMarsHarmonyNe.slice(0, 125)
        : matchReport.dashakootaPoruthams.coupleChemistry.venusMarsHarmonyEn.slice(0, 125),
    pills: [
      `${fmtNum(matchReport.totalPoints)} / ${fmtNum(36)} ${t('Pts', 'गुण')}`,
      `${trSign(moonA.signName, lang)} ↔ ${trSign(moonB.signName, lang)}`,
      matchReport.manglikStatus.toLowerCase().includes('balanced')
        ? t('Balanced Mars', 'सन्तुलित मङ्गल')
        : t('Passionate Spark', 'तीव्र ऊर्जा'),
    ],
    highlightLabel: t('Best Communication Habit', 'स्वस्थ संवादको सूत्र'),
    highlightValue:
      lang === 'ne'
        ? matchReport.dashakootaPoruthams.coupleChemistry.conflictRepairRuleNe.slice(0, 68)
        : matchReport.dashakootaPoruthams.coupleChemistry.conflictRepairRuleEn.slice(0, 68),
    footerTag: t(
      'Check your love match free at oceanology.vercel.app',
      'आफ्नो प्रेम मिलान निःशुल्क जाँच्नुहोस् • oceanology.vercel.app'
    ),
    fileNameBase: `Oceanology_Match_${primaryProfile.firstName}_${partnerProfile.firstName}`,
  };

  return (
    <div className="space-y-6">
      {/* ==================== CLEAN HEADER & SUB-VIEW SWITCHER ==================== */}
      <WorkspacePageHeader
        title={t('Love & Friend Match', 'प्रेम, विवाह र जोडी मिलान')}
        subtitle={t(
          'Enter anyone’s birthday to see instant chemistry, communication tips, and a shareable match card.',
          'कुनै पनि व्यक्तिको जन्म मिति राखेर प्रेम, विवाह र संवाद मिलान स्कोर सरल भाषामा तुरुन्त हेर्नुहोस्।'
        )}
        actions={
          <SegmentedTabs
            ariaLabel="Compatibility view mode"
            value={subView}
            onChange={setSubView}
            items={[
              {
                id: 'SIMPLE_MATCH',
                label: t('Simple Match', 'सरल मिलान'),
              },
              {
                id: 'SYNASTRY_MILAN',
                label: t('Deep 36-Guna & Chart', 'विस्तृत ३६ गुण र चार्ट'),
              },
              {
                id: 'EPHEMERIS_SEARCH',
                label: t('Sky Aspects', 'ग्रह दृष्टि'),
                count: ephemerisHits.length,
              },
            ]}
          />
        }
      />

      {/* ==================== SUB-VIEW 0: SIMPLE CONSUMER LOVE MATCH (DEFAULT) ==================== */}
      {subView === 'SIMPLE_MATCH' && (
        <div className="space-y-6">
          {/* Quick Partner Editor (Clean Native Date Picker!) */}
          <div className="obs-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-[var(--text)]">
                {t('Who are you matching with?', 'तपाईं कसको साथ मिलान जाँच्दै हुनुहुन्छ?')}
              </div>
              <button
                type="button"
                data-testid="open-share-match-card"
                onClick={() => setShareOpen(true)}
                className="btn-editorial-primary text-xs px-3.5 py-1.5 inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{t('Share Match Card', 'मिलान कार्ड सेयर')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[var(--text-secondary)] block mb-1 font-medium">
                  {t('Their name', 'उहाँको नाम')}
                </label>
                <input
                  type="text"
                  value={partnerProfile.firstName}
                  onChange={(e) =>
                    onPartnerChange({ ...partnerProfile, firstName: e.target.value })
                  }
                  className="w-full obs-input"
                />
              </div>
              <div>
                <label className="text-[var(--text-secondary)] block mb-1 font-medium">
                  {t('Their birthday', 'उहाँको जन्म मिति')}
                </label>
                <input
                  type="date"
                  value={partnerDateIso}
                  onChange={(e) => {
                    const [yr, mo, dy] = e.target.value.split('-').map((n) => parseInt(n, 10));
                    if (yr && mo && dy) {
                      onPartnerChange({ ...partnerProfile, year: yr, month: mo, day: dy });
                    }
                  }}
                  className="w-full obs-input tabular-nums"
                />
              </div>
            </div>

            <GlobalLocationPicker
              label={t('Their birth city (optional)', 'उहाँको जन्म सहर')}
              value={partnerProfile.location}
              onChange={(loc) => onPartnerChange({ ...partnerProfile, location: loc })}
            />
          </div>

          {/* Big Clear Match Score Hero Card */}
          <div className="sc-hero-card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left max-w-2xl">
              <StatusBadge
                tone={
                  matchReport.totalPoints >= 25
                    ? 'optimal'
                    : matchReport.totalPoints >= 18
                    ? 'favorable'
                    : 'mixed'
                }
                label={simpleVerdictLabel}
              />
              <h2 className="font-scDisplay text-2xl sm:text-3xl font-bold text-[var(--text)]">
                {primaryProfile.firstName} &amp; {partnerProfile.firstName}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {lang === 'ne'
                  ? matchReport.dashakootaPoruthams.coupleChemistry.venusMarsHarmonyNe
                  : matchReport.dashakootaPoruthams.coupleChemistry.venusMarsHarmonyEn}
              </p>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <div className="w-28 h-28 rounded-full border-2 border-[#EC4899] bg-[var(--surface)]/85 shadow-[0_0_32px_rgba(236,72,153,0.28)] flex flex-col items-center justify-center">
                <span className="font-scDisplay text-3xl font-bold text-[var(--text)] tabular-nums">
                  {fmtNum(matchReport.percentage)}%
                </span>
                <span className="text-[11px] font-semibold text-[#EC4899] tabular-nums">
                  {fmtNum(matchReport.totalPoints)} / {fmtNum(36)} {t('pts', 'गुण')}
                </span>
              </div>
            </div>
          </div>

          {/* 2 Simple Plain-Language Takeaway Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="obs-card p-5 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
                {t('How to Keep Things Smooth', 'सम्बन्ध सुमधुर राख्ने सूत्र')}
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {lang === 'ne'
                  ? matchReport.dashakootaPoruthams.coupleChemistry.conflictRepairRuleNe
                  : matchReport.dashakootaPoruthams.coupleChemistry.conflictRepairRuleEn}
              </p>
            </div>

            <div className="obs-card p-5 space-y-2 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  {t('Want the Deep Traditional Breakdown?', 'विस्तृत ३६ गुण र कुण्डली हेर्ने?')}
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {t(
                    'View the full 8-Koota Vedic table, Mars (Manglik) check, 10-Porutham safeguards, and side-by-side sky wheel.',
                    'सम्पूूर्ण ८-कूट ३६ गुण तालिका, माङ्गलिक परीक्षण, दशकूट र द्वि-चक्र कुण्डली हेर्नुहोस्।'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubView('SYNASTRY_MILAN')}
                className="btn-editorial-secondary text-xs self-start mt-2"
              >
                {t('Open Full 36-Guna Breakdown →', 'विस्तृत ३६ गुण तालिका खोल्नुहोस् →')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUB-VIEW 1: SYNASTRY & 36-GUNA MILAN ==================== */}
      {subView === 'SYNASTRY_MILAN' && (
        <div className="space-y-6">
          {/* Row 1: 4 Contextual KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiStatCard
              label={t('Ashtakoota Guna Score', 'अष्टकूट गुण मिलान अंक')}
              value={`${matchReport.totalPoints} / 36`}
              subvalue={`${matchReport.percentage}%`}
              benchmarkText={t('18+ pts classical threshold', '१८+ अंक शास्त्रीय न्यूनतम')}
              status={{
                tone:
                  matchReport.totalPoints >= 25
                    ? 'optimal'
                    : matchReport.totalPoints >= 18
                    ? 'favorable'
                    : 'mixed',
                label:
                  matchReport.totalPoints >= 25
                    ? t('Strong Match', 'उत्तम मिलान')
                    : matchReport.totalPoints >= 18
                    ? t('Compatible', 'शुभ मिलान')
                    : t('Review Remedies', 'परिहार हेर्नुहोस्'),
              }}
              icon={<HeartHandshake className="w-4 h-4" />}
            />

            <KpiStatCard
              label={t('Match Verdict', 'मिलान निष्कर्ष')}
              value={
                lang === 'ne'
                  ? matchReport.totalPoints >= 25
                    ? 'उत्तम मिलान'
                    : matchReport.totalPoints >= 18
                    ? 'मध्यम / शुभ'
                    : 'विचारणीय'
                  : matchReport.verdict.split('(')[0].trim()
              }
              benchmarkText={`${primaryProfile.firstName} & ${partnerProfile.firstName}`}
              status={{ tone: 'info', label: t('8 Kootas', '८ कूट') }}
              icon={<Sparkles className="w-4 h-4" />}
            />

            <KpiStatCard
              label={t('Kuja / Manglik Balance', 'माङ्गलिक / कुज सन्तुलन')}
              value={
                lang === 'ne'
                  ? matchReport.manglikStatus.toLowerCase().includes('balanced')
                    ? 'कुज सन्तुलित'
                    : 'माङ्गलिक परिहार जाँच'
                  : matchReport.manglikStatus.split('(')[0].trim()
              }
              benchmarkText={t('Mars 1/2/4/7/8/12 check', 'मङ्गल १/२/४/७/८/१२ जाँच')}
              status={{
                tone: matchReport.manglikStatus.toLowerCase().includes('balanced')
                  ? 'optimal'
                  : 'mixed',
                label: t('Dosha Check', 'दोष परीक्षण'),
              }}
              icon={<Compass className="w-4 h-4" />}
            />

            <KpiStatCard
              label={t('Moon Nakshatra Pair', 'जन्म नक्षत्र जोडी')}
              value={trNakshatra(moonA.nakshatraName, lang)}
              subvalue={`↔ ${trNakshatra(moonB.nakshatraName, lang)}`}
              benchmarkText={`${trSign(moonA.signName, lang)} ↔ ${trSign(moonB.signName, lang)}`}
              status={{ tone: 'neutral', label: t('Janma Stars', 'जन्म तारा') }}
            />
          </div>

          {/* Partner Birth Profile Control Card */}
          <div className="obs-card p-5 space-y-4">
            <div className="text-xs font-bold text-[var(--text)]">
              {t(
                `Partner Birth Profile (${partnerProfile.firstName})`,
                `जोडी / साझेदारको जन्म विवरण (${partnerProfile.firstName})`
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-[var(--text-secondary)] block mb-1 font-medium">
                  {t('Partner first name', 'जोडीको नाम')}
                </label>
                <input
                  type="text"
                  value={partnerProfile.firstName}
                  onChange={(e) =>
                    onPartnerChange({ ...partnerProfile, firstName: e.target.value })
                  }
                  className="w-full obs-input"
                />
              </div>
              <div>
                <label className="text-[var(--text-secondary)] block mb-1 font-medium">
                  {t('Birth year', 'जन्म वर्ष (इ.सं.)')}
                </label>
                <input
                  type="number"
                  value={partnerProfile.year}
                  onChange={(e) =>
                    onPartnerChange({
                      ...partnerProfile,
                      year: parseInt(e.target.value, 10) || 1995,
                    })
                  }
                  className="w-full obs-input font-mono"
                />
              </div>
              <div>
                <label className="text-[var(--text-secondary)] block mb-1 font-medium">
                  {t('Birth month (1–12)', 'जन्म महिना (१–१२)')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={partnerProfile.month}
                  onChange={(e) =>
                    onPartnerChange({
                      ...partnerProfile,
                      month: Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)),
                    })
                  }
                  className="w-full obs-input font-mono"
                />
              </div>
              <div>
                <label className="text-[var(--text-secondary)] block mb-1 font-medium">
                  {t('Birth day (1–31)', 'जन्म गते/तारेख (१–३१)')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={partnerProfile.day}
                  onChange={(e) =>
                    onPartnerChange({
                      ...partnerProfile,
                      day: Math.min(31, Math.max(1, parseInt(e.target.value, 10) || 1)),
                    })
                  }
                  className="w-full obs-input font-mono"
                />
              </div>
            </div>

            <GlobalLocationPicker
              label={t('Partner birth city (Nepal & global)', 'जोडीको जन्म सहर (नेपाल तथा विश्व)')}
              value={partnerProfile.location}
              onChange={(loc) => onPartnerChange({ ...partnerProfile, location: loc })}
            />
          </div>

          {/* Bi-Wheel + 8-Koota Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 obs-card p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text)]">
                  {t(
                    `Bi-Wheel Synastry (${primaryProfile.firstName} Outer • ${partnerProfile.firstName} Inner)`,
                    `द्वि-चक्र तुलना (${primaryProfile.firstName} बाह्य • ${partnerProfile.firstName} आन्तरिक)`
                  )}
                </span>
                <StatusBadge tone="info" label={t('Ecliptic Overlay', 'ग्रह तुलना')} />
              </div>
              <NatalWheelSvg chart={primaryChart} partnerChart={partnerChart} showBiWheel={true} />
            </div>

            <div className="lg:col-span-6 obs-card p-5 space-y-3">
              <h2 className="text-base font-bold text-[var(--text)]">
                {t('8-Koota Ashtakoota Breakdown', 'अष्टकूट ८-कूट विस्तृत तालिका')}
              </h2>
              <div className="space-y-2.5">
                {matchReport.kootas.map((k) => {
                  const ratio = k.maxPoints > 0 ? k.scoredPoints / k.maxPoints : 1;
                  return (
                    <div key={k.name} className="obs-panel p-3.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-[var(--text)]">
                            {k.name} ({k.sanskrit})
                          </span>{' '}
                          <span className="text-[var(--text-muted)]">— {k.domain}</span>
                        </div>
                        <StatusBadge
                          tone={ratio >= 0.7 ? 'optimal' : ratio >= 0.4 ? 'mixed' : 'avoid'}
                          label={`${k.scoredPoints} / ${k.maxPoints} pts`}
                        />
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        {primaryProfile.firstName}: <strong>{k.personAValue}</strong> •{' '}
                        {partnerProfile.firstName}: <strong>{k.personBValue}</strong>
                      </div>
                      <p className="text-[var(--text-muted)] leading-relaxed">{k.summary}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Extended Dashakoota 10-Porutham Safeguards & Venus-Mars Couple Chemistry */}
          <div className="obs-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">
                  {t(
                    'Extended Dashakoota 10-Porutham Safeguards & Couple Communication Blueprint',
                    'दशकूट १०-पोरुथम परीक्षण र शुक्र–मङ्गल दाम्पत्य संवाद सूत्र'
                  )}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {t(
                    'Classical South & North Indian longevity, Rajju, and Vedha checks paired with practical Venus–Mars relationship psychology (Muhurta Chintamani & Prasna Marga).',
                    'मुहूर्त चिन्तामणि र प्रश्नमार्गका महेन्द्र, स्त्री-दीर्घ, रज्जु र वेध परीक्षण तथा व्यावहारिक दाम्पत्य संवाद मार्गदर्शन।'
                  )}
                </p>
              </div>
              <StatusBadge
                tone="optimal"
                label={t('Dashakoota + Synastry', 'दशकूट + ग्रह सामञ्जस्य')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                {
                  key: 'mahendra',
                  title: t('Mahendra Porutham', 'महेन्द्र पोरुथम'),
                  tone: (matchReport.dashakootaPoruthams.mahendra.passed
                    ? 'optimal'
                    : 'mixed') as 'optimal' | 'mixed',
                  badge: matchReport.dashakootaPoruthams.mahendra.passed
                    ? t('Auspicious', 'शुभ')
                    : t('Neutral', 'मध्यम'),
                  summary:
                    lang === 'ne'
                      ? matchReport.dashakootaPoruthams.mahendra.summaryNe
                      : matchReport.dashakootaPoruthams.mahendra.summaryEn,
                },
                {
                  key: 'streeDeergha',
                  title: t('Stree Deergha', 'स्त्री-दीर्घ समृद्धि'),
                  tone: (matchReport.dashakootaPoruthams.streeDeergha.passed
                    ? 'optimal'
                    : 'mixed') as 'optimal' | 'mixed',
                  badge: matchReport.dashakootaPoruthams.streeDeergha.passed
                    ? t('Strong Span', 'प्रबल')
                    : t('Moderate', 'सन्तुलित'),
                  summary:
                    lang === 'ne'
                      ? matchReport.dashakootaPoruthams.streeDeergha.summaryNe
                      : matchReport.dashakootaPoruthams.streeDeergha.summaryEn,
                },
                {
                  key: 'rajju',
                  title: t('Rajju 5-Zone Check', 'रज्जु ५-क्षेत्र परीक्षण'),
                  tone: (!matchReport.dashakootaPoruthams.rajju.hasConflict
                    ? 'optimal'
                    : 'mixed') as 'optimal' | 'mixed',
                  badge: !matchReport.dashakootaPoruthams.rajju.hasConflict
                    ? t('Clear Zones', 'दोषमुक्त')
                    : t('Same Zone', 'ध्यान दिनुपर्ने'),
                  summary:
                    lang === 'ne'
                      ? matchReport.dashakootaPoruthams.rajju.summaryNe
                      : matchReport.dashakootaPoruthams.rajju.summaryEn,
                },
                {
                  key: 'vedha',
                  title: t('Nakshatra Vedha', 'नक्षत्र वेध परीक्षण'),
                  tone: (!matchReport.dashakootaPoruthams.vedha.hasVedha
                    ? 'optimal'
                    : 'mixed') as 'optimal' | 'mixed',
                  badge: !matchReport.dashakootaPoruthams.vedha.hasVedha
                    ? t('Unobstructed', 'वेधमुक्त')
                    : t('Active Friction', 'वेध सचेतता'),
                  summary:
                    lang === 'ne'
                      ? matchReport.dashakootaPoruthams.vedha.summaryNe
                      : matchReport.dashakootaPoruthams.vedha.summaryEn,
                },
              ].map((por) => (
                <div key={por.key} className="obs-panel p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--text)]">{por.title}</span>
                    <StatusBadge tone={por.tone} label={por.badge} />
                  </div>
                  <p className="text-[var(--text-secondary)] leading-relaxed">{por.summary}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-sm">
              <div className="obs-panel p-4 space-y-1.5">
                <div className="font-bold text-[var(--text)]">
                  {t(
                    'Venus & Mars Affection Chemistry',
                    'शुक्र र मङ्गल प्रेम तथा आकर्षण सामञ्जस्य'
                  )}
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {lang === 'ne'
                    ? matchReport.dashakootaPoruthams.coupleChemistry.venusMarsHarmonyNe
                    : matchReport.dashakootaPoruthams.coupleChemistry.venusMarsHarmonyEn}
                </p>
              </div>

              <div className="obs-panel p-4 space-y-1.5">
                <div className="font-bold text-[var(--text)]">
                  {t(
                    'Conflict-Repair & Shared Communication Rule',
                    'मतभेद समाधान र स्वस्थ संवाद नियम'
                  )}
                </div>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {lang === 'ne'
                    ? matchReport.dashakootaPoruthams.coupleChemistry.conflictRepairRuleNe
                    : matchReport.dashakootaPoruthams.coupleChemistry.conflictRepairRuleEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUB-VIEW 2: EPHEMERIS ASPECT SEARCH ENGINE ==================== */}
      {subView === 'EPHEMERIS_SEARCH' && (
        <div className="obs-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--accent)]" />
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">
                  {t('Planetary Aspect & Ingress Finder', 'वार्षिक ग्रह दृष्टि र राशि परिवर्तन खोजी')}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {t(
                    'Scan exact geocentric planetary aspects across any calendar year',
                    'कुनै पनि वर्षका सटीक भू-केन्द्रित ग्रह दृष्टिहरू खोज्नुहोस्'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label htmlFor="eph-year-input" className="text-[var(--text-secondary)] font-medium">
                {t('Year:', 'वर्ष:')}
              </label>
              <input
                id="eph-year-input"
                type="number"
                value={searchYear}
                onChange={(e) => setSearchYear(parseInt(e.target.value, 10) || 2026)}
                className="w-24 obs-input font-mono"
              />
              <select
                aria-label="Filter planet"
                value={filterPlanet}
                onChange={(e) => setFilterPlanet(e.target.value)}
                className="obs-input"
              >
                <option value="ALL">{t('All Major Planets', 'सबै प्रमुख ग्रह')}</option>
                <option value="Sun">{t('Sun Aspects', 'सूर्य दृष्टि')}</option>
                <option value="Venus">{t('Venus Aspects', 'शुक्र दृष्टि')}</option>
                <option value="Mars">{t('Mars Aspects', 'मङ्गल दृष्टि')}</option>
                <option value="Jupiter">{t('Jupiter Aspects', 'बृहस्पति दृष्टि')}</option>
                <option value="Saturn">{t('Saturn Aspects', 'शनि दृष्टि')}</option>
              </select>
            </div>
          </div>

          {ephemerisHits.length === 0 ? (
            <EmptyStateCard
              title={t('No aspects matched this filter', 'कुनै दृष्टि भेटिएन')}
              description={t(
                'Try selecting All Major Planets or testing a nearby calendar year.',
                'सबै प्रमुख ग्रह वा अर्को वर्ष छान्नुहोस्।'
              )}
              actionLabel={t('Reset filter', 'रिसेट')}
              onAction={() => {
                setFilterPlanet('ALL');
                setSearchYear(new Date().getFullYear());
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {ephemerisHits.map((hit, i) => (
                <div
                  key={i}
                  className="obs-panel p-3.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-[var(--text)]">
                      {trPlanet(hit.planetA, lang)}{' '}
                      <span className="text-[var(--accent)]">{hit.aspectSymbol}</span>{' '}
                      {trPlanet(hit.planetB, lang)}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {hit.aspectName} • {trSign(hit.signName, lang)} ({hit.exactDegree})
                    </div>
                  </div>
                  <span className="font-mono text-xs bg-[var(--surface)] border border-[var(--border)] px-2 py-1 rounded text-[var(--text)]">
                    {hit.dateStr}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ShareableCosmicCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={matchSharePayload}
      />
    </div>
  );
};
