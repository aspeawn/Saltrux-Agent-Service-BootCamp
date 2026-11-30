import axios from 'axios'

const client = axios.create({ baseURL: 'https://jsonplaceholder.typicode.com', timeout: 10000 })

export async function getPosts(signal) {
  const response = await client.get('/posts', { params: { _limit: 5 }, signal })
  return response.data
}

export async function createPost(post) {
  const response = await client.post('/posts', post)
  return response.data
}

export async function updatePost(id, post) {
  const response = await client.put(`/posts/${id}`, post)
  return response.data
}

export async function deletePost(id) {
  await client.delete(`/posts/${id}`)
}
