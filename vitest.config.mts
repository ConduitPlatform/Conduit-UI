import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.join(rootDir, 'src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: [
      '**/node_modules/**',
      '**/.next/**',
      'src/lib/semantic-colors.test.ts',
      'src/lib/reactflow-edge-colors.test.ts',
      'src/lib/database/schema-field-definition.test.ts',
      'src/lib/database/schema-field-validation.test.ts',
      'src/lib/database/schema-editor-fields.test.ts',
      'src/lib/database/schema-indexes.test.ts',
      'src/lib/database/system-schema-fields.test.ts',
      'src/lib/models/logs-viewer/utils.test.ts',
      'src/lib/realtime/**/*.test.ts',
      'src/lib/event-relays/**/*.test.ts',
      'src/lib/admin-auth/**/*.test.ts',
    ],
    css: false,
  },
});
