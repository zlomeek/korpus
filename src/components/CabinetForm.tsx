"use client";

import { Cabinet } from "@/data/cabinets";
import { calculateCabinet, PricingSettings, generateFixedElements } from "@/lib/calculate";
import { useState, useEffect } from "react";
import styles from "./CabinetForm.module.css";
import dynamic from 'next/dynamic';

// Dynamically import Szafka3D to avoid SSR issues with R3F
const Szafka3D = dynamic(() => import("./3D/Szafka3D"), { ssr: false });

interface CabinetFormProps {
    cabinet: Cabinet;
    settings: PricingSettings;
    onClose: () => void;
    onAddToCart: (cabinet: Cabinet, calculation: any) => void;
}

export default function CabinetForm({ cabinet, settings, onClose, onAddToCart }: CabinetFormProps) {
    // Initialize with fixed elements based on dimensions
    // We need to manage isFullTop state. We can add it to formData or a separate state.
    // Let's add it to formData by casting or extending.
    const [formData, setFormData] = useState<Cabinet & { isFullTop?: boolean; bodyColor?: string }>(() => ({
        ...cabinet,
        isFullTop: false,
        bodyColor: '#fefdf5', // Default Warm White (Alpine White equivalent for now)
        elements: generateFixedElements(cabinet.width, cabinet.height, cabinet.depth, false)
    }));

    const BODY_COLORS = [
        { name: 'Biel Alpejska', value: '#fefdf5' }, // Using the warm white we established
        { name: 'Kaszmir', value: '#d1c9bf' },
        { name: 'Antracyt', value: '#383838' }
    ];

    // Limits
    const LIMITS = {
        width: { min: 150, max: 1200 },
        height: { min: 250, max: 2700 },
        depth: { min: 300, max: 700 }
    };

    const [calculation, setCalculation] = useState(calculateCabinet(formData, settings));

    useEffect(() => {
        setCalculation(calculateCabinet(formData, settings));
    }, [formData, settings]);

    // Master dimension change handler
    const handleMasterDimChange = (field: 'width' | 'height' | 'depth', value: number) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            // Regenerate all elements based on new dimensions
            updated.elements = generateFixedElements(updated.width, updated.height, updated.depth);
            return updated;
        });
    };

    // Clamp values on blur to ensure they stay within limits
    const handleBlur = (field: 'width' | 'height' | 'depth') => {
        setFormData(prev => {
            let value = prev[field];
            const { min, max } = LIMITS[field];

            // Clamp value
            if (value < min) value = min;
            if (value > max) value = max;

            if (value !== prev[field]) {
                const updated = { ...prev, [field]: value };
                updated.elements = generateFixedElements(updated.width, updated.height, updated.depth, updated.isFullTop);
                return updated;
            }
            return prev;
        });
    };

    const handleFullTopChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const isFullTop = e.target.checked;
        setFormData(prev => {
            const updated = { ...prev, isFullTop };
            updated.elements = generateFixedElements(updated.width, updated.height, updated.depth, isFullTop);
            return updated;
        });
    };

    const handleColorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, bodyColor: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAddToCart(formData, calculation);
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0 }}>Edytuj szafkę: {cabinet.name}</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
                </div>

                <div className={styles.container}>
                    {/* Left Column: 3D Preview (R3F) */}
                    <div className={styles.previewColumn}>
                        <Szafka3D
                            width={formData.width}
                            height={formData.height}
                            depth={formData.depth}
                            isFullTop={formData.isFullTop}
                            bodyColor={formData.bodyColor}
                        />
                    </div>

                    {/* Right Column: Form Controls */}
                    <div className={styles.formColumn}>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

                            <div style={{ background: '#f0f9ff', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid #bae6fd' }}>
                                <h3 style={{ marginTop: 0, fontSize: '1rem', marginBottom: '0.5rem' }}>Wymiary Korpusu (Master)</h3>
                                <div className={styles.grid} style={{ marginBottom: 0 }}>
                                    <label>
                                        Szerokość (mm)
                                        <input
                                            type="number"
                                            min={LIMITS.width.min}
                                            max={LIMITS.width.max}
                                            value={formData.width}
                                            onChange={(e) => handleMasterDimChange('width', Number(e.target.value))}
                                            onBlur={() => handleBlur('width')}
                                        />
                                    </label>
                                    <label>
                                        Wysokość (mm)
                                        <input
                                            type="number"
                                            min={LIMITS.height.min}
                                            max={LIMITS.height.max}
                                            value={formData.height}
                                            onChange={(e) => handleMasterDimChange('height', Number(e.target.value))}
                                            onBlur={() => handleBlur('height')}
                                        />
                                    </label>
                                    <label>
                                        Głębokość (mm)
                                        <input
                                            type="number"
                                            min={LIMITS.depth.min}
                                            max={LIMITS.depth.max}
                                            value={formData.depth}
                                            onChange={(e) => handleMasterDimChange('depth', Number(e.target.value))}
                                            onBlur={() => handleBlur('depth')}
                                        />
                                    </label>
                                </div>

                                <div style={{ marginTop: '1rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.95rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.isFullTop || false}
                                            onChange={handleFullTopChange}
                                        />
                                        Pełny wieniec górny (płyta 18mm)
                                    </label>
                                </div>

                                <div style={{ marginTop: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        Kolor Korpusu
                                    </label>
                                    <select
                                        value={formData.bodyColor}
                                        onChange={handleColorChange}
                                        style={{
                                            width: '100%',
                                            padding: '0.5rem',
                                            border: '1px solid #ddd',
                                            borderRadius: '4px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {BODY_COLORS.map(color => (
                                            <option key={color.value} value={color.value}>
                                                {color.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className={styles.elementsList} style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', border: '1px solid #eee', borderRadius: '4px' }}>
                                <div style={{ padding: '0.5rem', background: '#f9f9f9', borderBottom: '1px solid #eee', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                    Lista Elementów (Automatyczna)
                                </div>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                    <tbody>
                                        {formData.elements.map((el) => {
                                            let dimensions = "";
                                            const name = el.name.toLowerCase();

                                            // Format based on element type
                                            if (name.includes('bok')) {
                                                // Sides: Height x Depth
                                                dimensions = `${el.height} x ${el.depth}`;
                                            } else if (name.includes('wieniec')) {
                                                // Rims: Width x Depth
                                                dimensions = `${el.width} x ${el.depth}`;
                                            } else if (name.includes('plecy')) {
                                                // Back: Height x Width
                                                dimensions = `${el.height} x ${el.width}`;
                                            } else {
                                                // Fallback
                                                dimensions = `${el.width || el.height} x ${el.depth || el.width}`;
                                            }

                                            return (
                                                <tr key={el.id} style={{ borderBottom: '1px solid #eee' }}>
                                                    <td style={{ padding: '0.5rem' }}>{el.name}</td>
                                                    <td style={{ padding: '0.5rem', textAlign: 'right', color: '#666' }}>
                                                        {dimensions} mm
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className={styles.summary}>
                                <p><strong>Kosztorys:</strong></p>
                                <p>Korpus ({calculation.totalM2Body.toFixed(3)} m²): {calculation.boardCost.toFixed(2)} PLN</p>
                                <p>Plecy ({calculation.totalM2Back.toFixed(3)} m²): {calculation.backCost.toFixed(2)} PLN</p>
                                <p>Nogi ({calculation.legsCount} szt.): {calculation.legsCost.toFixed(2)} PLN</p>
                                <p className={styles.total}>Razem: {calculation.total.toFixed(2)} PLN</p>
                            </div>

                            <div className={styles.actions}>
                                <button type="button" className="btn btn-secondary" onClick={onClose}>
                                    Anuluj
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Zapisz / Dodaj do koszyka
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div >
        </div >
    );
}
