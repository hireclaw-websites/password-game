/**
 * The Password Game - Main JavaScript
 * A "guess the password" puzzle game with increasingly absurd requirements
 */

// Game state
let attempts = 0;
let currentRuleIndex = 0;
let hasWon = false;

// Get today's date in various formats
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return {
        full: `${year}-${month}-${day}`,
        short: `${month}/${day}/${year}`,
        european: `${day}/${month}/${year}`,
        year: String(year),
        month: month,
        day: day
    };
}

const todayDate = getTodayDate();

// Rules configuration
const rules = [
    {
        id: 1,
        text: "Your password must be at least 5 characters long.",
        check: (pwd) => pwd.length >= 5
    },
    {
        id: 2,
        text: "Your password must contain a number.",
        check: (pwd) => /\d/.test(pwd)
    },
    {
        id: 3,
        text: "Your password must contain an uppercase letter.",
        check: (pwd) => /[A-Z]/.test(pwd)
    },
    {
        id: 4,
        text: "Your password must contain a special character (!@#$%^&*()_+-=[]{}|;:,.<>?).",
        check: (pwd) => /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(pwd)
    },
    {
        id: 5,
        text: "Your password must contain a Roman numeral (I, V, X, L, C, D, M).",
        check: (pwd) => /[IVXLCDM]/.test(pwd)
    },
    {
        id: 6,
        text: "Your password must contain an emoji.",
        check: (pwd) => /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(pwd)
    },
    {
        id: 7,
        text: `Your password must contain today's date (${todayDate.full}, ${todayDate.short}, or ${todayDate.european}).`,
        check: (pwd) => {
            const datePatterns = [
                todayDate.full,
                todayDate.short,
                todayDate.european,
                todayDate.year + todayDate.month + todayDate.day,
                todayDate.day + todayDate.month + todayDate.year
            ];
            return datePatterns.some(pattern => pwd.includes(pattern));
        }
    },
    {
        id: 8,
        text: "Your password must contain a valid chess move notation (e.g., e4, Nf3, Qxd5, O-O, O-O-O).",
        check: (pwd) => {
            // Chess move patterns
            const chessPatterns = [
                /[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?/,
                /O-O(?:-O)?/,
                /[a-h][1-8]/  // Simple pawn moves like e4, d5
            ];
            return chessPatterns.some(pattern => pattern.test(pwd));
        }
    }
];

// DOM elements
const passwordInput = document.getElementById('password');
const rulesContainer = document.getElementById('rules-container');
const attemptCount = document.getElementById('attempt-count');
const winModal = document.getElementById('win-modal');
const finalPassword = document.getElementById('final-password');
const finalAttemptCount = document.getElementById('final-attempt-count');
const restartBtn = document.getElementById('restart-btn');

// Initialize the game
function initGame() {
    attempts = 0;
    currentRuleIndex = 0;
    hasWon = false;
    passwordInput.value = '';
    attemptCount.textContent = '0';
    winModal.classList.remove('show');
    renderRules();
    passwordInput.focus();
}

// Render rules
function renderRules() {
    rulesContainer.innerHTML = '';
    
    for (let i = 0; i <= currentRuleIndex && i < rules.length; i++) {
        const rule = rules[i];
        const ruleElement = document.createElement('div');
        ruleElement.className = 'rule active';
        ruleElement.id = `rule-${rule.id}`;
        
        ruleElement.innerHTML = `
            <div class="rule-number">${rule.id}</div>
            <div class="rule-text">${rule.text}</div>
            <div class="rule-status"></div>
        `;
        
        rulesContainer.appendChild(ruleElement);
    }
}

// Check if all active rules are satisfied
function checkRules(password) {
    let allSatisfied = true;
    
    for (let i = 0; i <= currentRuleIndex && i < rules.length; i++) {
        const rule = rules[i];
        const isSatisfied = rule.check(password);
        const ruleElement = document.getElementById(`rule-${rule.id}`);
        
        if (ruleElement) {
            if (isSatisfied) {
                ruleElement.classList.add('satisfied');
            } else {
                ruleElement.classList.remove('satisfied');
                allSatisfied = false;
            }
        }
    }
    
    return allSatisfied;
}

// Unlock next rule
function unlockNextRule() {
    if (currentRuleIndex < rules.length - 1) {
        currentRuleIndex++;
        renderRules();
        
        // Re-check all rules with current password
        checkRules(passwordInput.value);
    }
}

// Check win condition
function checkWin() {
    const password = passwordInput.value;
    const allSatisfied = checkRules(password);
    
    // Check if we should unlock next rule
    if (allSatisfied && currentRuleIndex < rules.length - 1) {
        unlockNextRule();
        return false;
    }
    
    // Check if all rules are satisfied and we've reached the last rule
    if (allSatisfied && currentRuleIndex === rules.length - 1) {
        return true;
    }
    
    return false;
}

// Handle win
function handleWin() {
    hasWon = true;
    finalPassword.textContent = passwordInput.value;
    finalAttemptCount.textContent = attempts;
    winModal.classList.add('show');
}

// Update attempts counter
function updateAttempts() {
    attempts++;
    attemptCount.textContent = attempts;
}

// Event listeners
passwordInput.addEventListener('input', () => {
    if (hasWon) return;
    
    const password = passwordInput.value;
    
    // Update attempts on first character
    if (password.length === 1 && attempts === 0) {
        updateAttempts();
    }
});

passwordInput.addEventListener('keydown', (e) => {
    if (hasWon) return;
    
    // Count attempts on Enter key
    if (e.key === 'Enter') {
        updateAttempts();
        
        const won = checkWin();
        if (won) {
            handleWin();
        }
    }
});

// Also check on input for real-time feedback
passwordInput.addEventListener('input', () => {
    if (hasWon) return;
    checkRules(passwordInput.value);
});

restartBtn.addEventListener('click', initGame);

// Initialize on load
initGame();
