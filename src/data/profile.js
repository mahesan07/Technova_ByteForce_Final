export const profileData = {
  name: 'Surya Sharma',
  firstName: 'Surya',
  email: 'student@curiomath.com',
  studentId: 'CM2026001',
  grade: 'Grade 10 · Section B',
  level: 'Level 12',
  nextLevel: 'Level 13',
  levelProgress: 47,
  points: 1250,
  streak: 7,
  proficiency: 'Mathematics Level 1',
  completion: 85,
  joined: '24 March 2026',
  avatarColor: '#2563eb',
  school: 'CurioMath High School',
  bio: 'Mathematics enthusiast working towards an advanced mastery badge across all five courses.',
};

export const learningProgress = [
  { course: 'Algebra', progress: 72, status: 'In Progress' },
  { course: 'Geometry', progress: 48, status: 'In Progress' },
  { course: 'Calculus', progress: 15, status: 'In Progress' },
  { course: 'Statistics', progress: 100, status: 'Completed' },
  { course: 'Probability', progress: 0, status: 'Not Started' },
];

export const completedCourses = [
  { name: 'Statistics', badges: 4, accuracy: 86, completedOn: '26 Jul 2026' },
  { name: 'Number Systems', badges: 3, accuracy: 91, completedOn: '10 Jun 2026' },
];

export const assessmentSummary = [
  { name: 'Calculus Quiz 1', score: '36/48', grade: 'B', date: '18 Jul 2026' },
  { name: 'Geometry Unit Test 1', score: 'Awaiting', grade: '—', date: '22 Jul 2026' },
  { name: 'Algebra Graded Set 2', score: '41/50', grade: 'A', date: '05 Jul 2026' },
  { name: 'Statistics Quiz 1', score: '27/32', grade: 'A', date: '28 Jun 2026' },
];

export const achievements = [
  { id: 1, name: 'First Steps', desc: 'Completed first practice set', unlocked: true, tone: 'blue', icon: 'footprints' },
  { id: 2, name: 'Perfect Set', desc: 'Scored 100% in a practice set', unlocked: true, tone: 'green', icon: 'check' },
  { id: 3, name: 'Streak Master', desc: 'Practised 7 days in a row', unlocked: true, tone: 'orange', icon: 'flame' },
  { id: 4, name: 'Course Conqueror', desc: 'Completed a full course', unlocked: true, tone: 'purple', icon: 'trophy' },
  { id: 5, name: 'Top Performer', desc: 'Reached the class top 5', unlocked: false, tone: 'blue', icon: 'award' },
  { id: 6, name: 'Assessment Ace', desc: 'Scored above 90% in an assessment', unlocked: false, tone: 'green', icon: 'target' },
  { id: 7, name: 'Mistake Fixer', desc: 'Resolved 20 mistakes', unlocked: true, tone: 'red', icon: 'wrench' },
  { id: 8, name: 'Night Owl', desc: 'Practised after 9 PM', unlocked: false, tone: 'purple', icon: 'moon' },
];

export const notificationPrefs = [
  { id: 'np1', key: 'courses', label: 'Course updates', desc: 'New lessons and course milestones' },
  { id: 'np2', key: 'practice', label: 'Practice reminders', desc: 'Streak reminders and recommendations' },
  { id: 'np3', key: 'assessments', label: 'Assessment alerts', desc: 'Schedules, starting-soon and deadlines' },
  { id: 'np4', key: 'results', label: 'Results and feedback', desc: 'Published results and teacher remarks' },
  { id: 'np5', key: 'announcements', label: 'Teacher announcements', desc: 'Class-level announcements' },
  { id: 'np6', key: 'system', label: 'System updates', desc: 'Level ups and account notifications' },
];

export const teacherInfo = {
  name: 'Ms. R. Iyer',
  role: 'Head of Mathematics',
  subjects: ['Algebra', 'Calculus', 'Statistics'],
  email: 'r.iyer@curiomath.edu',
  officeHours: 'Mon–Fri · 2:00 PM – 4:00 PM',
  responseTime: 'Usually replies within 24 hours',
  avatarColor: '#7c3aed',
};

export const helpRequests = [
  {
    id: 'hr1',
    course: 'Algebra',
    topic: 'Quadratic Equations',
    subject: 'How to choose the right method?',
    message: 'I find it hard to decide between factorisation, completing the square and the quadratic formula.',
    date: '28 Jul 2026',
    status: 'Resolved',
    reply: 'Try factorisation first when the discriminant is a perfect square. Otherwise use the formula. We will practise this in class on Friday.',
  },
  {
    id: 'hr2',
    course: 'Calculus',
    topic: 'Limits',
    subject: 'Indeterminate forms',
    message: 'Why do we cancel factors in 0/0 limits? Can you explain with an example?',
    date: '30 Jul 2026',
    status: 'Replied',
    reply: '0/0 means both numerator and denominator vanish. Factoring the common term shows the behaviour near the point. Example: lim (x→2) (x²−4)/(x−2) = 4.',
  },
  {
    id: 'hr3',
    course: 'Geometry',
    topic: 'Circles',
    subject: 'Sector area derivation',
    message: 'Could you walk through why sector area is proportional to the angle?',
    date: 'Today',
    status: 'Pending',
    reply: null,
  },
];
