import type { NavModel } from './navigation';

export const navigationConfig: NavModel = {
  label: 'Main navigation',
  items: [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'query', label: 'Query', href: '/query-adv' },
    { id: 'system', label: 'System Sources', href: '/system-source' },
  ],
};
