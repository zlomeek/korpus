export interface CabinetElement {
  id: string;
  name: string;
  width?: number; // mm
  height?: number; // mm
  depth?: number; // mm
}

export interface Cabinet {
  id: string;
  name: string;
  width: number;  // External Width (mm)
  height: number; // External Height (mm)
  depth: number;  // External Depth (mm)
  elements: CabinetElement[];
}

export const cabinetTemplates: Cabinet[] = [
  {
    id: "dolna-60",
    name: "Dolna 60",
    width: 600,
    height: 710,
    depth: 510,
    elements: [
      { id: "bok-lewy", name: "Bok lewy", height: 710, depth: 510 },
      { id: "bok-prawy", name: "Bok prawy", height: 710, depth: 510 },
      { id: "wieniec-dolny", name: "Wieniec dolny", width: 564, depth: 510 }, // 600 - 36
      { id: "wieniec-gorny", name: "Wieniec górny", width: 564, depth: 510 },
      { id: "plecy", name: "Plecy", width: 596, height: 706 }, // 600 - 4, 710 - 4
    ],
  },
  {
    id: "dolna-40",
    name: "Dolna 40",
    width: 400,
    height: 710,
    depth: 510,
    elements: [
      { id: "bok-lewy", name: "Bok lewy", height: 710, depth: 510 },
      { id: "bok-prawy", name: "Bok prawy", height: 710, depth: 510 },
      { id: "wieniec-dolny", name: "Wieniec dolny", width: 364, depth: 510 }, // 400 - 36
      { id: "wieniec-gorny", name: "Wieniec górny", width: 364, depth: 510 },
      { id: "plecy", name: "Plecy", width: 396, height: 706 },
    ],
  },
  {
    id: "gorna-60",
    name: "Górna 60",
    width: 600,
    height: 710,
    depth: 300,
    elements: [
      { id: "bok-lewy", name: "Bok lewy", height: 710, depth: 300 },
      { id: "bok-prawy", name: "Bok prawy", height: 710, depth: 300 },
      { id: "wieniec-dolny", name: "Wieniec dolny", width: 564, depth: 300 }, // 600 - 36
      { id: "wieniec-gorny", name: "Wieniec górny", width: 564, depth: 300 },
      { id: "plecy", name: "Plecy", width: 596, height: 706 },
    ],
  },
];
