export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  distance: number; // km
  rating: number;
  verified: boolean;
  price: number;
  availability: 'High' | 'Low' | 'Medium';
  lat: number;
  lng: number;
  isVerified?: boolean;
}

export interface MedicineInfo {
  name: string;
  dosage: string;
  description: string;
  category: string;
  genericEquivalent: string;
  avgPrice: number;
}

export const MOCK_PHARMACIES: Pharmacy[] = [
  {
    id: '1',
    name: 'Apollo Pharmacy',
    address: 'Near BBD University Gate, Faizabad Road, Lucknow',
    distance: 0.2,
    rating: 4.5,
    verified: true,
    isVerified: true,
    price: 450.00,
    availability: 'High',
    lat: 26.8890,
    lng: 81.0780
  },
  {
    id: '2',
    name: 'Wellness Forever',
    address: 'Chinhat Tiraha, Lucknow',
    distance: 1.5,
    rating: 4.8,
    verified: true,
    isVerified: true,
    price: 435.50,
    availability: 'High',
    lat: 26.8850,
    lng: 81.0650
  },
  {
    id: '3',
    name: 'MedPlus Pharmacy',
    address: 'Matiyari Chauraha, Faizabad Road, Lucknow',
    distance: 2.1,
    rating: 4.2,
    verified: false,
    isVerified: false,
    price: 460.00,
    availability: 'Medium',
    lat: 26.8950,
    lng: 81.0900
  },
  {
    id: '4',
    name: 'Noble Plus',
    address: 'Kamta Chauraha, New High Court Road, Lucknow',
    distance: 3.5,
    rating: 4.4,
    verified: true,
    isVerified: true,
    price: 420.00,
    availability: 'Low',
    lat: 26.8750,
    lng: 81.0500
  }
];

export const MOCK_MEDICINE_INFO: Record<string, MedicineInfo> = {
  'Paracetamol': {
    name: 'Paracetamol',
    dosage: '500mg',
    description: 'A commonly used medicine that can help treat pain and reduce a high temperature (fever).',
    category: 'Analgesic & Antipyretic',
    genericEquivalent: 'Acetaminophen',
    avgPrice: 45.00
  },
  'Metformin': {
    name: 'Metformin',
    dosage: '500mg',
    description: 'A medication used to treat type 2 diabetes and polycystic ovary syndrome (PCOS).',
    category: 'Antidiabetic',
    genericEquivalent: 'Metformin Hydrochloride',
    avgPrice: 120.00
  },
  'Atorvastatin': {
    name: 'Atorvastatin',
    dosage: '10mg',
    description: 'A statin medication used to prevent cardiovascular disease and treat abnormal lipid levels.',
    category: 'Statin (Lipid-lowering)',
    genericEquivalent: 'Atorvastatin Calcium',
    avgPrice: 320.00
  },
  'Amoxicillin': {
    name: 'Amoxicillin',
    dosage: '500mg',
    description: 'An antibiotic used to treat a number of bacterial infections.',
    category: 'Antibiotic',
    genericEquivalent: 'Amoxicillin Trihydrate',
    avgPrice: 180.00
  }
};

export const POPULAR_MEDS = [
  'Paracetamol 500mg',
  'Amoxicillin 500mg',
  'Atorvastatin 10mg',
  'Metformin 500mg',
  'Amlodipine 5mg'
];
