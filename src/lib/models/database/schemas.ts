export type SchemaOptions = {
  _id?: boolean;
  timestamps?: boolean;
  conduit?: {
    imported?: boolean;
    cms?: {
      enabled: boolean;
      crudOperations: {
        create?: {
          enabled: boolean;
          authenticated: boolean;
        };
        read?: {
          enabled: boolean;
          authenticated: boolean;
          /** Fields clients may filter the list route by. `null` turns filtering off. */
          filterableFields?: string[] | null;
        };
        update?: {
          enabled: boolean;
          authenticated: boolean;
        };
        delete?: {
          enabled: boolean;
          authenticated: boolean;
        };
      };
    };
    permissions?: {
      extendable: boolean;
      canCreate: boolean;
      canModify: 'Everything' | 'Nothing' | 'ExtensionOnly';
      canDelete: boolean;
    };
    authorization?: {
      enabled: boolean;
    };
    realtime?: {
      enabled: boolean;
    };
    /** MongoDB only: overrides module default read preference for this schema's reads */
    readPreference?: string;
  };
  indexes?: any[];
};

export type DeclaredSchema = {
  _id: string;
  name: string;
  parentSchema: string | null;
  fields: any;
  extensions: {
    fields: any;
    ownerModule: string;
    createdAt: string;
    updatedAt: string;
  }[];
  compiledFields: any;
  modelOptions: SchemaOptions;
  ownerModule: string;
  collectionName: string;
  createdAt: string;
  updatedAt: string;
};

/** PATCH /database/schemas/:id — conduitOptions only; field edits go through PUT */
export type PatchSchemaRequest = {
  /** Nested shapes are permissive — callers build objects from forms */
  conduitOptions?: {
    cms?: Record<string, unknown>;
    authorization?: Record<string, unknown>;
    permissions?: Record<string, unknown>;
    realtime?: {
      enabled?: boolean;
    };
    /** MongoDB only; empty string clears schema-level override */
    readPreference?: string;
  };
};

/** PUT /database/schemas/:id — full field replacement */
export type PutSchemaRequest = Pick<DeclaredSchema, 'fields'> & {
  conduitOptions?: PatchSchemaRequest['conduitOptions'];
};

export type CreateSchemaRequest = {
  name: string;
  fields: any;
  conduitOptions?: PatchSchemaRequest['conduitOptions'];
  timestamps?: boolean;
};

export type Views = {
  _id: string;
  name: string;
  originalSchema: string;
  joinedSchemas: string[];
  query: any;
};

export type MigratedSchemas = {
  _id: string;
  name: string;
  ownerModule: string;
  version: number;
  schema: any;
};

export type PendingSchemas = {
  _id: string;
  name: string;
  fields: any;
  modelOptions: any;
  createdAt: string;
  updatedAt: string;
};
