/** Главный корпус МУИТ (IITU) в Алматы. Координаты — по Яндекс Картам / 2ГИС, точность ~30 м. */
export type Building = {
  id: 'manas';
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
];

export const findBuilding = (id: string) => buildings.find((b) => b.id === id);

/** Ссылки «построить маршрут» от текущего местоположения до корпуса. */
export function routeLinks(b: Building) {
  return [
    { title: '2ГИС', url: `https://2gis.kz/almaty/search/${encodeURIComponent(b.address.replace(/\s*\(.*\)/, '') + ', Алматы')}` },
    { title: 'Яндекс Карты', url: `https://yandex.kz/maps/?rtext=~${b.lat},${b.lon}&rtt=pd` },
    { title: 'Google Maps', url: `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lon}&travelmode=walking` },
  ];
}

export const mainBuilding = buildings[0];
