export interface BrandGroup {
  letter: string;
  brands: string[];
}

export const TOP_POPULAR_BRANDS = [
  'Geely',
  'BMW',
  'Volkswagen',
  'Mercedes-Benz',
  'Audi',
  'Tesla',
  'Li Auto',
  'Zeekr',
  'Toyota',
  'Volvo',
  'Porsche',
  'Hyundai',
  'Kia',
  'Nissan',
  'Skoda',
  'Renault',
  'Ford',
  'Lexus',
  'Peugeot',
  'Chery',
  'Haval',
  'Changan',
  'Voyah',
  'BYD',
  'Lada (ВАЗ)',
];

export const WORLD_BRANDS_ALPHABETICAL: BrandGroup[] = [
  {
    letter: 'A',
    brands: ['Acura', 'Aito', 'Alfa Romeo', 'Aston Martin', 'Audi', 'Avatr'],
  },
  {
    letter: 'B',
    brands: ['BAIC', 'Belgee', 'Bentley', 'BMW', 'Borgward', 'Brilliance', 'Bugatti', 'Buick', 'BYD'],
  },
  {
    letter: 'C',
    brands: ['Cadillac', 'Changan', 'Chery', 'Chevrolet', 'Chrysler', 'Citroen', 'Cupra'],
  },
  {
    letter: 'D',
    brands: ['Dacia', 'Daewoo', 'Daihatsu', 'Dodge', 'Dongfeng', 'DS'],
  },
  {
    letter: 'E',
    brands: ['Enovate', 'Evolute', 'Exeed', 'EXEED'],
  },
  {
    letter: 'F',
    brands: ['Ferrari', 'Fiat', 'Fisker', 'Ford', 'Forthing', 'Foton'],
  },
  {
    letter: 'G',
    brands: ['GAC', 'Geely', 'Genesis', 'GMC', 'Great Wall'],
  },
  {
    letter: 'H',
    brands: ['Haval', 'HiPhi', 'Honda', 'Hongqi', 'Hummer', 'Hyundai'],
  },
  {
    letter: 'I',
    brands: ['Infiniti', 'Inovance', 'Isuzu', 'Iveco'],
  },
  {
    letter: 'J',
    brands: ['JAC', 'Jaecoo', 'Jaguar', 'Jeep', 'Jetour', 'Jetta'],
  },
  {
    letter: 'K',
    brands: ['Kaiyi', 'KGM', 'Kia', 'Koenigsegg', 'KTM'],
  },
  {
    letter: 'L',
    brands: ['Lada (ВАЗ)', 'Lamborghini', 'Lancia', 'Land Rover', 'Leapmotor', 'Lexus', 'Li Auto', 'Lincoln', 'Livan', 'Lotus', 'Lucid', 'Lynk & Co'],
  },
  {
    letter: 'M',
    brands: ['Maserati', 'Maybach', 'Mazda', 'McLaren', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi', 'Москвич'],
  },
  {
    letter: 'N',
    brands: ['Neta', 'NIO', 'Nissan'],
  },
  {
    letter: 'O',
    brands: ['Omoda', 'Opel', 'Ora'],
  },
  {
    letter: 'P',
    brands: ['Pagani', 'Peugeot', 'Polestar', 'Pontiac', 'Porsche'],
  },
  {
    letter: 'R',
    brands: ['RAM', 'Range Rover', 'Ravon', 'Renault', 'Rimac', 'Rivian', 'Rolls-Royce', 'Rover'],
  },
  {
    letter: 'S',
    brands: ['Saab', 'Scion', 'SEAT', 'Seres', 'Skoda', 'Skywell', 'Smart', 'Soueast', 'SsangYong', 'Subaru', 'Suzuki'],
  },
  {
    letter: 'T',
    brands: ['Tank', 'Tesla', 'Toyota', 'Triumph'],
  },
  {
    letter: 'V',
    brands: ['VGV', 'Volkswagen', 'Volvo', 'Vortex', 'Voyah'],
  },
  {
    letter: 'W',
    brands: ['Weltmeister', 'Wey', 'Wuling'],
  },
  {
    letter: 'X',
    brands: ['Xiaomi', 'Xcite', 'Xpeng'],
  },
  {
    letter: 'Z',
    brands: ['Zeekr', 'Zotye', 'ZX Auto'],
  },
];

export const BRAND_MODELS_MAP: Record<string, string[]> = {
  'Geely': ['Monjaro', 'Coolray', 'Atlas Pro', 'Tugella', 'Emgrand', 'Okavango', 'Geometry C', 'Galaxy L7'],
  'BMW': ['5-Series', 'X5', '3-Series', 'X3', '7-Series', 'X7', 'X6', 'M5', 'i4'],
  'Volkswagen': ['Tiguan', 'Passat', 'Golf', 'Touareg', 'Polo', 'ID.4', 'ID.6', 'Taos', 'Arteon'],
  'Tesla': ['Model 3', 'Model Y', 'Model S', 'Model X', 'Cybertruck'],
  'Li Auto': ['L7', 'L9', 'L8', 'L6', 'MEGA'],
  'Mercedes-Benz': ['E-Class', 'C-Class', 'GLE', 'S-Class', 'GLC', 'A-Class', 'G-Class', 'EQS'],
  'Zeekr': ['001', '007', '009', 'X', 'MIX'],
  'Toyota': ['Camry', 'RAV4', 'Land Cruiser', 'Highlander', 'Corolla', 'Prado', 'Venza'],
  'Audi': ['A6', 'Q7', 'A4', 'Q5', 'A8', 'Q8', 'e-tron', 'A5'],
  'Porsche': ['Cayenne', 'Macan', 'Panamera', 'Taycan', '911 Carrera', '718 Cayman'],
  'Volvo': ['XC90', 'XC60', 'XC40', 'S90', 'V90', 'S60'],
  'Hyundai': ['Tucson', 'Santa Fe', 'Palisade', 'Elantra', 'Sonata', 'Creta', 'Ioniq 5'],
  'Kia': ['Sportage', 'Sorento', 'K5', 'Carnival', 'Rio', 'EV6', 'Stinger'],
  'Haval': ['Jolion', 'F7', 'Dargo', 'H9', 'M6'],
  'Chery': ['Tiggo 8 Pro', 'Tiggo 7 Pro', 'Arrizo 8', 'Tiggo 4 Pro'],
  'BYD': ['Song Plus', 'Han', 'Tang', 'Seal', 'Yuan Plus'],
  'Voyah': ['Free', 'Dreamer', 'Passion'],
  'Lada (ВАЗ)': ['Vesta', 'Granta', 'Niva Travel', 'Niva Legend', 'Largus'],
};
