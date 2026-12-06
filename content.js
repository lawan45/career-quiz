// Scoring rules and result content. Option order never matters: each answer is stored as a category index 0-4.
const KEYS = ["build", "analyse", "create", "protect", "connect"];
const QUESTION_COUNT = 15;

const CATS = {
  build:   { name: "Build",   color: "#3B7BF5", summary: "You like making things work and seeing a result you built yourself.", jobs: ["Web developer", "Software or app developer", "No-code and automation builder"], step: "Build a one-page website about something you care about, using a free beginner course." },
  analyse: { name: "Analyse", color: "#12A594", summary: "You look for patterns, check the facts and enjoy explaining what the numbers mean.", jobs: ["Data analyst", "Research analyst", "AI response evaluator"], step: "Take a free spreadsheet course, then answer one real question with a small dataset." },
  create:  { name: "Create",  color: "#E04F96", summary: "You notice how things look and feel, and you like turning ideas into visuals.", jobs: ["UI/UX designer", "Graphic designer", "Video editor"], step: "Redesign one app screen you use every day and write down why each change helps." },
  protect: { name: "Protect", color: "#7A4DF0", summary: "You care about keeping people and information safe, and you spot what looks wrong.", jobs: ["Cybersecurity analyst", "Governance, risk and compliance (GRC)", "Fraud prevention and digital safety"], step: "Learn how phishing works, then teach one friend or relative to spot a fake message." },
  connect: { name: "Connect", color: "#D98A0F", summary: "You are at your best with people: explaining, persuading, organising and supporting.", jobs: ["Digital marketer", "Community manager", "Customer success or virtual assistant"], step: "Run a small online page or group for a month and track what people respond to." }
};

const COMBO = {
  "build+analyse": "Data engineering, automation and AI tools are worth a look.",
  "build+create": "Front-end development sits exactly between code and design.",
  "build+protect": "Secure software development and technical cybersecurity roles suit you.",
  "build+connect": "Product support, developer relations and no-code consulting fit well.",
  "analyse+create": "Data storytelling and research design bring numbers and visuals together.",
  "analyse+protect": "Threat, fraud and risk analysis put your pattern-spotting to work.",
  "analyse+connect": "Marketing analytics and user research turn data into decisions for people.",
  "create+protect": "Designing safe, clear products and security awareness campaigns suit you.",
  "create+connect": "Content creation, social media and brand storytelling are strong matches.",
  "protect+connect": "Security awareness training and digital safety education combine both strengths."
};

// answers: array of 15 integers, each 0-4. Returns scores, ranking and the two chosen skill areas.
function score(answers) {
  const scores = [0, 0, 0, 0, 0];
  answers.forEach(a => { scores[a]++; });
  const order = [0, 1, 2, 3, 4].sort((a, b) => scores[b] - scores[a] || a - b); // ties go to the earlier area
  const top = [KEYS[order[0]], KEYS[order[1]]];
  const pair = top.slice().sort((x, y) => KEYS.indexOf(x) - KEYS.indexOf(y)).join("+");
  return { scores, order, top, pair, close: scores[order[0]] - scores[order[1]] <= 1 };
}

function validAnswers(a) {
  return Array.isArray(a) && a.length === QUESTION_COUNT && a.every(n => Number.isInteger(n) && n >= 0 && n <= 4);
}

module.exports = { KEYS, CATS, COMBO, QUESTION_COUNT, score, validAnswers };
