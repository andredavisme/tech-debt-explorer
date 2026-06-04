// ─── Questions ───────────────────────────────────────────────────────────────
const QUESTIONS = [
  // Expectation gap
  "What does 'technical debt' mean to you in the context of a business application, before any formal definition is introduced?",
  "How do you think the goals of a software vendor's sales team differ from the goals of the business buying the system?",
  "When a business purchases a CRM, ERP, or similar platform, what do they typically expect to happen immediately after go-live?",
  "What role do end users play in defining whether a business application succeeds or fails?",
  "Describe a situation—real or imagined—where misaligned expectations between a vendor, a business, and its users led to a poor outcome.",
  "If sales messaging drives the implementation, what risks does that create for the long-term health of the system?",
  "If end users are not represented strongly in the implementation process, what problems tend to emerge over time?",
  "How should the value of a business application be defined—by the buyer, the seller, or the user?",

  // Small-team reality
  "Describe what you think a 'utopian' business application team looks like in terms of roles, responsibilities, and process.",
  "What is the most realistic staffing scenario you would expect to find managing a CRM or ERP system in a small to mid-sized company?",
  "How does the number of people responsible for a system affect the quality of decisions made about that system?",
  "What does 'survivable governance' mean to you? How would you explain it to a non-technical business owner?",
  "If a small team can only spend 10–15 minutes per month on a specific system component, what does that tell you about that component's complexity?",
  "What habits or practices can a 1–3 person team realistically maintain without formal sprints or project management infrastructure?",

  // Preventing debt
  "What questions should be answered before any customization or configuration is added to a business application?",
  "How do poor naming conventions contribute to technical debt over time?",
  "What is the relationship between documentation and technical debt? Can too little documentation itself be a form of debt?",
  "Why is 'standard before custom' a useful principle in business application management?",
  "What would a lightweight pre-change review process look like for a small team?",
  "How does ownership—or lack of it—affect the long-term maintainability of a business system?",

  // Measuring debt
  "How would you measure the health of a business application without a large governance team?",
  "What signals would tell you that technical debt is growing faster than it is being managed?",
  "If you had to pick three metrics to track the state of a business application for a small team, what would they be and why?",
  "How does time-to-change—the time it takes to implement a new request—reflect the underlying state of a system?",
  "What is the difference between managing debt reactively versus proactively? What does each look like in practice?",

  // Success and outcomes
  "What does a healthy business application look like two years after go-live, assuming limited resources?",
  "Is zero technical debt a realistic or even desirable goal? Why or why not?",
  "How would you explain 'controlled debt accumulation' to a business stakeholder who just wants the system to work?",
  "What is the cost of ignoring technical debt in a business application for 3–5 years?",
  "What does success mean in a constrained-resource environment versus a fully staffed one?",

  // Broader ecosystem
  "How do data quality issues interact with and amplify technical debt in a business application?",
  "What role does user training and adoption play in either reducing or increasing technical debt?",
  "At what point should a business consider rebuilding rather than refactoring a struggling application?",
  "How can AI and automation tools both reduce and increase technical debt in a business application?",
  "What governance model would you recommend for a small team, a mid-sized team, and a mature enterprise team?"
];

// ─── State ────────────────────────────────────────────────────────────────────
const STATE_KEY = 'techDebtExplorer';

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STATE_KEY)) || { users: {}, answers: {} };
  } catch { return { users: {}, answers: {} }; }
}

function saveState(state) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

let state = loadState();
// state.users = { username: { passwordHash, answeredQuestions: [indices] } }
// state.answers = { questionIndex: [ answerText, ... ] }

let session = { username: null, queue: [] };

// ─── Simple hash (non-cryptographic, client-side only) ────────────────────────
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (Math.imul(31, hash) + str.charCodeAt(i)) | 0;
  }
  return hash.toString(36);
}

// ─── Screen routing ───────────────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ─── Shuffle ─────────────────────────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Login flow ───────────────────────────────────────────────────────────────
document.getElementById('btn-check-user').addEventListener('click', () => {
  const username = document.getElementById('username-input').value.trim();
  const err = document.getElementById('login-error');
  if (!username) { showError(err, 'Please enter a username.'); return; }
  err.classList.add('hidden');

  if (state.users[username]) {
    // Returning user
    document.getElementById('display-returning-username').textContent = username;
    showScreen('screen-returning-user');
  } else {
    // New user
    document.getElementById('display-new-username').textContent = username;
    showScreen('screen-new-user');
  }
  session.username = username;
});

document.getElementById('btn-create-user').addEventListener('click', () => {
  const pwd = document.getElementById('new-password-input').value;
  const err = document.getElementById('new-user-error');
  if (!pwd || pwd.length < 4) { showError(err, 'Password must be at least 4 characters.'); return; }
  err.classList.add('hidden');

  state.users[session.username] = { passwordHash: simpleHash(pwd), answeredQuestions: [] };
  saveState(state);
  startSession();
});

document.getElementById('btn-verify-user').addEventListener('click', () => {
  const pwd = document.getElementById('returning-password-input').value;
  const err = document.getElementById('returning-user-error');
  const user = state.users[session.username];
  if (simpleHash(pwd) !== user.passwordHash) { showError(err, 'Incorrect password. Please try again.'); return; }
  err.classList.add('hidden');
  startSession();
});

// ─── Session ──────────────────────────────────────────────────────────────────
function startSession() {
  const answered = state.users[session.username].answeredQuestions;
  const remaining = QUESTIONS.map((_, i) => i).filter(i => !answered.includes(i));
  session.queue = shuffle(remaining);

  document.getElementById('session-user-display').textContent = session.username;
  document.getElementById('nav-export').classList.remove('hidden');
  nextQuestion();
}

function nextQuestion() {
  if (session.queue.length === 0) {
    showScreen('screen-complete');
    return;
  }

  const idx = session.queue[0];
  const total = QUESTIONS.length;
  const done = state.users[session.username].answeredQuestions.length;

  document.getElementById('question-progress').textContent = `${done} of ${total} answered`;
  document.getElementById('q-number').textContent = idx + 1;
  document.getElementById('question-text').textContent = QUESTIONS[idx];
  document.getElementById('answer-input').value = '';
  document.getElementById('answer-error').classList.add('hidden');
  showScreen('screen-question');
}

document.getElementById('btn-submit-answer').addEventListener('click', () => {
  const answer = document.getElementById('answer-input').value.trim();
  const err = document.getElementById('answer-error');
  if (!answer) { showError(err, 'Please write an answer before submitting.'); return; }
  err.classList.add('hidden');

  const idx = session.queue.shift();
  // Store answer publicly (no username)
  if (!state.answers[idx]) state.answers[idx] = [];
  state.answers[idx].push(answer);
  // Mark as answered for this user
  state.users[session.username].answeredQuestions.push(idx);
  saveState(state);
  nextQuestion();
});

document.getElementById('btn-skip-question').addEventListener('click', () => {
  // Move to end of queue
  const idx = session.queue.shift();
  session.queue.push(idx);
  nextQuestion();
});

// ─── Complete screen ──────────────────────────────────────────────────────────
document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
document.getElementById('btn-view-board').addEventListener('click', renderBoard);

// ─── Public board ─────────────────────────────────────────────────────────────
function renderBoard() {
  const container = document.getElementById('board-content');
  container.innerHTML = '';

  QUESTIONS.forEach((q, i) => {
    const answers = state.answers[i] || [];
    const block = document.createElement('div');
    block.className = 'board-question-block';

    const toggle = document.createElement('div');
    toggle.className = 'board-question-toggle';
    toggle.innerHTML = `<span>${q}</span><span class="count">${answers.length} answer${answers.length !== 1 ? 's' : ''}</span>`;

    const answersDiv = document.createElement('div');
    answersDiv.className = 'board-answers';

    if (answers.length === 0) {
      answersDiv.innerHTML = '<div class="no-answers">No answers yet.</div>';
    } else {
      answers.forEach(a => {
        const card = document.createElement('div');
        card.className = 'answer-card';
        card.textContent = a;
        answersDiv.appendChild(card);
      });
    }

    toggle.addEventListener('click', () => {
      answersDiv.classList.toggle('open');
    });

    block.appendChild(toggle);
    block.appendChild(answersDiv);
    container.appendChild(block);
  });

  showScreen('screen-board');
}

document.getElementById('btn-back-from-board').addEventListener('click', () => {
  if (session.username && session.queue.length > 0) {
    showScreen('screen-question');
  } else if (session.username) {
    showScreen('screen-complete');
  } else {
    showScreen('screen-login');
  }
});

// ─── Global nav ───────────────────────────────────────────────────────────────
document.getElementById('nav-board').addEventListener('click', renderBoard);
document.getElementById('nav-export').addEventListener('click', exportCSV);

// ─── CSV Export ───────────────────────────────────────────────────────────────
function exportCSV() {
  const username = session.username;
  if (!username) return;

  const answered = state.users[username].answeredQuestions;
  const rows = [['Question #', 'Question', 'Your Answer']];

  answered.forEach(idx => {
    // Find the last answer at this index that belongs to this session
    // Since answers are anonymous, we export all answers for questions this user answered
    const allAnswers = state.answers[idx] || [];
    allAnswers.forEach(ans => {
      rows.push([
        idx + 1,
        `"${QUESTIONS[idx].replace(/"/g, '""')}"`,
        `"${ans.replace(/"/g, '""')}"`
      ]);
    });
  });

  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tech-debt-answers.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}
