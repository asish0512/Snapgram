const { defineConfig, devices } = require('@playwright/test');

// Runs its own API and client on ports 4001 and 5174, using server/.env.test,
// so it can run alongside `npm run dev`.
module.exports = defineConfig({
  testDir: 'e2e',
  workers: 1,
  forbidOnly: !!process.env.CI, // fail if a test.only was left in
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome', // the installed Google Chrome
    baseURL: 'http://localhost:5174',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node --env-file=.env.test src/server.js',
      cwd: 'server',
      url: 'http://localhost:4001/api/health',
    },
    {
      // The production build, as real users get it. It also avoids clashing with a running dev server.
      command: 'npm run build && npm run preview -- --port 5174 --strictPort',
      cwd: 'client',
      url: 'http://localhost:5174',
      env: { API_URL: 'http://localhost:4001' },
    },
  ],
});
