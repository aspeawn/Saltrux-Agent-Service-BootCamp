export const STATUS = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
  CANCELED: 'canceled',
});

export const FILTER = Object.freeze({
  ALL: 'all',
  ACTIVE: 'active',
  COMPLETED: 'completed',
});

export const ERROR_KIND = Object.freeze({
  CANCELED: 'canceled',
  TIMEOUT: 'timeout',
  NETWORK: 'network',
  NOT_FOUND: 'not_found',
  HTTP: 'http',
  UNKNOWN: 'unknown',
});

export const CANCEL_REASON = Object.freeze({
  USER: 'user',
  UNMOUNT: 'unmount',
});
