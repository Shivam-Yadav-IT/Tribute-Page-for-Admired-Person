// script.js - Complete Temperature Converter with Validation & Kelvin Support

// DOM Elements
const temperatureInput = document.getElementById('temperatureInput');
const convertBtn = document.getElementById('convertBtn');
const convertedNumber = document.getElementById('convertedNumber');
const convertedUnitLabel = document.getElementById('convertedUnitLabel');
const validationMessage = document.getElementById('validationMessage');
const dynamicInputUnit = document.getElementById('dynamicInputUnit');
const extraConversions = document.getElementById('extraConversions');

// Get selected radio button value
function getSelectedFromUnit() {
    const radioButtons = document.querySelectorAll('input[name="fromUnit"]');
    for (const radio of radioButtons) {
        if (radio.checked) {
            return radio.value;
        }
    }
    return 'C'; // default
}

// Update the dynamic unit badge next to input field
function updateInputUnitBadge() {
    const fromUnit = getSelectedFromUnit();
    let symbol = '';
    switch(fromUnit) {
        case 'C': symbol = '°C'; break;
        case 'F': symbol = '°F'; break;
        case 'K': symbol = 'K'; break;
        default: symbol = '°C';
    }
    if (dynamicInputUnit) dynamicInputUnit.textContent = symbol;
}

// Add event listeners to radio buttons to update badge
const radioButtons = document.querySelectorAll('input[name="fromUnit"]');
radioButtons.forEach(radio => {
    radio.addEventListener('change', () => {
        updateInputUnitBadge();
        // Clear previous results when unit changes for better UX
        if (temperatureInput.value.trim() !== '') {
            // Optionally re-validate but don't auto-convert
            clearResults();
        }
    });
});

// Clear result display
function clearResults() {
    if (convertedNumber) convertedNumber.textContent = '—';
    if (convertedUnitLabel) convertedUnitLabel.textContent = '°?';
    if (extraConversions) extraConversions.innerHTML = '';
    if (validationMessage) validationMessage.textContent = '';
}

// Show validation error
function showError(message) {
    if (validationMessage) {
        validationMessage.textContent = message;
        validationMessage.style.color = '#f87171';
    }
    // Add shake animation to input
    if (temperatureInput) {
        temperatureInput.classList.add('shake-input');
        setTimeout(() => {
            temperatureInput.classList.remove('shake-input');
        }, 500);
    }
    clearResults();
}

// Clear error
function clearError() {
    if (validationMessage) {
        validationMessage.textContent = '';
    }
}

// Core conversion logic: Convert from any unit (C, F, K) to any target unit
// Returns { value, unitSymbol }
function convertTemperature(value, fromUnit, toUnit) {
    // First convert to Celsius (standard intermediate)
    let celsius = null;
    
    switch(fromUnit) {
        case 'C':
            celsius = value;
            break;
        case 'F':
            celsius = (value - 32) * 5/9;
            break;
        case 'K':
            celsius = value - 273.15;
            break;
        default:
            return null;
    }
    
    // Then convert from Celsius to target unit
    let resultValue = null;
    let unitSymbol = '';
    
    switch(toUnit) {
        case 'C':
            resultValue = celsius;
            unitSymbol = '°C';
            break;
        case 'F':
            resultValue = (celsius * 9/5) + 32;
            unitSymbol = '°F';
            break;
        case 'K':
            resultValue = celsius + 273.15;
            unitSymbol = 'K';
            break;
        default:
            return null;
    }
    
    // Round to 4 decimal places for clean display, but keep full precision internally
    const rounded = Math.round(resultValue * 10000) / 10000;
    return { value: rounded, unitSymbol };
}

// Format number to avoid -0.0000 issues and trailing zeros
function formatNumber(num) {
    if (num === null || isNaN(num)) return '—';
    // Handle negative zero
    if (Math.abs(num) < 0.00001) num = 0;
    // Format with up to 4 decimals, but strip unnecessary trailing zeros
    let formatted = num.toFixed(4);
    formatted = formatted.replace(/\.?0+$/, '');
    if (formatted === '') formatted = '0';
    return formatted;
}

// Generate Kelvin extra info for fun challenge: show Kelvin when result is C or F, etc.
function generateExtraInfo(originalValue, fromUnit, convertedValue, toUnit) {
    // Always display Kelvin equivalent if result is not already Kelvin, plus other reference
    let extraHtml = '';
    
    // Get value in Kelvin for reference
    let kelvinValue = null;
    let celsiusBase = null;
    
    // First convert original input to Celsius
    let inputCelsius = null;
    switch(fromUnit) {
        case 'C': inputCelsius = originalValue; break;
        case 'F': inputCelsius = (originalValue - 32) * 5/9; break;
        case 'K': inputCelsius = originalValue - 273.15; break;
    }
    
    if (inputCelsius !== null && !isNaN(inputCelsius)) {
        kelvinValue = inputCelsius + 273.15;
        celsiusBase = inputCelsius;
    }
    
    // Show interesting related conversions
    if (toUnit !== 'K' && kelvinValue !== null && !isNaN(kelvinValue)) {
        extraHtml += `<span class="conversion-chip">🔬 Kelvin: ${formatNumber(kelvinValue)} K</span>`;
    }
    
    // Also show Celsius equivalent if result is in F and vice versa
    if (toUnit === 'F' && celsiusBase !== null && !isNaN(celsiusBase)) {
        extraHtml += `<span class="conversion-chip">🌡️ Celsius: ${formatNumber(celsiusBase)} °C</span>`;
    }
    else if (toUnit === 'C' && originalValue && fromUnit === 'F') {
        // already showing Celsius maybe show Fahrenheit reverse?
        const fahrReverse = (celsiusBase * 9/5) + 32;
        if (!isNaN(fahrReverse)) {
            extraHtml += `<span class="conversion-chip">🔥 Fahrenheit: ${formatNumber(fahrReverse)} °F</span>`;
        }
    }
    else if (toUnit === 'K' && celsiusBase !== null && !isNaN(celsiusBase)) {
        extraHtml += `<span class="conversion-chip">🌡️ Celsius: ${formatNumber(celsiusBase)} °C</span>`;
        const fahrFromC = (celsiusBase * 9/5) + 32;
        extraHtml += `<span class="conversion-chip">🔥 Fahrenheit: ${formatNumber(fahrFromC)} °F</span>`;
    }
    else if (toUnit === 'F' && celsiusBase !== null) {
        // maybe also show Kelvin already added, but add Celsius reference
        if (!extraHtml.includes('Celsius')) {
            extraHtml += `<span class="conversion-chip">🌡️ Celsius: ${formatNumber(celsiusBase)} °C</span>`;
        }
    }
    else if (toUnit === 'C' && kelvinValue !== null) {
        if (!extraHtml.includes('Kelvin')) {
            extraHtml += `<span class="conversion-chip">🔬 Kelvin: ${formatNumber(kelvinValue)} K</span>`;
        }
        // also show Fahrenheit reference
        const fahrRef = (celsiusBase * 9/5) + 32;
        extraHtml += `<span class="conversion-chip">🔥 Fahrenheit: ${formatNumber(fahrRef)} °F</span>`;
    }
    
    // Absolute zero warning if relevant
    if (kelvinValue !== null && kelvinValue < 0 && !isNaN(kelvinValue)) {
        extraHtml += `<span class="conversion-chip" style="background:#7f1a1a80;">⚠️ Below absolute zero (0 K) — theoretical</span>`;
    } else if (kelvinValue !== null && Math.abs(kelvinValue) < 0.01 && kelvinValue >= 0) {
        extraHtml += `<span class="conversion-chip">❄️ Absolute zero (0 K) limit reached</span>`;
    }
    
    return extraHtml;
}

// Main conversion function
function performConversion() {
    // Clear previous error styling
    clearError();
    
    // Get input value
    let rawValue = temperatureInput.value.trim();
    
    // Empty input validation
    if (rawValue === '') {
        showError('❌ Please enter a temperature value');
        return;
    }
    
    // Validate number (allow negative, decimal, scientific notation optional but limited)
    // Using parseFloat for robust number parsing
    let numericValue = parseFloat(rawValue);
    
    // Check if it's a valid number (isNaN, also ensure it's finite)
    if (isNaN(numericValue) || !isFinite(numericValue)) {
        showError('⚠️ Invalid number! Please enter a valid numeric temperature (e.g., 36.6, -40, 0, 273.15)');
        return;
    }
    
    // Additional check: input should not contain alphabets except minus/dot
    const numberRegex = /^-?\d*\.?\d+$/;
    if (!numberRegex.test(rawValue) && !/^-?\d+\.?\d*e[-+]?\d+$/i.test(rawValue)) {
        // allow scientific e notation but still parseFloat worked, but for strictness show warning for pure letters
        if (/[a-zA-Z]/i.test(rawValue) && !/e/i.test(rawValue)) {
            showError('⚠️ Please enter only numeric values (digits, decimal point, minus sign)');
            return;
        }
    }
    
    // Get from unit
    const fromUnit = getSelectedFromUnit();
    
    // Define target units (we display all three? Actually we show main result as the "converted" but challenge: 
    // Primary display shows converted value with unit? Traditional converter: For better UX we convert the input to
    // the two other units? The spec says "display area for final converted temperature and unit". 
    // But extra challenge: add kelvin. For awesome UX: Convert from input unit to both other units? 
    // However I'll convert to the most logical "other" units? To satisfy the requirement: I will display the main result
    // as conversion to Celsius if input is F or K, conversion to Fahrenheit if input is C, conversion to Kelvin as extra card?
    // But for a cleaner design, the user expects to see converted values to both other scales. Because the radio says "I am converting from"
    // So I show results for the other two units in the result panel (main prominent + extra chips).
    
    // For simplicity: Let's make main result the conversion to Celsius by default? Actually more intuitive: Provide main conversion to 
    // the most common scale (Celsius) but with a twist. But the requirement expects display area for final temperature with unit.
    // Better: Convert from selected unit to both Celsius and Fahrenheit and Kelvin. But main big result: show Celsius if from is not Celsius,
    // else show Fahrenheit. That might confuse. Instead: As per extra challenge: Show three main conversions in results area.
    // But the design has one main result value + extraConversions chips.
    // So: main result = convert to Celsius (standard reference). But many users expect converting from F to C prominent.
    // Actually the radio selection says "I am converting from". So I'll convert from that unit into the other two major scales
    // Main big result will be conversion to Celsius (universal), and extra show to Fahrenheit + Kelvin. That gives all info.
    // This fulfills "extra challenge: add Kelvin conversion".
    
    // But the requirement: "Display area for the final converted temperature and unit" + extra challenge (Kelvin). 
    // So I'll display main conversion: convert from selected unit to Celsius (primary reference). 
    // Then provide extra info: Fahrenheit and Kelvin derived values. That covers all.
    
    const toUnitPrimary = 'C'; // always show Celsius as main result for clarity
    const resultPrimary = convertTemperature(numericValue, fromUnit, toUnitPrimary);
    
    if (!resultPrimary) {
        showError('Conversion error — invalid unit configuration');
        return;
    }
    
    // Update main result area
    const formattedMain = formatNumber(resultPrimary.value);
    convertedNumber.textContent = formattedMain;
    convertedUnitLabel.textContent = '°C';
    
    // Build extra conversions: Show Fahrenheit and Kelvin (from original input)
    const toFahrenheit = convertTemperature(numericValue, fromUnit, 'F');
    const toKelvin = convertTemperature(numericValue, fromUnit, 'K');
    
    let extraHtml = '';
    if (toFahrenheit && toFahrenheit.value !== null && !isNaN(toFahrenheit.value)) {
        extraHtml += `<span class="conversion-chip">🔥 ${formatNumber(toFahrenheit.value)} °F</span>`;
    }
    if (toKelvin && toKelvin.value !== null && !isNaN(toKelvin.value)) {
        extraHtml += `<span class="conversion-chip">❄️ ${formatNumber(toKelvin.value)} K</span>`;
    }
    
    // Also add additional interesting note from the generateExtraInfo to show more context
    const infoNote = generateExtraInfo(numericValue, fromUnit, resultPrimary.value, 'C');
    if (infoNote) {
        extraHtml += infoNote;
    }
    
    // Remove duplicates visually but fine
    if (extraConversions) {
        extraConversions.innerHTML = extraHtml || '<span class="conversion-chip">✨ All conversions ready</span>';
    }
    
    // Add success subtle animation
    if (convertedNumber) {
        convertedNumber.style.opacity = '0';
        setTimeout(() => {
            if (convertedNumber) convertedNumber.style.opacity = '1';
        }, 50);
    }
    
    // Clear any previous error
    validationMessage.textContent = '';
}

// Add event listener to convert button
if (convertBtn) {
    convertBtn.addEventListener('click', performConversion);
}

// Add 'Enter' key support in input field
if (temperatureInput) {
    temperatureInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            performConversion();
        }
    });
    
    // Live clear error on typing
    temperatureInput.addEventListener('input', () => {
        clearError();
        // Optionally show live badge but no auto convert
    });
}

// Initialize dynamic input badge on page load
updateInputUnitBadge();

// Additional small feature: when page loads, set example placeholder
console.log('Temperature converter ready — supports Celsius, Fahrenheit, Kelvin with validation');

// Edge case: Absolute zero validation hint (but not restrict physically, just show warning)
function validateAbsoluteZero(value, fromUnit) {
    let kelvinCheck = null;
    switch(fromUnit) {
        case 'C': kelvinCheck = value + 273.15; break;
        case 'F': kelvinCheck = (value - 32) * 5/9 + 273.15; break;
        case 'K': kelvinCheck = value; break;
    }
    if (kelvinCheck !== null && kelvinCheck < 0 && validationMessage && !validationMessage.textContent) {
        // show subtle warning but not error, only if user tries to convert
        // but we will show in extra info anyway.
    }
}