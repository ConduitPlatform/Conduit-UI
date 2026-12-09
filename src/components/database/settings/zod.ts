import { z } from 'zod';

export const DatabaseSettingsSchema = z.object({
  readPreference: z.enum([
    'primary',
    'primaryPreferred',
    'secondary',
    'secondaryPreferred',
    'nearest',
  ]),
  writeConcern: z.enum(['1', 'majority']),
  readConcern: z.enum([
    'local',
    'available',
    'majority',
    'linearizable',
    'snapshot',
  ]),
  realtime: z
    .object({
      enabled: z.boolean(),
    })
    .default({ enabled: false }),
  viewCleanup: z
    .object({
      enabled: z.boolean(),
      cronPattern: z.string().trim(),
      stalenessThresholdDays: z
        .number({ message: 'Enter a number of days' })
        .int('Enter a whole number of days')
        .min(1, 'Must be at least 1 day'),
    })
    .refine(value => !value.enabled || value.cronPattern.length > 0, {
      message: 'A schedule is required when cleanup is on',
      path: ['cronPattern'],
    }),
});
