export const errorMessage = (error) =>
  error.response?.data?.error || 'Unable to reach the server. Please try again.'
