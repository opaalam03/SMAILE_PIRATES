export interface ShipOption {
  id: string;
  name: string;
  category: string;
  image: string;
  flipForRight: boolean;
}

export const SHIP_CATALOG: ShipOption[] = [
  { id: 'ship_01', name: 'Kapal Bajak Laut', category: 'Galleon', image: '/assets/ships/ship_01.png', flipForRight: true },
  { id: 'ship_02', name: 'Pinisi Nusantara', category: 'Layar Merah Putih', image: '/assets/ships/ship_02.png', flipForRight: true },
  { id: 'ship_03', name: 'Kapal Angkatan Laut', category: 'Armada Jangkar', image: '/assets/ships/ship_03.png', flipForRight: true },
  { id: 'ship_04', name: 'Kapal Layar Belang', category: 'Layar Cepat', image: '/assets/ships/ship_04.png', flipForRight: false },
  { id: 'ship_05', name: 'Perahu Layar Klasik', category: 'Bendera Biru', image: '/assets/ships/ship_05.png', flipForRight: true },
  { id: 'ship_06', name: 'Kapal Naga Viking', category: 'Perisai Kayu', image: '/assets/ships/ship_06.png', flipForRight: true },
  { id: 'ship_07', name: 'Kapal Uap Cerobong', category: 'Kapal Mesin', image: '/assets/ships/ship_07.png', flipForRight: true },
  { id: 'ship_08', name: 'Kapal Nelayan Jaring', category: 'Samudra Biru', image: '/assets/ships/ship_08.png', flipForRight: true },
  { id: 'ship_09', name: 'Kapal Patroli Laut', category: 'Penjaga Pantai', image: '/assets/ships/ship_09.png', flipForRight: true },
  { id: 'ship_10', name: 'Speedboat Balap', category: 'Kilat Merah', image: '/assets/ships/ship_10.png', flipForRight: true },
  { id: 'ship_11', name: 'Sampan Dayung Kayu', category: 'Perahu Tradisional', image: '/assets/ships/ship_11.png', flipForRight: true },
  { id: 'ship_12', name: 'Sekoci Layar Krem', category: 'Layar Ringan', image: '/assets/ships/ship_12.png', flipForRight: true },
  { id: 'ship_13', name: 'Rakit Bambu Layar', category: 'Rakit Emas', image: '/assets/ships/ship_13.png', flipForRight: true },
  { id: 'ship_14', name: 'Perahu Karet Mesin', category: 'Penyelamat', image: '/assets/ships/ship_14.png', flipForRight: true },
  { id: 'ship_15', name: 'Sekoci Bajak Laut', category: 'Layar Tengkorak', image: '/assets/ships/ship_15.png', flipForRight: true },
];
