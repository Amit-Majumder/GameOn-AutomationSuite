/** Application route paths under test. Keep in sync with the app's app/ router. */
export const ROUTES = {
  home: '/',
  signIn: '/signin',
  signUp: '/signup',
  bookings: '/bookings',
  profile: '/profile',
  turfDetail: (id: string) => `/turfs/${id}`,
  privacy: '/privacy',
  terms: '/terms',
  refund: '/refund',
} as const;

/** Path on disk (relative to the suite root) where auth state is stored. */
export const AUTH_STATE_PATH = '.auth/user.json';
