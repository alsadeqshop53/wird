import React, { useMemo, useState } from 'react';
import { Sparkles, Sprout, TreePalm, Trees } from 'lucide-react';
import {
  getJannahGardenRank,
  JANNAH_SEEDS,
  loadJannahGardenState,
  plantJannahSeed,
  saveJannahGardenState,
  type JannahGardenState,
  type JannahSeedId,
} from '../utils/signatureExpansionLogic';
import { formatDuaOrDhikrForShare } from '../utils/shareUtils';
import { formatArabicNumber } from '../utils/wirdLogic';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface JannahGardenCardProps {
  todayKey: string;
  hapticsEnabled?: boolean;
}

export const JannahGardenCard: React.FC<JannahGardenCardProps> = ({
  todayKey,
  hapticsEnabled = true,
}) => {
  const [garden, setGarden] = useState<JannahGardenState>(() =>
    loadJannahGardenState(todayKey)
  );
  const [lastPlanted, setLastPlanted] = useState<JannahSeedId | null>(null);

  const todayTotal =
    garden.todayCounts.palm +
    garden.todayCounts.tree +
    garden.todayCounts.treasure;
  const lifetimeTotal =
    garden.totalCounts.palm +
    garden.totalCounts.tree +
    garden.totalCounts.treasure;

  const rank = useMemo(
    () => getJannahGardenRank(lifetimeTotal),
    [lifetimeTotal]
  );

  // Visual slots (up to 7 palms, 6 trees, 9 golden stars) rendered softly on the horizon
  const visiblePalms = Math.min(7, garden.todayCounts.palm + (garden.totalCounts.palm > 0 ? 1 : 0));
  const visibleTrees = Math.min(6, garden.todayCounts.tree + (garden.totalCounts.tree > 0 ? 1 : 0));
  const visibleStars = Math.min(10, 3 + garden.todayCounts.treasure);

  const handlePlant = (seedId: JannahSeedId) => {
    const next = plantJannahSeed(garden, seedId, todayKey);
    setGarden(next);
    saveJannahGardenState(next);
    setLastPlanted(seedId);
    if (hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(14);
    }
  };

  const palmPositions = [52, 96, 146, 198, 250, 302, 348];
  const treePositions = [74, 122, 174, 224, 276, 326];
  const starPositions = [
    { x: 40, y: 24 },
    { x: 92, y: 16 },
    { x: 144, y: 28 },
    { x: 204, y: 14 },
    { x: 262, y: 24 },
    { x: 312, y: 17 },
    { x: 356, y: 30 },
    { x: 68, y: 38 },
    { x: 234, y: 34 },
    { x: 172, y: 20 },
  ];

  return (
    <section
      data-testid="jannah-garden-card"
      aria-label="غرس الجنة — بستان ذكرك اليومي"
      className="sanctuary-card overflow-hidden rounded-3xl p-4 sm:p-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#14533D]/10 text-[#14533D] dark:bg-[#D4AF37]/15 dark:text-[#E5C66F]">
            <Trees className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#16221E] sm:text-base dark:text-[#F3EFE6]">
              غَرس الجنة — بستان ذكرك
            </h2>
            <p className="text-[11px] text-[#5B6B65] dark:text-[#9EB0AA]">
              {rank.titleAr} · اليوم {formatArabicNumber(todayTotal)} · الإجمالي{' '}
              <span data-testid="jannah-lifetime-count">
                {formatArabicNumber(lifetimeTotal)}
              </span>
            </p>
          </div>
        </div>

        <WhatsAppShareButton
          variant="compact"
          label="مشاركة"
          ariaLabel="مشاركة فضل غرس الجنة على واتساب"
          text={formatDuaOrDhikrForShare({
            title: 'غَرس الجنة — شاركني الأجر اليوم',
            text: `غرستُ بفضل الله اليوم ${formatArabicNumber(todayTotal)} ذكرًا من غراس الجنة:\n• سبحان الله العظيم وبحمده (نخلة في الجنة)\n• سبحان الله والحمد لله ولا إله إلا الله والله أكبر\n• لا حول ولا قوة إلا بالله (كنز من كنوز الجنة)`,
            sourceOrVirtue: 'السنن الصحيحة',
          })}
        />
      </div>

      {/* Serene Living SVG Sanctuary Horizon */}
      <div className="relative mt-3.5 overflow-hidden rounded-2xl border border-[#14533D]/20 bg-gradient-to-b from-[#081915] via-[#0E2922] to-[#13382D] p-3 text-white shadow-inner">
        <svg
          viewBox="0 0 400 112"
          className="h-24 w-full sm:h-28"
          role="img"
          aria-label={`بستان ذكرك يضم ${formatArabicNumber(garden.todayCounts.palm)} نخلة و${formatArabicNumber(garden.todayCounts.tree)} شجرة و${formatArabicNumber(garden.todayCounts.treasure)} كنزًا اليوم`}
        >
          <defs>
            <radialGradient id="jannahMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F5DC8B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F5DC8B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="jannahHill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B4D3E" />
              <stop offset="100%" stopColor="#0C241D" />
            </linearGradient>
          </defs>

          {/* Soft Golden Crescent Moon Glow */}
          <circle cx="342" cy="28" r="24" fill="url(#jannahMoonGlow)" />
          <path
            d="M346 18 A10 10 0 1 0 346 38 A8 8 0 1 1 346 18 Z"
            fill="#F3D882"
          />

          {/* Radiant Stars (Treasures of Jannah) */}
          {starPositions.slice(0, visibleStars).map((s, idx) => (
            <circle
              key={`star-${idx}`}
              cx={s.x}
              cy={s.y}
              r={idx >= 3 ? 2.1 : 1.3}
              fill={idx >= 3 ? '#F6DE8A' : '#CFE6DD'}
              opacity={idx >= 3 ? 0.95 : 0.6}
            />
          ))}

          {/* Gentle Hills */}
          <path
            d="M0 95 Q100 72 205 88 T400 84 L400 112 L0 112 Z"
            fill="url(#jannahHill)"
          />

          {/* Planted Cypress Trees (SubhanAllah wal-Hamdulillah...) */}
          {treePositions.slice(0, visibleTrees).map((tx, idx) => (
            <g key={`tree-${idx}`} transform={`translate(${tx}, 84)`}>
              <rect x="-1.5" y="-6" width="3" height="10" rx="1" fill="#8C6D3F" />
              <ellipse cx="0" cy="-16" rx="7" ry="12" fill="#2E9E6B" opacity="0.92" />
              <ellipse cx="0" cy="-19" rx="4.5" ry="8" fill="#4AD295" opacity="0.55" />
            </g>
          ))}

          {/* Planted Golden Date Palms (SubhanAllah al-Azim wa bihamdihi) */}
          {palmPositions.slice(0, visiblePalms).map((px, idx) => (
            <g key={`palm-${idx}`} transform={`translate(${px}, 88)`}>
              <path
                d="M0 0 Q2 -16 0 -30"
                stroke="#C9A033"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M0 -30 Q-12 -36 -17 -26" stroke="#E8CB72" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M0 -30 Q-10 -41 -13 -37" stroke="#52D19A" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M0 -30 Q12 -36 17 -26" stroke="#E8CB72" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M0 -30 Q10 -41 13 -37" stroke="#52D19A" strokeWidth="2" fill="none" strokeLinecap="round" />
              <circle cx="0" cy="-30" r="2.2" fill="#F8E29B" />
            </g>
          ))}
        </svg>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-[#CFE2DA]">
          <span>
            <TreePalm className="inline-block h-3 w-3 align-[-1.5px]" aria-hidden="true" /> نخلات اليوم:{' '}
            <strong className="text-[#F5DC8B] tabular-nums">
              {formatArabicNumber(garden.todayCounts.palm)}
            </strong>
          </span>
          <span>
            <Sprout className="inline-block h-3 w-3 align-[-1.5px]" aria-hidden="true" /> غِراس اليوم:{' '}
            <strong className="text-[#6EE7B7] tabular-nums">
              {formatArabicNumber(garden.todayCounts.tree)}
            </strong>
          </span>
          <span>
            <Sparkles className="inline-block h-3 w-3 align-[-1.5px]" aria-hidden="true" /> كنوز اليوم:{' '}
            <strong className="text-[#F5DC8B] tabular-nums">
              {formatArabicNumber(garden.todayCounts.treasure)}
            </strong>
          </span>
        </div>
      </div>

      {/* 3 Interactive Sunnah Planting Buttons */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {JANNAH_SEEDS.map((seed) => {
          const count = garden.todayCounts[seed.id];
          const isRecent = lastPlanted === seed.id;
          return (
            <button
              key={seed.id}
              type="button"
              data-testid={`plant-seed-${seed.id}`}
              onClick={() => handlePlant(seed.id)}
              className={`group flex flex-col items-start justify-between rounded-2xl border p-3 text-right transition active:scale-[0.98] ${
                isRecent
                  ? 'border-[#C9A033] bg-[#C9A033]/10 dark:border-[#E5C66F] dark:bg-[#E5C66F]/12'
                  : 'border-[#E5DEC9] bg-[#FAF8F5] hover:border-[#14533D]/40 dark:border-white/10 dark:bg-[#0A1412]/70 dark:hover:border-[#E5C66F]/35'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#14533D] dark:text-[#E9CE78]">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{seed.labelAr}</span>
                </span>
                <span className="rounded-full bg-[#14533D]/10 px-2 py-0.5 text-[11px] font-extrabold text-[#14533D] tabular-nums dark:bg-[#E5C66F]/15 dark:text-[#F5DC8B]">
                  {formatArabicNumber(count)}
                </span>
              </div>
              <p className="font-quran mt-1.5 text-sm leading-relaxed font-semibold text-[#16221E] dark:text-[#F3EFE6]">
                {seed.dhikrAr}
              </p>
              <p className="mt-1 text-[10px] text-[#5B6B65] dark:text-[#9EB0AA]">
                {seed.rewardAr} · {seed.sourceAr}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
