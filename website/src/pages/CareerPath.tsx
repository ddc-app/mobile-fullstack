import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { PublicFooter, PublicHeader } from '../components/PublicNav';
import { Btn } from '../components/ui';
import { CAREER_PATHS, careerPathById } from '../lib/careerPaths';

function Section({ label, tone, children }: { label: string; tone: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-gray-100 py-8 first:border-t-0 first:pt-0 dark:border-slate-800">
      <p className={`mb-3 text-xs font-extrabold tracking-widest uppercase ${tone}`}>{label}</p>
      {children}
    </div>
  );
}

/** One clip, or a carousel — chevrons overlaid on the video switch clips.
 *  key on the src so the <video> element actually reloads when swapped. */
function DayInTheLife({ videos, title, tone }: { videos: string[]; title: string; tone: string }) {
  const [i, setI] = useState(0);
  const arrow =
    'absolute top-1/2 -translate-y-1/2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70';
  return (
    <div>
      <div className="relative">
        <video
          key={videos[i]}
          src={videos[i]}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full rounded-2xl border border-black/5 bg-black object-contain dark:border-white/5"
        />
        {i > 0 && (
          <button type="button" aria-label="Previous video" onClick={() => setI(i - 1)} className={`${arrow} left-3`}>
            <ChevronLeft size={22} />
          </button>
        )}
        {i < videos.length - 1 && (
          <button type="button" aria-label="Next video" onClick={() => setI(i + 1)} className={`${arrow} right-3`}>
            <ChevronRight size={22} />
          </button>
        )}
      </div>
      <p className={`mt-3 text-sm font-bold ${tone}`}>{title}</p>
    </div>
  );
}

export function CareerPath() {
  const { id } = useParams();
  const path = careerPathById(id);
  const others = CAREER_PATHS.filter((p) => p.id !== path.id);

  return (
    <div className="bg-white dark:bg-slate-950">
      <PublicHeader minimal />

      {/* Hero, tinted with the path's color */}
      <section className={`${path.bg} border-b border-black/5 dark:border-white/5`}>
        <div className="mx-auto max-w-2xl px-6 py-14">
          <Link
            to="/#paths"
            className="text-sm font-semibold text-gray-500 underline decoration-gray-300 decoration-2 underline-offset-4 transition-colors hover:text-gray-900 dark:text-slate-400 dark:decoration-slate-700 dark:hover:text-white"
          >
            All paths
          </Link>

          <div className="mt-6 flex items-center gap-4">
            <img src={path.image} alt="" className="h-14 w-14 shrink-0" />
            <div>
              <p className={`text-xs font-extrabold tracking-widest uppercase ${path.text}`}>Career Path</p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl dark:text-white">
                {path.name}
              </h1>
            </div>
          </div>
          <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-slate-300">{path.tagline}</p>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-6 py-10">
        {path.videos.length > 0 ? (
          <DayInTheLife
            videos={path.videos}
            title={`A Day in the Life: ${path.shortName}`}
            tone={path.text}
          />
        ) : (
          /* Video placeholder, branded to the path — kept until content lands. */
          <div
            className={`group flex aspect-video w-full cursor-default flex-col items-center justify-center gap-3 rounded-2xl ${path.bg} border border-black/5 dark:border-white/5`}
          >
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full text-white shadow-md transition-transform duration-200 group-hover:scale-105 ${path.solid}`}
            >
              <Play size={22} className="ml-0.5" fill="currentColor" />
            </span>
            <p className={`text-sm font-bold ${path.text}`}>A Day in the Life: {path.shortName}</p>
            <p className="text-xs font-medium text-gray-400 dark:text-slate-500">Video coming soon</p>
          </div>
        )}

        {path.subPaths ? (
          /* A path covering two role families (RN and NP) splits into one
             fully-headed block per family, each with its own sections. */
          path.subPaths.map((sub) => (
            <div
              key={sub.title}
              className="border-t border-gray-100 pt-6 pb-2 first:border-t-0 first:pt-0 dark:border-slate-800"
            >
              <h2 className="font-display mb-4 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                {sub.title}
              </h2>
              <Section label="Overview" tone={path.text}>
                <p className="leading-relaxed text-gray-700 dark:text-slate-300">{sub.summary}</p>
              </Section>
              <Section label="A Day in the Life" tone={path.text}>
                <ul className="flex flex-col gap-2.5">
                  {sub.dayInLife.map((line) => (
                    <li key={line} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                      <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${path.solid}`} />
                      {line}
                    </li>
                  ))}
                </ul>
              </Section>
              <Section label="Path to Get There" tone={path.text}>
                <p className="leading-relaxed text-gray-700 dark:text-slate-300">{sub.education}</p>
              </Section>
            </div>
          ))
        ) : (
          <>
            <Section label="Overview" tone={path.text}>
              <p className="leading-relaxed text-gray-700 dark:text-slate-300">{path.summary}</p>
            </Section>

            <Section label="A Day in the Life" tone={path.text}>
              <ul className="flex flex-col gap-2.5">
                {path.dayInLife.map((line) => (
                  <li key={line} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-slate-300">
                    <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${path.solid}`} />
                    {line}
                  </li>
                ))}
              </ul>
            </Section>

            <Section label="Path to Get There" tone={path.text}>
              <p className="leading-relaxed text-gray-700 dark:text-slate-300">{path.education}</p>
            </Section>
          </>
        )}

        <Section label="Roles You Might Explore" tone={path.text}>
          <div className="flex flex-wrap gap-2">
            {path.roles.map((r) => (
              <span
                key={r}
                className={`rounded-full px-3 py-1 text-xs font-bold ${path.bg} ${path.text}`}
              >
                {r}
              </span>
            ))}
          </div>
        </Section>

        <Section label="Skills You'll Build" tone={path.text}>
          <div className="flex flex-wrap gap-2">
            {path.skills.map((s) => (
              <span
                key={s}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {s}
              </span>
            ))}
          </div>
        </Section>

        <div className="flex flex-wrap gap-3 pt-2">
          <Btn label="Start this path" to="/signup" />
          <Btn label="Talk to the AI Advisor" to="/login" variant="secondary" />
        </div>

        <div className="mt-14 border-t border-gray-100 pt-8 dark:border-slate-800">
          <p className="mb-4 text-xs font-extrabold tracking-widest text-gray-400 uppercase dark:text-slate-500">
            Other paths
          </p>
          <div className="flex flex-wrap gap-2.5">
            {others.map((p) => {
              const OtherIcon = p.icon;
              return (
                <Link
                  key={p.id}
                  to={`/careers/${p.id}`}
                  className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-sm font-semibold text-gray-700 transition-transform hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <OtherIcon size={15} className={p.text} />
                  {p.shortName}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
