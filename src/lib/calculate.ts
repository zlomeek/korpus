import { Cabinet } from "@/data/cabinets";

export interface PricingSettings {
    pricePerM2Body: number;
    pricePerM2Back: number;
    pricePerLeg: number;
}

export interface CalculationResult {
    totalM2Body: number;
    totalM2Back: number;
    boardCost: number;
    backCost: number;
    legsCount: number;
    legsCost: number;
    total: number;
}

export const defaultPricingSettings: PricingSettings = {
    pricePerM2Body: 200,
    pricePerM2Back: 30,
    pricePerLeg: 4,
};

export function calculateCabinet(cabinet: Cabinet, settings: PricingSettings = defaultPricingSettings): CalculationResult {
    let totalM2Body = 0;
    let totalM2Back = 0;

    // STRICT RULE: Cabinet consists ONLY of fixed elements.
    // We ignore cabinet.elements and calculate based on master dimensions.
    // Check for isFullTop in cabinet object (casted to any to avoid type error if interface not updated)
    const isFullTop = (cabinet as any).isFullTop || false;
    const elementsToCalculate = generateFixedElements(cabinet.width, cabinet.height, cabinet.depth, isFullTop);

    elementsToCalculate.forEach((el) => {
        // Convert mm to m (divide by 1000)
        // Area in m2 = (w_mm * d_mm) / 1,000,000
        const w = el.width || 0;
        const h = el.height || 0;
        const d = el.depth || 0;

        let areaMM2 = 0;

        // Calculate area based on which dimensions are present
        if (el.width && el.depth) {
            areaMM2 = w * d;
        } else if (el.height && el.depth) {
            areaMM2 = h * d;
        } else if (el.width && el.height) {
            areaMM2 = w * h;
        }

        const areaM2 = areaMM2 / 1000000;

        // Check if element is "Plecy" (Back)
        // We check both ID and Name to be safe, case-insensitive
        const isBack = el.id.toLowerCase().includes("plecy") || el.name.toLowerCase().includes("plecy");

        if (isBack) {
            totalM2Back += areaM2;
        } else {
            totalM2Body += areaM2;
        }
    });

    const boardCost = totalM2Body * settings.pricePerM2Body;
    const backCost = totalM2Back * settings.pricePerM2Back;

    // Legs calculation based on cabinet width
    let legsCount = 0;
    const width = cabinet.width; // master width in mm

    if (width < 240) {
        legsCount = 2;
    } else if (width >= 240 && width <= 850) {
        legsCount = 4;
    } else if (width >= 851 && width <= 1200) {
        legsCount = 6;
    } else if (width > 1200) {
        legsCount = 6;
    }

    const legsCost = legsCount * settings.pricePerLeg;
    const total = boardCost + backCost + legsCost;

    return {
        totalM2Body: parseFloat(totalM2Body.toFixed(6)),
        totalM2Back: parseFloat(totalM2Back.toFixed(6)),
        boardCost: parseFloat(boardCost.toFixed(2)),
        backCost: parseFloat(backCost.toFixed(2)),
        legsCount,
        legsCost: parseFloat(legsCost.toFixed(2)),
        total: parseFloat(total.toFixed(2)),
    };
}

export function generateFixedElements(width: number, height: number, depth: number, isFullTop: boolean = false): any[] {
    const elements = [];

    // 1. Bok lewy
    elements.push({
        id: 'bok-lewy',
        name: 'Bok lewy',
        height: height,
        depth: depth
    });

    // 2. Bok prawy
    elements.push({
        id: 'bok-prawy',
        name: 'Bok prawy',
        height: height,
        depth: depth
    });

    // 3. Wieniec dolny
    // szerokość = szerokość szafki minus 2 × 18 mm
    // głębokość = głębokość szafki - 20 mm
    elements.push({
        id: 'wieniec-dolny',
        name: 'Wieniec dolny',
        width: width - 36,
        depth: depth - 20
    });

    // 4. WIENIEC GÓRNY / WIEŃCE GÓRNE
    if (isFullTop) {
        // ONE FULL TOP RIM
        elements.push({
            id: 'wieniec-gorny-pelny',
            name: 'Wieniec górny (pełny)',
            width: width - 36,
            depth: depth - 20 // Same depth as bottom rim (recessed for back)
        });
    } else {
        // TWO TOP RIMS (Standard)
        // szerokość = szerokość szafki minus 2 × 18 mm
        // głębokość = 100 mm (stała wartość)

        // pierwszy wieniec górny umieszczony przy przedniej krawędzi
        elements.push({
            id: 'wieniec-gorny-przod',
            name: 'Wieniec górny (przód)',
            width: width - 36,
            depth: 100
        });

        // drugi wieniec górny umieszczony przy tylnej krawędzi
        elements.push({
            id: 'wieniec-gorny-tyl',
            name: 'Wieniec górny (tył)',
            width: width - 36,
            depth: 100
        });
    }

    // 5. Plecy
    // usually W-4, H-4 based on existing logic inferred from cabinets.ts
    elements.push({
        id: 'plecy',
        name: 'Plecy',
        width: width - 4,
        height: height - 4
    });

    return elements;
}
