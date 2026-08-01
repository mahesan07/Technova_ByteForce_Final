export const teacherProfile = {
  name: 'Surya Ganesan',
  firstName: 'Surya',
  email: 'suryaag26@gmail.com',
  role: 'Mathematics Teacher',
  teacherId: 'CMT2026001',
  department: 'Mathematics',
  coursesCreated: 5,
  activeStudents: 124,
  avatarColor: '#2563eb',
  joined: '12 January 2024',
};

export const teacherSummary = [
  { id: 'courses-created', icon: 'book', tone: 'blue', value: '5', label: 'Courses Created' },
  { id: 'active-courses', icon: 'play', tone: 'green', value: '4', label: 'Active Courses' },
  { id: 'total-students', icon: 'users', tone: 'purple', value: '124', label: 'Total Students' },
  { id: 'levels-completed', icon: 'trophy', tone: 'orange', value: '386', label: 'Levels Completed by Students' },
  { id: 'assessments-created', icon: 'clipboard', tone: 'red', value: '12', label: 'Assessments Created' },
  { id: 'avg-progress', icon: 'trending', tone: 'blue', value: '76%', label: 'Average Student Progress' },
];

export const teacherCourses = [
  {
    id: 'algebra',
    name: 'Algebra',
    level: 'Intermediate',
    enrolled: 38,
    lessons: 25,
    materials: 42,
    description:
      'Master linear and quadratic equations, functions, inequalities and algebraic problem solving.',
    status: 'Published',
    lastUpdated: '30 Jul 2026',
    chapters: 6,
    colorIndex: 0,
    owned: true,
  },
  {
    id: 'geometry',
    name: 'Geometry',
    level: 'Intermediate',
    enrolled: 31,
    lessons: 25,
    materials: 38,
    description: 'Shapes, coordinate geometry, measurement, transformations and proof.',
    status: 'Published',
    lastUpdated: '28 Jul 2026',
    chapters: 6,
    colorIndex: 1,
    owned: true,
  },
  {
    id: 'calculus',
    name: 'Calculus',
    level: 'Beginner',
    enrolled: 22,
    lessons: 20,
    materials: 34,
    description: 'Limits, continuity, derivatives, integrals and rates of change.',
    status: 'Draft',
    lastUpdated: '25 Jul 2026',
    chapters: 5,
    colorIndex: 2,
    owned: true,
  },
  {
    id: 'statistics',
    name: 'Statistics',
    level: 'Beginner',
    enrolled: 18,
    lessons: 20,
    materials: 29,
    description: 'Data collection, averages, distributions and interpretation.',
    status: 'Published',
    lastUpdated: '21 Jul 2026',
    chapters: 5,
    colorIndex: 3,
    owned: true,
  },
  {
    id: 'probability',
    name: 'Probability',
    level: 'Beginner',
    enrolled: 15,
    lessons: 18,
    materials: 26,
    description: 'Random events, outcomes, distributions and uncertainty.',
    status: 'Published',
    lastUpdated: '14 Jul 2026',
    chapters: 4,
    colorIndex: 4,
    owned: false,
  },
];

export const studentProgressOverview = [
  { id: 'active', icon: 'activity', tone: 'blue', value: '89', label: 'Students actively learning' },
  { id: 'completed', icon: 'trophy', tone: 'green', value: '64', label: 'Students who completed a level' },
  { id: 'support', icon: 'alert', tone: 'orange', value: '12', label: 'Students needing support' },
  { id: 'accuracy', icon: 'target', tone: 'purple', value: '74%', label: 'Average practice accuracy' },
  { id: 'assessment', icon: 'clipboard', tone: 'blue', value: '78%', label: 'Average assessment score' },
];

export const progressChart = {
  labels: ['Algebra', 'Geometry', 'Calculus', 'Statistics', 'Probability'],
  accuracy: [72, 68, 61, 79, 66],
  active: [38, 31, 22, 18, 15],
};

export const recentActivity = [
  { id: 'a1', student: 'Anu', text: 'completed Algebra Level 4', time: '10 min ago', tone: 'green' },
  { id: 'a2', student: 'Mahesh', text: 'completed Geometry Level 3', time: '25 min ago', tone: 'green' },
  { id: 'a3', student: 'Shanmathi', text: 'scored 90% in Calculus practice', time: '1 hour ago', tone: 'blue' },
  { id: 'a4', student: 'Rahul', text: 'completed 5 lessons this week', time: '3 hours ago', tone: 'purple' },
  { id: 'a5', student: 'Priya', text: 'requested teacher help', time: '5 hours ago', tone: 'orange' },
];

export const needingAttention = [
  { id: 's1', name: 'Kavya', weakTopic: 'Quadratic Equations', accuracy: 52, lastActive: '9 days ago', course: 'Algebra' },
  { id: 's2', name: 'Arjun', weakTopic: 'Limits', accuracy: 48, lastActive: '12 days ago', course: 'Calculus' },
  { id: 's3', name: 'Divya', weakTopic: 'Conditional Probability', accuracy: 55, lastActive: '6 days ago', course: 'Probability' },
  { id: 's4', name: 'Vikram', weakTopic: 'Coordinate Geometry', accuracy: 50, lastActive: '4 days ago', course: 'Geometry' },
  { id: 's5', name: 'Nithya', weakTopic: 'Data Interpretation', accuracy: 58, lastActive: '8 days ago', course: 'Statistics' },
];

export const recentlyEditedCourses = [
  { id: 'algebra', name: 'Algebra', lastEdited: '30 Jul 2026', status: 'Published' },
  { id: 'geometry', name: 'Geometry', lastEdited: '28 Jul 2026', status: 'Published' },
  { id: 'calculus', name: 'Calculus', lastEdited: '25 Jul 2026', status: 'Draft' },
];

export const upcomingAssessments = [
  { id: 'ta1', title: 'Algebra Graded Set 3', course: 'Algebra', date: '1 Aug 2026', time: '10:00 AM', assigned: 38 },
  { id: 'ta2', title: 'Geometry Unit Test 2', course: 'Geometry', date: '4 Aug 2026', time: '09:30 AM', assigned: 31 },
  { id: 'ta3', title: 'Calculus Quiz 2', course: 'Calculus', date: '6 Aug 2026', time: '11:00 AM', assigned: 22 },
  { id: 'ta4', title: 'Statistics Unit Test 2', course: 'Statistics', date: '8 Aug 2026', time: '09:00 AM', assigned: 18 },
];

export const quickActions = [
  { id: 'create', label: 'Create Course', path: '/teacher/courses/create', icon: 'plus', tone: 'blue' },
  { id: 'edit', label: 'Edit Course', path: '/teacher/courses/edit', icon: 'edit', tone: 'green' },
  { id: 'students', label: 'View Students', path: '/teacher/students', icon: 'users', tone: 'purple' },
  { id: 'leaderboard', label: 'View Leaderboard', path: '/teacher/leaderboard', icon: 'trophy', tone: 'orange' },
];
