import axios, { AxiosError, type AxiosAdapter, type CreateAxiosDefaults } from 'axios'
import { demoFetch } from './data'

const adapter: AxiosAdapter = async config => {
  const url = axios.getUri(config)
  const response = await demoFetch(url, { method: config.method, body: config.data })
  const result = {
    data: await response.json(), status: response.status, statusText: response.statusText,
    headers: {}, config,
  }
  if (!response.ok) {
    throw new AxiosError(result.data.message, 'ERR_BAD_REQUEST', config, undefined, result)
  }
  return result
}

const client = axios.create({ adapter })
export default Object.assign(client, {
  isAxiosError: axios.isAxiosError,
  create: (config?: CreateAxiosDefaults) => axios.create({ ...config, adapter }),
})



