import axios from 'axios';
import { ERROR_KIND } from '../constants.js';

export class ApiError extends Error {
  constructor(kind, message, { status, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

/**
 * 요청 실패를 일관된 ApiError 형태로 바꿉니다.
 * @param {unknown} error
 * @returns {ApiError}
 */
export function toApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
    return new ApiError(ERROR_KIND.CANCELED, '요청이 취소되었어요.', {
      cause: error,
    });
  }

  if (!axios.isAxiosError(error)) {
    return new ApiError(
      ERROR_KIND.UNKNOWN,
      error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.',
      { cause: error },
    );
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError(ERROR_KIND.TIMEOUT, error.message, { cause: error });
  }

  if (error.response === undefined) {
    return new ApiError(ERROR_KIND.NETWORK, error.message, { cause: error });
  }

  const { status, data } = error.response;

  if (status === 404) {
    return new ApiError(ERROR_KIND.NOT_FOUND, error.message, {
      status,
      cause: error,
    });
  }

  const serverMessage =
    typeof data?.message === 'string' && data.message.trim()
      ? data.message
      : '요청을 처리하지 못했어요.';

  return new ApiError(ERROR_KIND.HTTP, serverMessage, {
    status,
    cause: error,
  });
}

/**
 * API 오류를 사용자에게 보여줄 메시지로 바꿉니다.
 * @param {ApiError} error
 * @returns {string | null}
 */
export function getErrorMessage(error) {
  switch (error.kind) {
    case ERROR_KIND.CANCELED:
      return null;
    case ERROR_KIND.TIMEOUT:
      return '응답이 너무 오래 걸려요. 잠시 후 다시 시도해 주세요.';
    case ERROR_KIND.NETWORK:
      return '네트워크 연결을 확인해 주세요.';
    case ERROR_KIND.NOT_FOUND:
      return '요청한 항목을 찾을 수 없어요.';
    case ERROR_KIND.HTTP:
      if (error.status >= 500) {
        return '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
      }

      return error.message || '요청을 처리하지 못했어요.';
    case ERROR_KIND.UNKNOWN:
    default:
      return '알 수 없는 오류가 발생했어요.';
  }
}
