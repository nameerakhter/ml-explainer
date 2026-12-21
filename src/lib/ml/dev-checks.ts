/**
 * Development-only numeric gradient checks. Lessons call `runDevChecks` at module load inside
 * `if (import.meta.env.DEV)`, so a wrong derivative shows up in the console during development
 * and costs nothing in production builds.
 */

export function runDevChecks(lesson: string, checks: Record<string, () => number>, tolerance = 1e-4) {
  for (const [name, check] of Object.entries(checks)) {
    const error = check()
    if (!(error <= tolerance)) {
      // eslint-disable-next-line no-console
      console.error(`[${lesson}] gradient check "${name}" failed: error ${error.toExponential(2)} > ${tolerance}`)
    }
  }
}
