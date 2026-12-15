import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import type { GeminiOutcome, GenerateJson } from '@/infrastructure/gemini/client';
import { affirmationCategories, type AffirmationCategory } from '@/domain/affirmation';
import {
  affirmationResponseSchema,
  buildAffirmationSystemPrompt,
  affirmationUserMessage,
  writeAffirmationSet,
  type Sleep,
} from './affirmation-writer';

function lines(category: AffirmationCategory, count = 7): string[] {
  return Array.from({ length: count }, (_, index) => `You are ${category} legend ${index}`);
}

function fullSet(count = 7): Record<AffirmationCategory, string[]> {
  return Object.fromEntries(
    affirmationCategories.map((category) => [category, lines(category, count)]),
  ) as Record<AffirmationCategory, string[]>;
}

function answer(value: unknown): GeminiOutcome {
  return { ok: true, value };
}

function toneLine(prompt: string, category: AffirmationCategory): string {
  return prompt.split('\n').find((line) => line.includes(`${category}:`)) ?? '';
}

function failure(reason: string, retryable: boolean): GeminiOutcome {
  return { ok: false, reason, retryable };
}

describe('affirmation request', () => {
  it('builds a response schema with a required string array for every category', () => {
    const schema = affirmationResponseSchema();

    expect(schema.type).toBe('OBJECT');
    expect(schema.required).toEqual([...affirmationCategories]);
    for (const category of affirmationCategories) {
      expect(schema.properties?.[category]).toEqual({ type: 'ARRAY', items: { type: 'STRING' } });
    }
  });

  it('names every category, the word budget and exactly 7 lines in the prompt', () => {
    const prompt = buildAffirmationSystemPrompt([]);

    for (const category of affirmationCategories) {
      expect(prompt).toContain(category);
    }
    expect(prompt).toContain('at most 15 words');
    expect(prompt).toContain('exactly 7');
  });

  it('speaks as a gym-bro and keeps no examples or cosmic voice', () => {
    const prompt = buildAffirmationSystemPrompt([]);

    expect(prompt).toContain('You are an unhinged but encouraging gym-bro');
    expect(prompt).toContain('in the spirit of Mr. Torgue from Borderlands');
    expect(prompt).toContain('some words in ALL CAPS for emphasis');
    expect(prompt).toContain('In the completed categories, some lines liken the reader');
    expect(prompt).not.toContain('Example:');
    expect(prompt).not.toContain('cosmic');
    expect(prompt).not.toContain('The examples set the voice');
  });

  it('keeps the skipping categories clean and escalates the swearing above them', () => {
    const prompt = buildAffirmationSystemPrompt([]);

    expect(toneLine(prompt, 'skipped-whole-workout')).toContain('No swearing');
    expect(toneLine(prompt, 'skipped-whole-exercise')).toContain('No swearing');
    expect(toneLine(prompt, 'skipped-sets')).toContain('No swearing');
    expect(toneLine(prompt, 'fully-completed')).toContain('Mild censored swearing in some lines');
    expect(toneLine(prompt, 'fully-completed-with-improvements')).toContain(
      'Censored swearing in most lines',
    );
    expect(toneLine(prompt, 'fully-completed-with-improvements-on-several-exercises')).toContain(
      'Heavy censored swearing in nearly every line',
    );
  });

  it('defines the improvement categories by how many exercises improved', () => {
    const prompt = buildAffirmationSystemPrompt([]);

    expect(toneLine(prompt, 'fully-completed-with-improvements')).toContain(
      'stronger than last time on exactly one exercise',
    );
    expect(toneLine(prompt, 'fully-completed-with-improvements-on-several-exercises')).toContain(
      'stronger than last time on more than one exercise',
    );
  });

  it('asks for censored swearing and varied lines', () => {
    const prompt = buildAffirmationSystemPrompt([]);

    expect(prompt).toContain('Swear words are always censored, for example f*ck or fking.');
    expect(prompt).toContain('Never write one in full.');
    expect(prompt).toContain('never at the reader');
    expect(prompt).toContain('every line uses a different idea, image and sentence shape');
  });

  it('leaves out the previous set when there is none', () => {
    expect(buildAffirmationSystemPrompt([])).not.toContain('The previous set');
  });

  it('lists every previous line verbatim, before the reply format', () => {
    const prompt = buildAffirmationSystemPrompt(['Old line one.', 'That was d*mn good.']);

    expect(prompt).toContain(
      'The previous set, already shown to the reader. Do not reuse, reword or echo any of these lines, nor their jokes and imagery:',
    );
    expect(prompt).toContain('\n- Old line one.\n- That was d*mn good.');
    expect(prompt.indexOf('The previous set')).toBeLessThan(prompt.indexOf('Reply as JSON'));
    expect(
      prompt.trimEnd().endsWith('Reply as JSON with one array of strings per category id.'),
    ).toBe(true);
  });
});

describe('writeAffirmationSet', () => {
  let warn: MockInstance<(...data: unknown[]) => void>;
  const sleep = vi.fn<Sleep>(() => Promise.resolve());

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    sleep.mockClear();
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('sends no session facts: the user message is the fixed instruction', async () => {
    const generate = vi.fn<GenerateJson>().mockResolvedValue(answer(fullSet()));

    await writeAffirmationSet(generate, sleep, ['Old line.']);

    expect(affirmationUserMessage).toBe("Write this week's set.");
    expect(generate.mock.calls[0]?.[0]).toMatchObject({
      systemInstruction: buildAffirmationSystemPrompt(['Old line.']),
      userMessage: affirmationUserMessage,
      responseSchema: affirmationResponseSchema(),
    });
  });

  it('sends a 180 s timeout and 4096 output tokens', async () => {
    const generate = vi.fn<GenerateJson>().mockResolvedValue(answer(fullSet()));

    await writeAffirmationSet(generate, sleep, []);

    expect(generate.mock.calls[0]?.[0]).toMatchObject({
      timeoutMilliseconds: 180_000,
      maxOutputTokens: 4096,
    });
  });

  it('returns the first valid set without retrying', async () => {
    const generate = vi.fn<GenerateJson>().mockResolvedValue(answer(fullSet()));

    expect(await writeAffirmationSet(generate, sleep, [])).toEqual(fullSet());
    expect(generate).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('retries a timeout and a 503, waiting 30 s and 60 s', async () => {
    const generate = vi
      .fn<GenerateJson>()
      .mockResolvedValueOnce(failure('timeout', true))
      .mockResolvedValueOnce(failure('status 503', true))
      .mockResolvedValueOnce(answer(fullSet()));

    expect(await writeAffirmationSet(generate, sleep, [])).toEqual(fullSet());
    expect(generate).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls).toEqual([[30_000], [60_000]]);
  });

  it('retries a 429', async () => {
    const generate = vi
      .fn<GenerateJson>()
      .mockResolvedValueOnce(failure('status 429', true))
      .mockResolvedValueOnce(answer(fullSet()));

    expect(await writeAffirmationSet(generate, sleep, [])).toEqual(fullSet());
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it('retries an incomplete set', async () => {
    const generate = vi
      .fn<GenerateJson>()
      .mockResolvedValueOnce(answer(fullSet(6)))
      .mockResolvedValueOnce(answer(fullSet()));

    expect(await writeAffirmationSet(generate, sleep, [])).toEqual(fullSet());
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it('does not retry a 400', async () => {
    const generate = vi.fn<GenerateJson>().mockResolvedValue(failure('status 400', false));

    expect(await writeAffirmationSet(generate, sleep, [])).toBeNull();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith('Affirmation set failed: status 400');
  });

  it('does not retry a blocked prompt', async () => {
    const generate = vi.fn<GenerateJson>().mockResolvedValue(failure('blocked', false));

    expect(await writeAffirmationSet(generate, sleep, [])).toBeNull();
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('gives up after 3 attempts', async () => {
    const generate = vi.fn<GenerateJson>().mockResolvedValue(answer(fullSet(3)));

    expect(await writeAffirmationSet(generate, sleep, [])).toBeNull();
    expect(generate).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledWith('Affirmation set failed: invalid set');
  });
});
