import { FunctionModel, FunctionParams } from '@/lib/models/functions';
import { ParamsEnum, ReturnTypesEnum } from '@/components/functions/zod';

/** A row of the parameter forms. */
export type ParamRow = {
  required?: boolean;
  isArray?: boolean;
  params: { name: string; type: ParamsEnum };
};
export type ReturnRow = { name: string; type: ReturnTypesEnum };

type HttpForm = {
  bodyParams?: ParamRow[];
  queryParams?: ParamRow[];
  urlParams?: ParamRow[];
  returnTypes?: ReturnRow;
};

const typeNames = Object.fromEntries(
  Object.entries(ParamsEnum).map(([name, value]) => [value, name])
) as Record<string, string>;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The row of a stored parameter, undefined if the form cannot show it completely. */
function toRow(name: string, definition: unknown): ParamRow | undefined {
  const full = isObject(definition) ? definition : { type: definition };
  const { type, required, ...others } = full;
  const isArray = Array.isArray(type) && type.length === 1;
  const formType = ParamsEnum[(isArray ? type[0] : type) as never];
  if (!formType || Object.keys(others).length > 0) return undefined;
  return {
    required: required === true,
    isArray,
    params: { name, type: formType },
  };
}

/** Older versions of this panel stored the rows of the form as they are. */
export function toParamRows(
  stored?: FunctionParams | ParamRow[]
): ParamRow[] | undefined {
  if (!stored) return undefined;
  if (Array.isArray(stored)) return stored;
  return Object.entries(stored).flatMap(
    ([name, definition]) => toRow(name, definition) ?? []
  );
}

function toParams(
  rows: ParamRow[] = [],
  stored?: FunctionParams | ParamRow[],
  alwaysRequired = false
): FunctionParams | undefined {
  const params: FunctionParams = {};
  if (stored && !Array.isArray(stored)) {
    for (const [name, definition] of Object.entries(stored)) {
      if (!toRow(name, definition)) params[name] = definition;
    }
  }
  for (const { params: param, isArray, required } of rows) {
    const type = typeNames[param.type];
    params[param.name] = {
      type: isArray ? [type] : type,
      required: alwaysRequired || required === true,
    };
  }
  return Object.keys(params).length > 0 ? params : undefined;
}

/** The parameters in the form the server expects; keeps what the form does not show. */
export function toInputParams(
  method: string,
  http: HttpForm,
  stored?: FunctionModel['inputs']
) {
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(method);
  return {
    queryParams: toParams(http.queryParams, stored?.queryParams),
    urlParams: toParams(http.urlParams, stored?.urlParams, true),
    bodyParams: hasBody
      ? toParams(http.bodyParams, stored?.bodyParams)
      : undefined,
  };
}

export function toReturnRow(
  stored?: FunctionModel['returns']
): ReturnRow | undefined {
  if (!isObject(stored)) return undefined;
  const entries = Object.entries(stored);
  const legacy = Object.values<unknown>(ReturnTypesEnum).includes(stored.type);
  if (entries.length === 2 && 'name' in stored && legacy) {
    return stored as ReturnRow;
  }
  const [name, type] = entries[0] ?? [];
  const formType = ReturnTypesEnum[type as never];
  return entries.length === 1 && formType
    ? { name, type: formType }
    : undefined;
}

/** Without a row the server keeps what the function returns. */
export const toReturns = (row?: ReturnRow): FunctionModel['returns'] =>
  row && { [row.name]: typeNames[row.type] };
