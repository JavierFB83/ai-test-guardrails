// Opens Cypress with the app already running.
import cypress from 'cypress';
import { startApp } from '../app/server.mjs';

const app = await startApp();
await cypress.open({ config: { e2e: { baseUrl: app.url } } });
app.close();
