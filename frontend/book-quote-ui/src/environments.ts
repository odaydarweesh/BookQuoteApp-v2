// src/environments.ts

const isProd = window.location.hostname !== 'localhost';

const baseUrl = isProd
  ? 'https://bookquoteapi-m9gz.onrender.com/api'
  : 'http://localhost:5010/api';

export const environment = {
  production: isProd,
  apiUrl: baseUrl,

  // User Authentication
  apiUrlAuth: `${baseUrl}/Auth`,

  // Books API
  apiUrlBooks: `${baseUrl}/Books`,

  // Quotes API
  apiUrlQuotes: `${baseUrl}/Quotes`,

  // Collections API
  apiUrlCollections: `${baseUrl}/Collections`
};
