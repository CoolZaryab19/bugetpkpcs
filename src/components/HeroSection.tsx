import { useState } from 'react';
import { ArrowRight, Cpu } from 'lucide-react';
import { STORE_CONFIG, VALUE_PROPS } from '../data/catalog';
import { AppRoute, ROUTE_PATHS } from '../utils/routes';

interface HeroSectionProps {
  onNavigate: (route: AppRoute, sectionHash?: string) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="border-b border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline & Primary CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 tracking-wide mb-4">
              {STORE_CONFIG.cityRegion} <span aria-hidden="true">·</span> {STORE_CONFIG.domain}
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-950 dark:text-zinc-50 leading-[1.08] mb-5"
              style={{
                fontSize: 'clamp(2.1rem, 3.3vw, 3.25rem)',
                textWrap: 'balance',
              }}
            >
              Wholesale Gaming PCs &amp; Direct Drive Sim Gear, Built Without Markup.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-8">
              Sourced straight from Saddar &amp; Islamabad wholesale channels with zero showroom overhead,
              exact live market cost on RAM, official local warranties, and complimentary thermal stress
              testing on every custom rig.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href={ROUTE_PATHS.configurator}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('configurator');
                }}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                <span>Build Your PC</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={ROUTE_PATHS['sim-gear']}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('sim-gear');
                }}
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent hover:bg-slate-100 dark:hover:bg-zinc-900 text-slate-900 dark:text-zinc-100 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                Sim Racing Gear
              </a>
            </div>
          </div>

          {/* Right Column: Stretched Studio Hardware Showcase */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-zinc-900">
              {!heroImgFailed ? (
                <img
                  src={STORE_CONFIG.heroImageUrl}
                  alt={STORE_CONFIG.heroImageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                  <Cpu className="w-12 h-12 text-emerald-400 mb-3" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-zinc-100">
                    Custom Built in Islamabad &amp; Rawalpindi
                  </p>
                  <p className="text-sm text-zinc-400 mt-1">
                    Thermal stress-tested &amp; cable managed
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-zinc-200">
                  <span className="font-medium">
                    Free Assembly · Clean Cable Management · Windows Setup
                  </span>
                  <span className="font-mono tabular-nums text-emerald-400 font-medium">
                    0% RAM Markup
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Value Props Strip */}
        <div
          id="why-us"
          className="scroll-mt-20 mt-10 lg:mt-14 pt-8 border-t border-slate-200 dark:border-zinc-800/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          {VALUE_PROPS.map((prop, index) => (
            <div key={prop.title} className="space-y-1.5">
              <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                0{index + 1}.
              </p>
              <h2 className="font-display text-sm sm:text-base font-semibold text-slate-950 dark:text-zinc-100 leading-snug">
                {prop.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {prop.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
