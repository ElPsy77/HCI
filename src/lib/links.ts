import { Linking } from 'react-native';

const open = (url: string) => Linking.openURL(url).catch(() => {});

export const mailto = (to: string, subject = '', body = '') =>
  open(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);

export const call = (phone: string) => open(`tel:${phone.replace(/[^\d+]/g, '')}`);

export const telegram = (nick: string) => open(`https://t.me/${nick.replace(/^@/, '').replace(/^https?:\/\/t\.me\//, '')}`);
