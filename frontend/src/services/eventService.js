
import api from './api'

export async function getEvents() {
  const response = await api.get('/events')
  return response.data
}

export async function searchEvents(filters) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== '' && value != null
    )
  )

  const response = await api.get('/events/search', {
    params,
  })

  return response.data
}

export async function bookEvent(eventId, tickets) {
  const response = await api.post(
    `/events/${eventId}/book`,
    { tickets }
  )

  return response.data
}

export async function createEvent(data) {
  const response = await api.post('/events', data)
  return response.data
}

export async function updateEvent(eventId, data) {
  const response = await api.put(`/events/${eventId}`, data)
  return response.data
}

export async function deleteEvent(eventId) {
  await api.delete(`/events/${eventId}`)
}

export async function addSeats(eventId, seats) {
  const response = await api.post(
    `/events/${eventId}/add-seats`,
    { seats }
  )

  return response.data
}
