export const routes = {
  home: {
    path: '/',
    title: 'David Mulei Kyalo — Software and Systems',
    description: 'David Mulei Kyalo, software developer and systems administrator. Portfolio of systems, software, and operations work.',
  },
  work: {
    path: '/work/',
    title: 'Work — David Mulei Kyalo',
    description: 'How David Mulei Kyalo builds a service, puts it on real machines, and keeps it understandable.',
  },
  practice: {
    path: '/practice/',
    title: 'Practice — David Mulei Kyalo',
    description: 'Software, Linux systems, automation, networks, observability, and handover.',
  },
  about: {
    path: '/about/',
    title: 'About — David Mulei Kyalo',
    description: 'About David Mulei Kyalo, a software developer and systems administrator, and how he builds and runs systems.',
  },
  reviews: {
    path: '/reviews/',
    title: 'Reviews — David Mulei Kyalo',
    description: 'What people say about working with David Mulei Kyalo.',
  },
  contact: {
    path: '/contact/',
    title: 'Contact — David Mulei Kyalo',
    description: 'Get in touch with David Mulei Kyalo about software and systems work.',
  },
}

export const paths = Object.fromEntries(Object.entries(routes).map(([key, route]) => [key, route.path]))

export function routeFor(pathname) {
  const path = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')
  return Object.keys(routes).find((key) => routes[key].path === path)
}
