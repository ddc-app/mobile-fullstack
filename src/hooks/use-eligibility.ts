/**
 * Client-side mirror of the shadowing unlock rule: all nine Academy modules
 * complete AND the readiness assessment passed. (The future backend re-checks
 * this server-side on every application.)
 */
import { ACADEMY_MODULES, useAcademyProgress } from '@/constants/academy';
import { useAssessmentResult } from '@/constants/assessment';

export function useEligibility() {
  const { progress } = useAcademyProgress();
  const { result } = useAssessmentResult();
  const modules = ACADEMY_MODULES.filter((m) => !m.assessment);
  const modulesDone = modules.every((m) => progress[m.id]);
  const assessmentPassed = result?.passed ?? false;
  return { modulesDone, assessmentPassed, eligible: modulesDone && assessmentPassed };
}
