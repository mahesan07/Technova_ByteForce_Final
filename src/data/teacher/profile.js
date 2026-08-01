export const teacherProfileDefaults = {
  personal: {
    name: 'Surya Ganesan',
    email: 'suryaag26@gmail.com',
    phone: '+91 98765 43210',
    school: 'CurioMath High School',
  },
  teaching: {
    role: 'Mathematics Teacher',
    teacherId: 'CMT2026001',
    department: 'Mathematics',
    experience: '8 years',
  },
  coursesManaged: [
    { name: 'Algebra', status: 'Published', students: 38 },
    { name: 'Geometry', status: 'Published', students: 31 },
    { name: 'Calculus', status: 'Draft', students: 22 },
    { name: 'Statistics', status: 'Published', students: 18 },
    { name: 'Probability', status: 'Published', students: 15 },
  ],
  settings: {
    emailReports: true,
    weeklyDigest: true,
    autoPublishResults: false,
  },
  notificationPrefs: [
    { id: 'tnp1', key: 'activity', label: 'Student activity alerts', desc: 'New levels completed and practice milestones' },
    { id: 'tnp2', key: 'support', label: 'Support requests', desc: 'When a student requests teacher help' },
    { id: 'tnp3', key: 'assessments', label: 'Assessment submissions', desc: 'Submitted assessments awaiting marking' },
    { id: 'tnp4', key: 'system', label: 'System updates', desc: 'Platform announcements and maintenance' },
  ],
};
