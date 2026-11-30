import axios from 'axios';
import { describe, expect, it } from 'vitest';
import { ERROR_KIND } from '../constants.js';
import { ApiError, getErrorMessage, toApiError } from './errors.js';

describe('toApiError', () => {
  it('keeps an existing ApiError unchanged', () => {
    const error = new ApiError(ERROR_KIND.HTTP, '요청 오류', { status: 400 });

    expect(toApiError(error)).toBe(error);
  });

  it('maps canceled requests separately from errors', () => {
    const error = new axios.CanceledError('canceled');

    expect(toApiError(error).kind).toBe(ERROR_KIND.CANCELED);
  });

  it.each(['ECONNABORTED', 'ETIMEDOUT'])(
    'maps timeout code %s to TIMEOUT',
    (code) => {
      const error = new axios.AxiosError('timeout', code);

      expect(toApiError(error).kind).toBe(ERROR_KIND.TIMEOUT);
    },
  );

  it('maps an Axios error without a response to NETWORK', () => {
    const error = new axios.AxiosError('network failure', 'ERR_NETWORK');

    expect(toApiError(error).kind).toBe(ERROR_KIND.NETWORK);
  });

  it('maps a 404 response to NOT_FOUND and preserves its status', () => {
    const error = new axios.AxiosError('not found');
    error.response = { status: 404, data: {} };

    const apiError = toApiError(error);

    expect(apiError.kind).toBe(ERROR_KIND.NOT_FOUND);
    expect(apiError.status).toBe(404);
  });

  it('preserves the server message and status for other HTTP errors', () => {
    const error = new axios.AxiosError('request failed');
    error.response = {
      status: 422,
      data: { message: '입력값을 확인해 주세요.' },
    };

    const apiError = toApiError(error);

    expect(apiError.kind).toBe(ERROR_KIND.HTTP);
    expect(apiError.status).toBe(422);
    expect(apiError.message).toBe('입력값을 확인해 주세요.');
  });

  it('maps non-Axios errors to UNKNOWN', () => {
    expect(toApiError(new Error('unexpected')).kind).toBe(ERROR_KIND.UNKNOWN);
  });
});

describe('getErrorMessage', () => {
  it('does not provide a message for canceled requests', () => {
    const error = new ApiError(ERROR_KIND.CANCELED, '취소됨');

    expect(getErrorMessage(error)).toBeNull();
  });

  it('provides a server error message for 5xx responses', () => {
    const error = new ApiError(ERROR_KIND.HTTP, 'server error', {
      status: 500,
    });

    expect(getErrorMessage(error)).toBe(
      '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
    );
  });

  it('uses a generic message for 4xx responses without a server message', () => {
    const error = new axios.AxiosError('request failed');
    error.response = { status: 400, data: {} };
    const apiError = toApiError(error);

    expect(apiError.message).toBe('요청을 처리하지 못했어요.');
    expect(getErrorMessage(apiError)).toBe('요청을 처리하지 못했어요.');
  });
});
