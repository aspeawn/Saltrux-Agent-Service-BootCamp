import { apiClient } from "./client.js";
import { requireValidAuthor } from "./responseValidation.js";

export async function getAuthorById(id, { signal } = {}) {
  const response = await apiClient.get(`/users/${id}`, { signal });
  return requireValidAuthor(response.data, id);
}
