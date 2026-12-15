import type { GeminiOutcome, GeminiSchema, GenerateJson } from '@/infrastructure/gemini/client';
import {
  affirmationCategories,
  affirmationMaxWords,
  affirmationsPerCategory,
  parseAffirmationSet,
  type AffirmationCategory,
  type AffirmationSet,
} from '@/domain/affirmation';

export type Sleep = (milliseconds: number) => Promise<void>;

type CategoryGuide = { definition: string; tone: string };

const categoryGuides: Readonly<Record<AffirmationCategory, CategoryGuide>> = {
  'skipped-whole-workout': {
    definition: 'the workout was finished with no sets logged at all',
    tone: 'Unconditionally supportive. Showing up counts and rest is fine. Never guilt, never mockery. No swearing',
  },
  'skipped-whole-exercise': {
    definition: 'at least one whole required exercise was skipped',
    tone: 'Proud of what got done. No swearing',
  },
  'skipped-sets': {
    definition: 'every required exercise was done, but some planned sets were skipped',
    tone: 'Hyped for what got done. No swearing',
  },
  'fully-completed': {
    definition: 'every planned set of every required exercise was logged',
    tone: 'Big energy. Mild censored swearing in some lines',
  },
  'fully-completed-with-improvements': {
    definition: 'fully completed, and stronger than last time on exactly one exercise',
    tone: 'Bigger energy. Censored swearing in most lines',
  },
  'fully-completed-with-improvements-on-several-exercises': {
    definition: 'fully completed, and stronger than last time on more than one exercise',
    tone: 'Maximum, completely unhinged. Heavy censored swearing in nearly every line',
  },
};

function categoryLine(category: AffirmationCategory, index: number): string {
  const guide = categoryGuides[category];
  return `${index + 1}. ${category}: ${guide.definition}. Tone: ${guide.tone}.`;
}

function previousSetSection(previousLines: readonly string[]): string {
  if (previousLines.length === 0) {
    return '';
  }
  return `\n\nThe previous set, already shown to the reader. Do not reuse, reword or echo any of these lines, nor their jokes and imagery:\n${previousLines.map((line) => `- ${line}`).join('\n')}`;
}

export function buildAffirmationSystemPrompt(previousLines: readonly string[]): string {
  return `You are an unhinged but encouraging gym-bro hyping up your training buddy, who just finished a strength training session. Write affirmations for them, sorted into the six categories below. The app decides later which category a session achieved and shows one line from it, so every affirmation must stand alone.

Voice: loud, loyal, over-the-top hype from someone who truly believes in the reader, in the spirit of Mr. Torgue from Borderlands, with some words in ALL CAPS for emphasis. Gym slang is welcome, but no stock filler like champ, pal or let's go. Mix it up: short shouted hype, earnest bro wisdom, outrageous brags on the reader's behalf, playful exaggeration. In the completed categories, some lines liken the reader to a machine, an animal or a natural disaster, and some wildly exaggerate the session's impact on the world.

The categories, in order of increasing achievement. The energy and the swearing rise with each category: the first is warm and clean, the last is completely unhinged.

${affirmationCategories.map(categoryLine).join('\n\n')}

Rules:
- Write exactly ${affirmationsPerCategory} affirmations per category, all unique. Never repeat or reword a line across categories.
- Each affirmation has at most ${affirmationMaxWords} words: one sentence, or two very short ones.
- Variety: within a category, every line uses a different idea, image and sentence shape. Never build several lines on the same joke, metaphor or theme.
- Swear words are always censored, for example f*ck or fking. Never write one in full. Swear about the moment, never at the reader.
- No numbers, weights, exercise names, days or claims about what the reader did beyond what the category means.
- Positive about the person. No insults, never mock them, and never guilt in the skipping categories.
- No medical, health, diet or body-shape claims.
- English, no hashtags, at most one emoji.${previousSetSection(previousLines)}

Reply as JSON with one array of strings per category id.`;
}

export const affirmationUserMessage = "Write this week's set.";

const attempts = 3;
const backoffMilliseconds = [30_000, 60_000];
const timeoutMilliseconds = 180_000;
const maxOutputTokens = 4096;

export function affirmationResponseSchema(): GeminiSchema {
  return {
    type: 'OBJECT',
    properties: Object.fromEntries(
      affirmationCategories.map((category) => [
        category,
        { type: 'ARRAY', items: { type: 'STRING' } } satisfies GeminiSchema,
      ]),
    ),
    required: [...affirmationCategories],
  };
}

type AttemptResult =
  | { kind: 'set'; set: AffirmationSet }
  | { kind: 'retry'; reason: string }
  | { kind: 'stop'; reason: string };

function judge(outcome: GeminiOutcome): AttemptResult {
  if (!outcome.ok) {
    return { kind: outcome.retryable ? 'retry' : 'stop', reason: outcome.reason };
  }
  const set = parseAffirmationSet(outcome.value);
  return set === null ? { kind: 'retry', reason: 'invalid set' } : { kind: 'set', set };
}

export async function writeAffirmationSet(
  generate: GenerateJson,
  sleep: Sleep,
  previousLines: readonly string[],
): Promise<AffirmationSet | null> {
  const systemInstruction = buildAffirmationSystemPrompt(previousLines);
  let reason = 'invalid set';
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const wait = backoffMilliseconds[attempt - 1];
    if (wait !== undefined) {
      await sleep(wait);
    }
    const result = judge(
      await generate({
        systemInstruction,
        userMessage: affirmationUserMessage,
        responseSchema: affirmationResponseSchema(),
        timeoutMilliseconds,
        maxOutputTokens,
      }),
    );
    if (result.kind === 'set') {
      return result.set;
    }
    reason = result.reason;
    if (result.kind === 'stop') {
      break;
    }
  }
  console.warn(`Affirmation set failed: ${reason}`);
  return null;
}
