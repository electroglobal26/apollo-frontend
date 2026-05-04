import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/v1`
  : '/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

export const getPeople = (params) => api.get('/people', { params })
export const searchPeople = (body) => api.post('/people/search', body)
export const revealPerson = (apollo_id) => api.post('/people/reveal', { apollo_id })
export const getCompanies = (params) => api.get('/companies', { params })
export const searchCompanies = (body) => api.post('/companies/search', body)
export const getOrganizations = (params) => api.get('/organizations', { params })
export const enrichOrganization = (body) => api.post('/organizations/enrich', body)