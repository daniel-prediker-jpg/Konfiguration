document.addEventListener('DOMContentLoaded', () => {
    // --- Konstanten für die DOM-Elemente ---
    const ceilingExecution = document.getElementById('ceiling-execution');
    const ceilingConstructionContainer = document.getElementById('ceiling-construction-container');
    const paintType = document.getElementById('paint-type');
    const paintedSurfacesContainer = document.getElementById('painted-surfaces-container');
    const doorsContainer = document.getElementById('doors-container');
    const ventilationRadios = document.getElementsByName('ventilation');
    const ventilationDetails = document.getElementById('ventilation-details');
    const lightingRadios = document.getElementsByName('lighting');
    const lightingDetails = document.getElementById('lighting-details');
    const generateSummaryButton = document.getElementById('generate-summary');
    const summaryOutputContainer = document.getElementById('summary-output-container'); // Container für Output/Share-Buttons
    const summaryOutput = document.getElementById('summary-output');
    
    const ralColorInput = document.getElementById('ral-color');
    const requiredLuxInput = document.getElementById('required-lux');

    let doorCounter = 1; // Zähler für die höchste konfigurierte Türnummer

    // --- Allgemeine Hilfsfunktion für Sichtbarkeit ---
    const toggleVisibility = (element, condition) => {
        if (condition) {
            element.classList.remove('hidden');
        } else {
            element.classList.add('hidden');
        }
    };

    // --- 1. Kabinenaufbau Logik (Deckenaufbau) ---
    const updateCeilingConstruction = () => {
        const isCeiling = ceilingExecution.value === 'Mit Decke';
        toggleVisibility(ceilingConstructionContainer, isCeiling);
    };
    ceilingExecution.addEventListener('change', updateCeilingConstruction);

    // --- 2. Lackierungs-Logik (Lackierte Flächen) ---
    const updatePaintedSurfaces = () => {
        const isPainted = paintType.value !== 'Unbehandelt';
        toggleVisibility(paintedSurfacesContainer, isPainted);
        if (!isPainted) {
            ralColorInput.value = '';
        }
    };
    paintType.addEventListener('change', updatePaintedSurfaces);

    // --- 3. Belüftungs-Logik ---
    const updateVentilationDetails = () => {
        const isVentilation = Array.from(ventilationRadios).some(radio => radio.checked && radio.value === 'Ja');
        toggleVisibility(ventilationDetails, isVentilation);
        if (!isVentilation) {
            document.getElementById('air-volume').value = '';
            document.getElementById('fan-no').checked = true;
        }
    };
    ventilationRadios.forEach(radio => radio.addEventListener('change', updateVentilationDetails));

    // --- 4. Beleuchtungs-Logik ---
    const updateLightingDetails = () => {
        const isLighting = Array.from(lightingRadios).some(radio => radio.checked && radio.value === 'Ja');
        toggleVisibility(lightingDetails, isLighting);
        if (!isLighting) {
            requiredLuxInput.value = '';
        }
    };
    lightingRadios.forEach(radio => radio.addEventListener('change', updateLightingDetails));


    // --- 5. Türen/Tore Logik (Dynamisch) ---

    // Erstellt das HTML für eine neue Türgruppe
    const createDoorGroup = (doorNumber) => {
        return `
            <div class="door-group" id="door-group-${doorNumber}">
                <label for="door-type-${doorNumber}">Tür ${doorNumber}</label>
                <select id="door-type-${doorNumber}" class="door-type-select full-width-select" data-door-number="${doorNumber}">
                    <option value="ohne">ohne</option>
                    <option value="Flügeltür">Flügeltür</option>
                    <option value="Doppelflügeltür">Doppelflügeltür</option>
                    <option value="Schiebetür">Schiebetür</option>
                    <option value="Doppelschiebetür">Doppelschiebetür</option>
                    <option value="Hubtor">Hubtor</option>
                </select>
                <div class="door-dimensions hidden" id="door-dimensions-${doorNumber}">
                    <div class="input-group dimension-group">
                        <label for="door-length-${doorNumber}">Länge (mm)</label>
                        <input type="number" id="door-length-${doorNumber}" min="100" placeholder="900">
                    </div>
                    <div class="input-group dimension-group">
                        <label for="door-width-${doorNumber}">Breite (mm)</label>
                        <input type="number" id="door-width-${doorNumber}" min="100" placeholder="2000">
                    </div>
                </div>
            </div>
        `;
    };

    // Handler für die dynamische Erstellung/Anzeige von Türen
    const handleDoorChange = (event) => {
        const selectElement = event.target;
        const doorNumber = parseInt(selectElement.dataset.doorNumber);
        const selectedValue = selectElement.value;
        const dimensionsContainer = document.getElementById(`door-dimensions-${doorNumber}`);
        
        const hasDoor = selectedValue !== 'ohne';
        toggleVisibility(dimensionsContainer, hasDoor);

        const nextDoorNumber = doorNumber + 1;
        const nextDoorGroup = document.getElementById(`door-group-${nextDoorNumber}`);

        if (hasDoor) {
            // FALL 1: Tür ist konfiguriert -> Nächste Tür muss erstellt werden
            if (!nextDoorGroup) {
                // Nur wenn die nächste Tür noch nicht existiert
                doorCounter = nextDoorNumber;
                doorsContainer.insertAdjacentHTML('beforeend', createDoorGroup(doorCounter));
                // Event-Listener für das neu erstellte DropDown registrieren
                document.getElementById(`door-type-${doorCounter}`).addEventListener('change', handleDoorChange);
            }
        } else {
            // FALL 2: "ohne" ausgewählt -> Alle nachfolgenden Türen löschen
            let currentNumber = doorNumber + 1;
            while (currentNumber <= doorCounter) {
                const groupToRemove = document.getElementById(`door-group-${currentNumber}`);
                if (groupToRemove) {
                    groupToRemove.remove();
                }
                currentNumber++;
            }
            // Zähler auf die aktuelle Türnummer zurücksetzen, da alles danach gelöscht ist
            doorCounter = doorNumber;
        }
    };

    // Event-Listener für die erste Tür initialisieren
    document.getElementById('door-type-1').addEventListener('change', handleDoorChange);
    
    
    // --- 6. Zusammenfassungs-Logik ---
    const generateSummary = () => {
        // Daten für Türen sammeln
        const configuredDoors = [];
        for (let i = 1; i <= doorCounter; i++) {
            const doorTypeElement = document.getElementById(`door-type-${i}`);
            // Prüfen, ob das Element existiert (wichtig nach dem Löschen) und nicht "ohne" ist
            if (doorTypeElement && doorTypeElement.value !== 'ohne') {
                 configuredDoors.push({
                    'Typ': doorTypeElement.value,
                    'Länge': document.getElementById(`door-length-${i}`).value + ' mm',
                    'Breite': document.getElementById(`door-width-${i}`).value + ' mm'
                });
            }
        }
        
        // Daten sammeln
        const config = {
            'Kabinenart': document.getElementById('cabin-type').value,
            'Abmessungen': {
                'Länge': document.getElementById('length').value + ' mm',
                'Breite': document.getElementById('width').value + ' mm',
                'Höhe': document.getElementById('height').value + ' mm'
            },
            'Kabinenaufbau': {
                'Wandaufbau': document.getElementById('wall-construction').value,
                'Deckenausführung': ceilingExecution.value,
                'Deckenaufbau': (ceilingExecution.value === 'Mit Decke' ? document.getElementById('ceiling-construction').value : 'N/A')
            },
            'Lackierung': {
                'Lackierungstyp': paintType.value,
                'Lackierte Flächen': (paintType.value !== 'Unbehandelt' ? document.getElementById('painted-surfaces').value : 'N/A'),
                'RAL-Ton': ralColorInput.value || 'Nicht angegeben'
            },
            'Verglasungen': {
                'Stückzahl': document.getElementById('glazing-quantity').value,
                'Typ': document.getElementById('glazing-type').value
            },
            // Türen/Tore zusammenführen
            'Türen/Tore': configuredDoors.length > 0 ? configuredDoors.reduce((acc, door, index) => {
                acc[`Tür ${index + 1}`] = door;
                return acc;
            }, {}) : 'Ohne Türen/Tore',
            
            'Belüftung': {
                'Belüftung': Array.from(ventilationRadios).find(r => r.checked).value,
                ...(Array.from(ventilationRadios).find(r => r.checked).value === 'Ja' && {
                    'Luftmenge': document.getElementById('air-volume').value + ' m³/h',
                    'Ventilator': Array.from(document.getElementsByName('fan')).find(r => r.checked).value
                })
            },
            'Beleuchtung': {
                'Beleuchtung': Array.from(lightingRadios).find(r => r.checked).value,
                ...(Array.from(lightingRadios).find(r => r.checked).value === 'Ja' && {
                    'geforderte Lux': document.getElementById('required-lux').value
                })
            }
        };

        // Zusammenfassung formatieren
        let summaryText = 'Konfiguration Schallschutzkabine:\n\n';

        for (const section in config) {
            summaryText += `## ${section}\n`;
            if (typeof config[section] === 'string') {
                summaryText += `- ${config[section]}\n`;
            } else {
                for (const key in config[section]) {
                    if (typeof config[section][key] === 'object' && config[section][key] !== null) {
                        // Für die verschachtelten Tür-Details
                        summaryText += `- ${key}:\n`;
                        for (const detail in config[section][key]) {
                           summaryText += `  - ${detail}: ${config[section][key][detail]}\n`;
                        }
                    } else {
                       summaryText += `- ${key}: ${config[section][key]}\n`;
                    }
                }
            }
            summaryText += '\n';
        }
        
        summaryOutput.textContent = summaryText;
        toggleVisibility(summaryOutputContainer, true);
        
        // Grafik-Platzhalter aktualisieren
        const graphicPlaceholder = document.getElementById('cabin-graphic');
        graphicPlaceholder.innerHTML = `<p>Kabine: ${config['Abmessungen']['Länge']} x ${config['Abmessungen']['Breite']} x ${config['Abmessungen']['Höhe']}</p><p>Typ: ${config['Kabinenart']}</p>`;
    };
    
    generateSummaryButton.addEventListener('click', generateSummary);
    
    // --- 7. Teilen-Logik ---
    window.shareSummary = (medium) => {
        const summaryText = summaryOutput.textContent;
        const encodedText = encodeURIComponent(summaryText);
        
        if (medium === 'email') {
            const subject = encodeURIComponent('Konfiguration Schallschutzkabine');
            window.location.href = `mailto:?subject=${subject}&body=${encodedText}`;
        } else if (medium === 'whatsapp') {
            window.location.href = `https://wa.me/?text=${encodedText}`;
        }
    };

    // --- Initialisierung ---
    updateCeilingConstruction();
    updatePaintedSurfaces();
    updateVentilationDetails();
    updateLightingDetails();
    toggleVisibility(summaryOutputContainer, false); // Zusammenfassung initial verstecken
});