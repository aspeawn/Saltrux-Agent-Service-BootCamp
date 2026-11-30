import axios from "axios";

export class ResourceNotFoundError extends Error {
  constructor(resourceName, id) {
    super(`${resourceName} with ID ${id} was not found.`);
    this.name = "ResourceNotFoundError";
    this.status = 404;
  }
}

export function isRequestCanceled(error) {
  return (
    axios.isCancel(error) ||
    (typeof error === "object" &&
      error !== null &&
      error.code === "ERR_CANCELED")
  );
}

export function isResourceNotFound(error) {
  return (
    error instanceof ResourceNotFoundError ||
    (axios.isAxiosError(error) && error.response?.status === 404)
  );
}

export function getRequestErrorMessage(error, resourceLabel) {
  if (axios.isAxiosError(error) && !error.response) {
    return "서버에 연결할 수 없습니다. 네트워크 연결을 확인해 주세요.";
  }

  if (axios.isAxiosError(error) && error.response.status >= 500) {
    return "서버에 일시적인 오류가 발생했습니다. 다시 시도해 주세요.";
  }

  return `${resourceLabel}을(를) 불러오지 못했습니다. 다시 시도해 주세요.`;
}
