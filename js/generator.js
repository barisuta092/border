// generator.js - Handles procedural generation of entrants and documents

const NATIONALITIES = [
    { name: "Arstotzka", cities: ["Oranda", "Vescillo", "Altan"] },
    { name: "Obrigistan", cities: ["Skal", "Lorndaz", "Merced"] },
    { name: "Kolechia", cities: ["Yurko", "Vedor", "West Grestin"] },
    { name: "Antegria", cities: ["St. Marmero", "Glorian", "Outer Wall"] },
    { name: "Republia", cities: ["True Glorian", "Lesrenadi", "Bostan"] },
    { name: "United Koba", cities: ["Koba City", "New Koba", "East Koba"] }
];

const FAKE_NATIONALITIES = ["Arstoztka", "Obligistan", "Cobrastan", "Republika"];

const NAMES = {
    first: ["Ivan", "Sergiu", "Igor", "Marta", "Elena", "Natalia", "Boris", "Vlad", "Olga", "Marina", "Yuri", "Katarina", "Dmitri", "Anna", "Piotr", "Sofia"],
    last: ["Smirnov", "Ivanov", "Kuznetsov", "Popov", "Sokolov", "Lebedev", "Kozlov", "Novikov", "Morozov", "Petrov", "Volkov", "Solovyov", "Vasiliev", "Zaitsev", "Pavlov"]
};

const PURPOSES = ["Transit", "Work", "Immigrate", "Visit"];
const DURATIONS = ["2 Days", "14 Days", "1 Month", "3 Months", "Forever"];

// Utility for RNG
export function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

export function generateDateString(baseYear, baseMonth, baseDay, offsetDays) {
    let d = new Date(baseYear, baseMonth - 1, baseDay);
    d.setDate(d.getDate() + offsetDays);
    let y = d.getFullYear();
    let m = String(d.getMonth() + 1).padStart(2, '0');
    let day = String(d.getDate()).padStart(2, '0');
    return `${y}.${m}.${day}`;
}

// Generate visual traits for the entrant
function generateFace() {
    return {
        id: randomInt(1, 1000), // Just to differentiate
        skinTone: randomElement(["#d2b48c", "#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#ffdbac"]),
        hairColor: randomElement(["#090806", "#2c222b", "#71635a", "#bfaf92", "#5e4b51", "#b55239", "#8d4a43"]),
        accessory: randomElement(["none", "glasses", "hat", "mask"])
    };
}

// Generate the whole entrant data structure
export function generateEntrant(currentDateStr, difficultyDay) {
    let nat = randomElement(NATIONALITIES);
    let firstName = randomElement(NAMES.first);
    let lastName = randomElement(NAMES.last);
    
    // Parse current date to use as base for expiry dates
    let [cy, cm, cd] = currentDateStr.split('.').map(Number);
    
    let isForged = Math.random() < Math.min(0.2 + (difficultyDay * 0.05), 0.6); // Base 20% + 5% per day, max 60%
    let isWanted = Math.random() < 0.05; // 5% chance to be wanted criminal
    
    let entrantDivs = [];
    
    // Core true identity
    let entrant = {
        trueName: `${lastName}, ${firstName}`,
        trueNationality: nat.name,
        trueFace: generateFace(),
        isForged: isForged,
        isWanted: isWanted,
        forgeries: [],
        documents: [],
        purpose: randomElement(PURPOSES),
        duration: randomElement(DURATIONS),
        contraband: (difficultyDay >= 3 && Math.random() < 0.3) // From day 3, 30% chance to have contraband
    };
    
    // Create base data for documents
    let passportData = {
        type: "Passport",
        name: entrant.trueName,
        nationality: entrant.trueNationality,
        issuingCity: randomElement(nat.cities),
        dob: generateDateString(cy - randomInt(18, 60), randomInt(1,12), randomInt(1,28), 0),
        sex: randomElement(["M", "F"]),
        exp: generateDateString(cy, cm, cd, randomInt(30, 3650)), // Valid by default
        photo: entrant.trueFace.id
    };

    let visaData = {
        type: "Entry Visa",
        name: entrant.trueName,
        passportNum: `${randomElement(["A", "B", "C", "D"])}${randomInt(1000, 9999)}`,
        purpose: entrant.purpose,
        duration: entrant.duration,
        exp: generateDateString(cy, cm, cd, randomInt(10, 365)) // Valid by default
    };
    
    passportData.passportNum = visaData.passportNum; // Ensure matching

    // Apply Forgeries if any
    if (isForged) {
        let forgeType = randomInt(1, 5);
        if (difficultyDay < 2) forgeType = randomInt(1, 2); // Simple forgeries early on
        
        switch(forgeType) {
            case 1: // Expired Passport
                passportData.exp = generateDateString(cy, cm, cd, -randomInt(1, 300));
                entrant.forgeries.push("Expired Passport");
                break;
            case 2: // Mismatch Name
                passportData.name = `${randomElement(NAMES.last)}, ${randomElement(NAMES.first)}`;
                entrant.forgeries.push("Invalid Name");
                break;
            case 3: // Fake Nationality
                passportData.nationality = randomElement(FAKE_NATIONALITIES);
                entrant.forgeries.push("Invalid Nationality");
                break;
            case 4: // Invalid City
                passportData.issuingCity = "NowhereCity";
                entrant.forgeries.push("Invalid Issuing City");
                break;
            case 5: // Wrong Photo (simulate by giving a different ID)
                passportData.photo = entrant.trueFace.id + 1; 
                entrant.forgeries.push("Invalid Photo");
                break;
        }
        
        // Sometimes double up on forgeries
        if (Math.random() < 0.2 && difficultyDay > 2) {
            visaData.purpose = randomElement(PURPOSES);
            entrant.forgeries.push("Mismatched Purpose");
        }
    }

    // Assign documents based on nationality and rules
    entrant.documents.push(passportData);
    
    // Foreigners need Entry Visa
    if (entrant.trueNationality !== "Arstotzka") {
        entrant.documents.push(visaData);
    }

    return entrant;
}

export function generateWantedList() {
    let criminal = {
        name: `${randomElement(NAMES.last)}, ${randomElement(NAMES.first)}`,
        face: generateFace()
    };
    return criminal;
}
