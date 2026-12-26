import type messages from './messages/en.json';

// Makes the compiler check every message key.
declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof messages;
  }
}
