export type NormalizedSchemaFieldDefinition = {
  isArray: boolean;
  isGroup: boolean;
  type: string;
  relatedModel?: string;
  required?: boolean;
  unique?: boolean;
  select?: boolean;
  default?: unknown;
  description?: string;
  enumValues?: unknown;
  groupFields?: Record<string, unknown>;
  /** The list or group is declared in `type`, with its options next to it. */
  wrapped?: true;
  /** The options that a list in `type` declares on its items. */
  itemOptions?: string[];
};

const FIELD_OPTION_KEYS = new Set([
  'required',
  'unique',
  'select',
  'default',
  'description',
  'enum',
  'enumValues',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function relatedModelFrom(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function coerceFieldType(type: unknown, relatedModel?: string): string {
  if (relatedModel) {
    return 'Relation';
  }
  return typeof type === 'string' && type.length > 0 ? type : 'String';
}

function looksLikeFieldDefinition(value: unknown): boolean {
  if (typeof value === 'string' && value.length > 0) return true;
  if (Array.isArray(value)) return true;
  return isPlainObject(value);
}

/** Conduit enum lists are arrays of strings, numbers, or booleans. */
export function isPrimitiveEnumList(
  value: unknown
): value is Array<string | number | boolean> {
  return (
    Array.isArray(value) &&
    value.every(
      item =>
        typeof item === 'string' ||
        typeof item === 'number' ||
        typeof item === 'boolean'
    )
  );
}

function extractFieldOptions(fieldDef: Record<string, unknown>) {
  return {
    required: fieldDef.required as boolean | undefined,
    unique: fieldDef.unique as boolean | undefined,
    select: fieldDef.select as boolean | undefined,
    default: fieldDef.default,
    description: fieldDef.description as string | undefined,
    enumValues: fieldDef.enumValues ?? fieldDef.enum,
  };
}

function partitionGroupFields(fieldDef: Record<string, unknown>): {
  groupFields: Record<string, unknown>;
  options: ReturnType<typeof extractFieldOptions>;
} {
  const groupFields: Record<string, unknown> = {};
  const optionSource: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(fieldDef)) {
    if (key === 'type') continue;
    if (key === 'enum' && isPrimitiveEnumList(value)) {
      optionSource.enum = value;
      continue;
    }
    const isOptionKey = FIELD_OPTION_KEYS.has(key);
    if (isOptionKey && !looksLikeFieldDefinition(value)) {
      optionSource[key] = value;
      continue;
    }
    if (looksLikeFieldDefinition(value)) {
      groupFields[key] = value;
    }
  }

  return {
    groupFields,
    options: extractFieldOptions(optionSource),
  };
}

function isGroupDefinition(definition: Record<string, unknown>): boolean {
  return (
    !definition.type &&
    !definition.model &&
    !isPrimitiveEnumList(definition.enum)
  );
}

type Wrapper = Pick<
  NormalizedSchemaFieldDefinition,
  'wrapped' | 'itemOptions'
> & { options: Record<string, unknown> };

function wrapperOf(
  options: Record<string, unknown>,
  inner: Record<string, unknown>
): Wrapper {
  const itemOptions = Object.keys(inner).filter(
    key => inner.type && FIELD_OPTION_KEYS.has(key) && key !== 'enum'
  );
  return {
    options,
    wrapped: true,
    ...(itemOptions.length > 0 ? { itemOptions } : {}),
  };
}

function unwrapDefinition(definition: unknown): {
  isArray: boolean;
  fieldDef: unknown;
  wrapper?: Wrapper;
} {
  let isArray = false;
  let wrapper: Wrapper | undefined;
  let fieldDef: unknown = definition;

  if (Array.isArray(definition)) {
    isArray = true;
    fieldDef = definition[0];
    if (typeof fieldDef === 'string') {
      fieldDef = { type: fieldDef };
    }
  }

  if (isPlainObject(fieldDef) && Array.isArray(fieldDef.type)) {
    isArray = true;
    const inner = fieldDef.type[0];
    if (typeof inner === 'string') {
      wrapper = wrapperOf(fieldDef, {});
      fieldDef = { ...fieldDef, type: inner };
    } else if (isPlainObject(inner)) {
      const { type: _ignored, ...parentRest } = fieldDef;
      wrapper = wrapperOf(parentRest, inner);
      fieldDef = isGroupDefinition(inner) ? inner : { ...parentRest, ...inner };
    } else {
      fieldDef = { ...fieldDef, type: 'String' };
    }
  } else if (isPlainObject(fieldDef) && isPlainObject(fieldDef.type)) {
    const { type: nested, ...parentRest } = fieldDef;
    if (isGroupDefinition(nested)) {
      wrapper = wrapperOf(parentRest, nested);
      fieldDef = nested;
    } else {
      fieldDef = { ...parentRest, ...nested };
    }
  }

  return { isArray, fieldDef, wrapper };
}

/** Normalize a Conduit schema field definition into a UI-friendly shape. */
export function normalizeSchemaFieldDefinition(
  definition: unknown
): NormalizedSchemaFieldDefinition {
  const { isArray, fieldDef, wrapper } = unwrapDefinition(definition);
  const wrapping = wrapper && {
    wrapped: wrapper.wrapped,
    ...(wrapper.itemOptions ? { itemOptions: wrapper.itemOptions } : {}),
  };

  if (typeof fieldDef === 'string') {
    return {
      isArray,
      isGroup: false,
      type: coerceFieldType(fieldDef),
    };
  }

  if (!isPlainObject(fieldDef)) {
    return {
      isArray,
      isGroup: false,
      type: 'String',
    };
  }

  const relatedModel = relatedModelFrom(fieldDef.model);

  if (!fieldDef.type && !relatedModel) {
    const { groupFields, options } = partitionGroupFields(fieldDef);
    if (
      Object.keys(groupFields).length === 0 &&
      isPrimitiveEnumList(options.enumValues)
    ) {
      return {
        isArray,
        isGroup: false,
        type: 'String',
        ...options,
      };
    }
    return {
      isArray,
      isGroup: true,
      type: 'Group',
      groupFields,
      ...(wrapper ? extractFieldOptions(wrapper.options) : options),
      ...wrapping,
    };
  }

  const type = coerceFieldType(fieldDef.type, relatedModel);

  return {
    isArray,
    isGroup: false,
    type,
    ...(relatedModel ? { relatedModel } : {}),
    ...extractFieldOptions(fieldDef),
    ...wrapping,
  };
}
