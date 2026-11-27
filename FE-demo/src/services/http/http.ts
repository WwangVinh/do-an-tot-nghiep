import axios from '../../demo/http'

import { env } from '../../lib/env'

export const http = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  timeout: 20_000,
})

