/** Реальные корпуса МУИТ (IITU) в Алматы. Координаты — по Яндекс Картам / 2ГИС, точность ~30 м. */
export type Building = {
  id: 'manas' | 'baizak';
  name: string;
  short: string;
  address: string;
  lat: number;
  lon: number;
};

export const buildings: Building[] = [
  {
    id: 'manas',
    name: 'Главный корпус МУИТ',
    short: 'Манаса',
    address: 'ул. Манаса, 34/1 (угол ул. Жандосова, 8а)',
    lat: 43.2347,
    lon: 76.9098,
  },
  {
    id: 'baizak',
    name: 'Корпус на Байзакова',
    short: 'Байзакова',
    address: 'пр. Абая, 52в / ул. Байзакова, 291',
    lat: 43.23837,
    lon: 76.91395,
  },
];

export const findBuilding = (id: string) => buildings.find((b) => b.id === id);

/** Расстояние по прямой в метрах. */
export function distanceM(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Ссылки «построить маршрут» от текущего местоположения до корпуса. */
export function routeLinks(b: Building) {
  return [
    { title: '2ГИС', url: `https://2gis.kz/almaty/search/${encodeURIComponent(b.address.replace(/\s*\(.*\)/, '') + ', Алматы')}` },
    { title: 'Яндекс Карты', url: `https://yandex.kz/maps/?rtext=~${b.lat},${b.lon}&rtt=pd` },
    { title: 'Google Maps', url: `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lon}&travelmode=walking` },
  ];
}
