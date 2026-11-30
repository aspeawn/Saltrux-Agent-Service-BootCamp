import { client } from './client.js';

/**
 * @typedef {object} Todo
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {boolean} completed
 */

/**
 * 모든 할 일을 조회합니다.
 * @param {AbortSignal} signal
 * @returns {Promise<Todo[]>}
 */
export async function getTodos(signal) {
  const response = await client.get('/todos', { signal });
  return response.data;
}

/**
 * 불투명한 id로 할 일 한 건을 조회합니다.
 * @param {string} id
 * @param {AbortSignal} signal
 * @returns {Promise<Todo>}
 */
export async function getTodo(id, signal) {
  const response = await client.get(`/todos/${encodeURIComponent(id)}`, {
    signal,
  });
  return response.data;
}

/**
 * mock API가 필요한 기본 필드를 포함해 할 일을 추가합니다.
 * @param {{ title: string, description?: string }} input
 * @returns {Promise<Todo>}
 */
export async function createTodo(input) {
  const response = await client.post('/todos', {
    title: input.title,
    description: '',
    completed: false,
    ...input,
  });
  return response.data;
}

/**
 * 할 일의 지정한 필드만 수정합니다.
 * @param {string} id
 * @param {Partial<Pick<Todo, 'title' | 'description' | 'completed'>>} changes
 * @returns {Promise<Todo>}
 */
export async function updateTodo(id, changes) {
  const response = await client.patch(
    `/todos/${encodeURIComponent(id)}`,
    changes,
  );
  return response.data;
}

/**
 * 할 일을 삭제합니다.
 * @param {string} id
 * @returns {Promise<unknown>}
 */
export async function deleteTodo(id) {
  const response = await client.delete(`/todos/${encodeURIComponent(id)}`);
  return response.data;
}
