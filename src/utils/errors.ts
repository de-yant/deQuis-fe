import type { IconName } from '../components/AppIcon.vue'

export interface ErrorInfo {
  code: string
  title: string
  message: string
  icon: IconName
}

export const ERROR_MAP: Record<string, ErrorInfo> = {
  '401': {
    code: '401',
    title: 'Access Denied',
    message: 'Your session has ended or you are not signed in. Please sign in again.',
    icon: 'lock'
  },
  '403': {
    code: '403',
    title: 'Forbidden',
    message: 'You do not have permission to open this page.',
    icon: 'flag'
  },
  '404': {
    code: '404',
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist or the address is wrong.',
    icon: 'search'
  },
  '408': {
    code: '408',
    title: 'Expired',
    message: 'The request timed out. Please try again.',
    icon: 'clock'
  },
  '429': {
    code: '429',
    title: 'Too Many Requests',
    message: 'Too many requests in a short time. Try again shortly.',
    icon: 'clock'
  },
  '500': {
    code: '500',
    title: 'Server Error',
    message: 'A server error occurred. Please try again shortly.',
    icon: 'alert'
  },
  '502': {
    code: '502',
    title: 'Bad Gateway',
    message: 'The server received an invalid response. Try again shortly.',
    icon: 'alert'
  },
  '503': {
    code: '503',
    title: 'Service Unavailable',
    message: 'The service is under maintenance or overloaded.',
    icon: 'bolt'
  },
  network: {
    code: '',
    title: 'No Connection',
    message: 'Check your internet connection and try again.',
    icon: 'x'
  }
}

export const DEFAULT_ERROR: ErrorInfo = {
  code: '',
  title: 'An Error Occurred',
  message: 'An unexpected error occurred. Please try again.',
  icon: 'alert'
}

export function getErrorInfo(code: string | number): ErrorInfo {
  const key = String(code)
  return ERROR_MAP[key] || DEFAULT_ERROR
}
