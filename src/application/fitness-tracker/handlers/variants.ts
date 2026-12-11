import 'server-only';
import type { FitnessRequestContext } from '../fitness-route';
import { fail, type Result, succeed } from '@/domain/result';
import {
  hasKey,
  type JsonBody,
  readJson,
  readNullableString,
  readString,
  respond,
  respondEmpty,
} from '../http';
import { addVariant, removeVariant, switchSlotVariant, updateVariant } from '../variants';

type VariantBody = { name: string; description?: string | null };

function readVariantBody(body: JsonBody): Result<VariantBody, 'invalid-body'> {
  const name = readString(body, 'name');
  if (!name.ok) {
    return name;
  }
  if (!hasKey(body, 'description')) {
    return succeed({ name: name.value });
  }
  const description = readNullableString(body, 'description');
  if (!description.ok) {
    return fail(description.error);
  }
  return succeed({ name: name.value, description: description.value });
}

export async function handleAddVariant({
  db,
  profileId,
  now,
  request,
  params,
}: FitnessRequestContext): Promise<Response> {
  const body = await readJson(request);
  if (!body.ok) {
    return respond(body);
  }
  const input = readVariantBody(body.value);
  if (!input.ok) {
    return respond(input);
  }
  return respond(await addVariant(db, profileId, params.id ?? '', input.value, now));
}

export async function handleUpdateVariant({
  db,
  profileId,
  request,
  params,
}: FitnessRequestContext): Promise<Response> {
  const body = await readJson(request);
  if (!body.ok) {
    return respond(body);
  }
  const input = readVariantBody(body.value);
  if (!input.ok) {
    return respond(input);
  }
  return respond(
    await updateVariant(db, profileId, params.id ?? '', params.variantId ?? '', input.value),
  );
}

export async function handleRemoveVariant({
  db,
  profileId,
  now,
  params,
}: FitnessRequestContext): Promise<Response> {
  return respond(await removeVariant(db, profileId, params.id ?? '', params.variantId ?? '', now));
}

export async function handleSwitchVariant({
  db,
  profileId,
  request,
  params,
}: FitnessRequestContext): Promise<Response> {
  const body = await readJson(request);
  if (!body.ok) {
    return respond(body);
  }
  const variantId = readString(body.value, 'variantId');
  if (!variantId.ok) {
    return respond(variantId);
  }
  return respondEmpty(
    await switchSlotVariant(db, profileId, params.id ?? '', params.slotId ?? '', {
      variantId: variantId.value,
    }),
  );
}
