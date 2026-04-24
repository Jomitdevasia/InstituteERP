const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Helper to get default permissions based on role (view/edit structure)
function getDefaultPermissions(role) {
  const base = {
    dashboard: { view: true, edit: false },
    profile: { view: true, edit: false },
  };

  if (role === 'admin') {
    return {
      ...base,
      students: { view: true, edit: true },
      courses: { view: true, edit: true },
      teachers: { view: true, edit: true },
      schedule: { view: true, edit: true },
      exams: { view: true, edit: true },
      fees: { view: true, edit: true },
      finance: { view: true, edit: true },
      communication: { view: true, edit: true },
      reports: { view: true, edit: true },
      settings: { view: true, edit: true },
    };
  } else if (role === 'teacher') {
    return {
      ...base,
      students: { view: true, edit: false },
      schedule: { view: true, edit: false },
      exams: { view: true, edit: false },
      communication: { view: true, edit: false },
      courses: { view: false, edit: false },
      teachers: { view: false, edit: false },
      fees: { view: false, edit: false },
      finance: { view: false, edit: false },
      reports: { view: false, edit: false },
      settings: { view: false, edit: false },
    };
  } else if (role === 'student') {
    return {
      ...base,
      students: { view: false, edit: false },
      courses: { view: false, edit: false },
      teachers: { view: false, edit: false },
      schedule: { view: false, edit: false },
      exams: { view: false, edit: false },
      fees: { view: false, edit: false },
      finance: { view: false, edit: false },
      communication: { view: false, edit: false },
      reports: { view: false, edit: false },
      settings: { view: false, edit: false },
    };
  }
  return base;
}

// Mock database
const db = {
  users: [
    { id: 1, email: "admin@assisi.com", password: "password", name: "Admin User", role: "admin" },
    { id: 2, email: "teacher@assisi.com", password: "teacher123", name: "Prof. Suresh Menon", role: "teacher" },
    { id: 3, email: "student@assisi.com", password: "student123", name: "Anu George", role: "student", studentId: 1 },
  ],

  // Permissions overrides (admin can assign custom permissions)
  userPermissions: [],

  institute: {
    id: 1,
    name: "Assisi German Language Institute",
    address: "Pala, Kerala",
    phone: "+91 1234567890",
    email: "info@assisi.com",
    director: "Prof. Thomas Kurian",
    established: "2015",
    description: "We offer German language courses from A1 to C2 level.",
    logoUrl: null
  },

  financeTransactions: [
    {
      id: 1,
      date: "2026-04-01",
      description: "Course Fee - Anu George",
      amount: 5000,
      type: "income",
      category: "Course Fees",
      paymentMethod: "online",
      paymentGateway: "PayPal",
      transactionId: "PYPL-123456",
      status: "completed",
      studentId: 1,
    },
    {
      id: 2,
      date: "2026-04-05",
      description: "Teacher Salary - March",
      amount: -15000,
      type: "expense",
      category: "Salaries",
      paymentMethod: "offline",
      paymentGateway: null,
      transactionId: null,
      status: "completed",
    },
    {
      id: 3,
      date: "2026-04-10",
      description: "Online Course - Rahul Menon",
      amount: 6000,
      type: "income",
      category: "Course Fees",
      paymentMethod: "online",
      paymentGateway: "Stripe",
      transactionId: "STR-789012",
      status: "pending",
    },
    {
      id: 4,
      date: "2026-04-12",
      description: "Office Supplies",
      amount: -250,
      type: "expense",
      category: "Supplies",
      paymentMethod: "offline",
      paymentGateway: null,
      transactionId: null,
      status: "completed",
    },
  ],

  guardians: [
    { id: 1, guardianId: "G001", name: "John Mathew", phone: "9876543210", email: "john@example.com", address: "Pala", relationship: "Father" },
    { id: 2, guardianId: "G002", name: "Mary George", phone: "9988776655", email: "mary@example.com", address: "Kottayam", relationship: "Mother" }
  ],

  students: [
    { id: 1, studentId: "S001", name: "Anu George", dob: "2005-05-10", gender: "female", phone: "1234567890", email: "anu@example.com", address: "Pala", guardianId: 1, enrollmentDate: "2026-01-15", status: "active" },
    { id: 2, studentId: "S002", name: "Rahul Menon", dob: "2004-08-22", gender: "male", phone: "9876543210", email: "rahul@example.com", address: "Kottayam", guardianId: 2, enrollmentDate: "2026-02-10", status: "active" }
  ],

  courses: [
    { id: 1, name: "German A1", duration: "2 months", fee: 5000, teacherId: 1, description: "Beginner level", status: "active" },
    { id: 2, name: "German A2", duration: "2 months", fee: 6000, teacherId: 1, description: "Elementary level", status: "active" }
  ],

  staff: [
    { id: 1, name: "Prof. Suresh Menon", qualification: "M.A. German", phone: "9988776655", email: "suresh@assisi.com", subjects: "German A1, A2", joiningDate: "2020-06-01", employmentType: "full_time", address: "Pala" }
  ],

  teachers: [
    { id: 1, name: "Prof. Suresh Menon", qualification: "M.A. German", subjects: "German A1, A2", phone: "9988776655", email: "suresh@assisi.com", joiningDate: "2020-06-01", address: "Pala" },
    { id: 2, name: "Frau Anna Schmidt", qualification: "PhD German", subjects: "B1, B2", phone: "9876543210", email: "anna@assisi.com", joiningDate: "2021-08-15", address: "Kottayam" }
  ],

  teacherResources: [
    {
      id: 1,
      teacherId: 1,
      type: 'note',
      title: 'German A1 Grammar Notes',
      description: 'Complete grammar notes for A1 level',
      fileUrl: '/uploads/notes_a1.pdf',
      uploadedAt: '2026-04-10',
    },
    {
      id: 2,
      teacherId: 1,
      type: 'video',
      title: 'Pronunciation Practice',
      description: 'Video on correct pronunciation',
      fileUrl: 'https://www.youtube.com/watch?v=example',
      uploadedAt: '2026-04-12',
    },
    {
      id: 3,
      teacherId: 1,
      type: 'zoom',
      title: 'Weekly Class Link',
      description: 'Zoom link for Thursday class',
      fileUrl: 'https://zoom.us/j/123456789',
      uploadedAt: '2026-04-15',
    },
  ],

  schedule: [
    { id: 1, date: "2026-04-15", time: "09:00", kurs: "Deutsch A1.2", course: "101", room: "Schmidt", teacher: "Schmidt", status: "Läuft" },
    { id: 2, date: "2026-04-15", time: "10:30", kurs: "Deutsch B2.1", course: "203", room: "Meyer", teacher: "Meyer", status: "Geplant" },
  ],

  batches: [
    { id: 1, batchCode: "B001", courseId: 1, teacherId: 1, startDate: "2026-04-01", endDate: "2026-05-31", schedule: "Mon/Wed/Fri 5-7 PM", room: "Room 1", maxStudents: 20 }
  ],

  enrollments: [
    { id: 1, studentId: 1, courseId: 1, enrollmentDate: "2026-03-20", status: "active", dueDate: "2026-05-15" },
    { id: 2, studentId: 2, courseId: 2, enrollmentDate: "2026-03-25", status: "active", dueDate: "2026-06-10" },
  ],

  payments: [
    { id: 1, studentId: 1, courseId: 1, amount: 5000, date: "2026-03-25", method: "cash", receiptNo: "RCP001", status: "paid" },
  ],

  finance: {
    accounts: [
      { id: 1, name: "Main Account", type: "checking", balance: 12500.00, currency: "INR", isActive: true }
    ],
    categories: [
      { id: 1, name: "Course Fees", type: "income", isActive: true },
      { id: 2, name: "Salaries", type: "expense", isActive: true }
    ],
    transactions: [
      { id: 1, date: "2026-01-05", description: "Course fee - Anu George", amount: 5000.00, type: "income", category: "Course Fees", account: "Main Account", studentId: 1, referenceNumber: "FEE-001", notes: "" },
      { id: 2, date: "2026-01-25", description: "Teacher salary", amount: -15000.00, type: "expense", category: "Salaries", account: "Main Account", studentId: null, referenceNumber: "SAL-001", notes: "" }
    ],
    budgets: [
      { id: 1, category: "Salaries", amount: 30000, year: 2026 }
    ],
    reports: {
      monthlyIncome: [{ name: "Jan", value: 5000 }],
      monthlyExpense: [{ name: "Jan", value: 15000 }],
      categoryBreakdown: [{ name: "Course Fees", value: 5000 }, { name: "Salaries", value: 15000 }]
    }
  },

  events: [
    { id: 1, title: "German A1 Workshop", date: "2026-04-15", time: "10:00 AM", location: "Room 101", description: "Intensive grammar session", status: "upcoming", type: "workshop" },
    { id: 2, title: "Goethe Exam", date: "2026-05-20", time: "9:00 AM", location: "Exam Hall", description: "Official certification", status: "upcoming", type: "exam" }
  ],

  notices: [
    { id: 1, title: "Holiday Notice", content: "Institute closed on May 1st.", pinned: true, date: "2026-04-01", author: "Admin" }
  ],

  announcements: [
    {
      id: 1,
      heading: "Welcome to Assisi ERP",
      description: "The new institute management system is now live!",
      createdAt: "2026-04-24T10:00:00Z",
      pinned: true,
    },
    {
      id: 2,
      heading: "Holiday Notice",
      description: "Institute will remain closed on May 1st for Labour Day.",
      createdAt: "2026-04-24T10:00:00Z",
      pinned: false,
    },
  ],

  leads: [
    { id: 1, name: "Test Lead", email: "test@example.com", phone: "1234567890", courseInterest: "German A1", message: "Interested in weekend batch", status: "new", createdAt: "2026-04-01T10:00:00Z", notes: "" }
  ],

  exams: [
    {
      id: 1,
      name: "A1 Level Test",
      examDate: "2026-05-10",
      type: "written",
      maxMarks: 100,
      description: "End of course exam",
      courseId: 1,
      room: "Room 101",
      participants: 25
    },
  ],

  examResults: [
    { id: 1, examId: 1, studentId: 1, marks: 85 },
    { id: 2, examId: 1, studentId: 2, marks: 72 },
  ],

  attendance: [
    { id: 1, batchId: 1, studentId: 1, date: "2026-04-01", status: "present" }
  ],

  dashboard: {
    totalStudents: 2,
    totalCourses: 2,
    totalPayments: 5000,
    totalStaff: 1,
    recentActivities: [
      { id: 1, description: "New student enrolled: Anu George", user: "Admin", time: "2 hours ago" }
    ],
    upcomingEvents: [
      { id: 1, title: "German A1 Workshop", date: "2026-04-15", location: "Room 101", time: "10:00 AM" }
    ],
    monthlyStats: {
      students: { jan: 1, feb: 2, mar: 2 },
      payments: { jan: 5000, feb: 0, mar: 0 }
    }
  },

  reports: {
    monthlyEnrollments: [{ name: "Jan", value: 1 }, { name: "Feb", value: 1 }],
    studentGrowth: [{ period: "Jan", students: 1, newStudents: 1 }, { period: "Feb", students: 2, newStudents: 1 }],
    paymentTypes: [{ name: "Course Fees", value: 5000 }]
  },

  communicationHistory: [],
  communicationTemplates: []
};

// ============ AUTH ============
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (user) {
    let permissions = db.userPermissions.find(p => p.userId === user.id);
    if (!permissions) {
      permissions = { permissions: getDefaultPermissions(user.role) };
    }
    const { password, ...userWithoutPassword } = user;
    res.json({
      success: true,
      user: { ...userWithoutPassword, permissions: permissions.permissions },
      accessToken: 'mock-token',
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true });
});

// ============ INSTITUTE ============
app.get('/api/institute', (req, res) => { res.json(db.institute); });
app.put('/api/institute/update', (req, res) => {
  db.institute = { ...db.institute, ...req.body };
  res.json(db.institute);
});
app.get('/api/institute/stats', (req, res) => {
  res.json({ totalStudents: db.students.length, totalCourses: db.courses.length, totalTeachers: db.staff.length, activeBatches: db.batches.length });
});
app.post('/api/institute/upload-image', (req, res) => { res.json({ success: true }); });

// ============ SCHEDULE ============
app.get('/api/schedule', (req, res) => {
  const { date } = req.query;
  let schedule = db.schedule;
  if (date) schedule = schedule.filter(s => s.date === date);
  res.json(schedule);
});
app.get('/api/schedule/date/:date', (req, res) => {
  const { date } = req.params;
  res.json(db.schedule.filter(s => s.date === date));
});
app.get('/api/schedule/today', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  res.json(db.schedule.filter(s => s.date === today));
});
app.post('/api/schedule', (req, res) => {
  const newEntry = { id: db.schedule.length + 1, ...req.body };
  db.schedule.push(newEntry);
  res.status(201).json(newEntry);
});
app.put('/api/schedule/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.schedule.findIndex(s => s.id === id);
  if (index !== -1) {
    db.schedule[index] = { ...db.schedule[index], ...req.body };
    res.json(db.schedule[index]);
  } else {
    res.status(404).json({ message: 'Schedule entry not found' });
  }
});
app.delete('/api/schedule/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.schedule.findIndex(s => s.id === id);
  if (index !== -1) {
    db.schedule.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Schedule entry not found' });
  }
});

// ============ DYNAMIC FEE MANAGEMENT ============
function buildFeeRecords() {
  return db.enrollments.map(enrollment => {
    const student = db.students.find(s => s.id === enrollment.studentId);
    const course = db.courses.find(c => c.id === enrollment.courseId);
    if (!student || !course) return null;
    const payments = db.payments.filter(p => p.studentId === enrollment.studentId && p.courseId === enrollment.courseId);
    const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalFee = course.fee;
    let dueDate = enrollment.dueDate;
    if (!dueDate) dueDate = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
    return {
      id: enrollment.id,
      studentId: student.id,
      studentName: student.name,
      courseId: course.id,
      courseName: course.name,
      admissionFee: 0,
      courseFee: course.fee,
      totalFee,
      paidAmount,
      dueDate,
      status: paidAmount === 0 ? 'unpaid' : (paidAmount >= totalFee ? 'paid' : 'partial'),
    };
  }).filter(record => record !== null);
}

app.get('/api/student-fees', (req, res) => {
  const { status, studentId } = req.query;
  let fees = buildFeeRecords();
  if (status) fees = fees.filter(f => f.status === status);
  if (studentId) fees = fees.filter(f => f.studentId == studentId);
  res.json(fees);
});

app.post('/api/student-fees/pay', (req, res) => {
  const { studentId, courseId, amount, paymentMethod, referenceNumber, date } = req.body;
  const student = db.students.find(s => s.id === studentId);
  const course = db.courses.find(c => c.id === courseId);
  if (!student || !course) return res.status(404).json({ message: 'Student or course not found' });
  const newPayment = {
    id: db.payments.length + 1,
    studentId: parseInt(studentId),
    courseId: parseInt(courseId),
    amount: parseFloat(amount),
    date: date || new Date().toISOString().split('T')[0],
    method: paymentMethod,
    receiptNo: referenceNumber || `RCP-${Date.now()}`,
    status: 'paid',
  };
  db.payments.push(newPayment);
  const newTransaction = {
    id: db.financeTransactions.length + 1,
    date: newPayment.date,
    description: `Fee payment from ${student.name} for ${course.name}`,
    amount: parseFloat(amount),
    type: 'income',
    category: 'Course Fees',
    paymentMethod,
    paymentGateway: paymentMethod === 'online' ? 'Manual' : null,
    transactionId: referenceNumber || null,
    status: 'completed',
    studentId: student.id,
  };
  db.financeTransactions.push(newTransaction);
  res.json({ success: true, payment: newPayment });
});

app.get('/api/fee-summary', (req, res) => {
  const feeRecords = buildFeeRecords();
  const totalOutstanding = feeRecords.reduce((sum, f) => sum + (f.totalFee - f.paidAmount), 0);
  const totalCollected = feeRecords.reduce((sum, f) => sum + f.paidAmount, 0);
  const paidCount = feeRecords.filter(f => f.paidAmount >= f.totalFee).length;
  const partialCount = feeRecords.filter(f => f.paidAmount > 0 && f.paidAmount < f.totalFee).length;
  const unpaidCount = feeRecords.filter(f => f.paidAmount === 0).length;
  res.json({ totalOutstanding, totalCollected, totalDue: totalOutstanding, paidCount, partialCount, unpaidCount });
});

// ============ GUARDIANS ============
app.get('/api/guardians', (req, res) => { res.json({ guardians: db.guardians, total: db.guardians.length }); });
app.get('/api/guardians/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const guardian = db.guardians.find(g => g.id === id);
  guardian ? res.json(guardian) : res.status(404).json({ message: 'Guardian not found' });
});
app.post('/api/guardians/create', (req, res) => {
  const newGuardian = { id: db.guardians.length + 1, guardianId: `G${(db.guardians.length+1).toString().padStart(3,'0')}`, ...req.body };
  db.guardians.push(newGuardian);
  res.json(newGuardian);
});
app.put('/api/guardians/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.guardians.findIndex(g => g.id === id);
  if (index !== -1) {
    db.guardians[index] = { ...db.guardians[index], ...req.body };
    res.json(db.guardians[index]);
  } else {
    res.status(404).json({ message: 'Guardian not found' });
  }
});
app.delete('/api/guardians/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.guardians.findIndex(g => g.id === id);
  if (index !== -1) {
    db.guardians.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Guardian not found' });
  }
});

// ============ STUDENTS ============
app.get('/api/students', (req, res) => {
  const studentsWithCourse = db.students.map(student => {
    const enrollment = db.enrollments.find(e => e.studentId === student.id);
    const course = enrollment ? db.courses.find(c => c.id === enrollment.courseId) : null;
    return { ...student, courseName: course ? course.name : 'Not assigned' };
  });
  res.json({ students: studentsWithCourse, total: studentsWithCourse.length });
});
app.get('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const student = db.students.find(s => s.id === id);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  const enrollment = db.enrollments.find(e => e.studentId === id);
  const course = enrollment ? db.courses.find(c => c.id === enrollment.courseId) : null;
  res.json({
    ...student,
    courseId: enrollment?.courseId || null,
    courseName: course?.name || null,
    dueDate: enrollment?.dueDate || null,
  });
});
app.post('/api/students/create', (req, res) => {
  const { courseId, dueDate, ...studentData } = req.body;
  const newStudent = {
    id: db.students.length + 1,
    studentId: `S${(db.students.length+1).toString().padStart(3,'0')}`,
    ...studentData,
  };
  db.students.push(newStudent);
  if (courseId) {
    const newEnrollment = {
      id: db.enrollments.length + 1,
      studentId: newStudent.id,
      courseId: parseInt(courseId),
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'active',
      dueDate: dueDate || null,
    };
    db.enrollments.push(newEnrollment);
  }
  res.json(newStudent);
});
app.put('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { courseId, dueDate, ...studentData } = req.body;
  const index = db.students.findIndex(s => s.id === id);
  if (index === -1) return res.status(404).json({ message: 'Student not found' });
  db.students[index] = { ...db.students[index], ...studentData };
  const oldEnrollment = db.enrollments.find(e => e.studentId === id);
  const finalCourseId = courseId || oldEnrollment?.courseId;
  db.enrollments = db.enrollments.filter(e => e.studentId !== id);
  if (finalCourseId) {
    const newEnrollment = {
      id: db.enrollments.length + 1,
      studentId: id,
      courseId: parseInt(finalCourseId),
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'active',
      dueDate: dueDate || null,
    };
    db.enrollments.push(newEnrollment);
  }
  const updatedStudent = db.students[index];
  const enrollment = db.enrollments.find(e => e.studentId === id);
  const course = enrollment ? db.courses.find(c => c.id === enrollment.courseId) : null;
  res.json({
    ...updatedStudent,
    courseId: enrollment?.courseId || null,
    courseName: course?.name || null,
    dueDate: enrollment?.dueDate || null,
  });
});
app.delete('/api/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.students.findIndex(s => s.id === id);
  if (index !== -1) {
    db.students.splice(index, 1);
    db.enrollments = db.enrollments.filter(e => e.studentId !== id);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Student not found' });
  }
});
app.get('/api/students/:id/courses', (req, res) => {
  const studentId = parseInt(req.params.id);
  const enrollments = db.enrollments.filter(e => e.studentId === studentId);
  const courses = enrollments.map(e => {
    const course = db.courses.find(c => c.id === e.courseId);
    return { courseId: e.courseId, courseName: course?.name, enrollmentDate: e.enrollmentDate, status: e.status };
  });
  res.json(courses);
});
app.get('/api/students/:id/payments', (req, res) => {
  const studentId = parseInt(req.params.id);
  const payments = db.payments.filter(p => p.studentId === studentId);
  res.json(payments);
});
app.get('/api/students/export/pdf', (req, res) => { res.send(Buffer.from('mock pdf')); });
app.get('/api/students/statistics', (req, res) => {
  res.json({ total: db.students.length, active: db.students.filter(s => s.status === 'active').length, inactive: db.students.filter(s => s.status !== 'active').length });
});

// ============ COURSES ============
app.get('/api/courses', (req, res) => { res.json({ courses: db.courses, total: db.courses.length }); });
app.get('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const course = db.courses.find(c => c.id === id);
  course ? res.json(course) : res.status(404).json({ message: 'Course not found' });
});
app.post('/api/courses/create', (req, res) => {
  const newCourse = { id: db.courses.length + 1, ...req.body };
  db.courses.push(newCourse);
  res.json(newCourse);
});
app.put('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.courses.findIndex(c => c.id === id);
  if (index !== -1) {
    db.courses[index] = { ...db.courses[index], ...req.body };
    res.json(db.courses[index]);
  } else {
    res.status(404).json({ message: 'Course not found' });
  }
});
app.delete('/api/courses/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.courses.findIndex(c => c.id === id);
  if (index !== -1) {
    db.courses.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Course not found' });
  }
});
app.get('/api/courses/levels', (req, res) => { res.json(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']); });

// ============ FINANCE TRANSACTIONS ============
app.get('/api/finance/transactions', (req, res) => {
  let transactions = db.financeTransactions;
  const { type, category, paymentMethod, startDate, endDate } = req.query;
  if (type) transactions = transactions.filter(t => t.type === type);
  if (category) transactions = transactions.filter(t => t.category === category);
  if (paymentMethod) transactions = transactions.filter(t => t.paymentMethod === paymentMethod);
  if (startDate) transactions = transactions.filter(t => t.date >= startDate);
  if (endDate) transactions = transactions.filter(t => t.date <= endDate);
  transactions.sort((a,b) => new Date(b.date) - new Date(a.date));
  res.json(transactions);
});
app.get('/api/finance/transactions/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const transaction = db.financeTransactions.find(t => t.id === id);
  transaction ? res.json(transaction) : res.status(404).json({ message: 'Transaction not found' });
});
app.post('/api/finance/transactions', (req, res) => {
  const newId = db.financeTransactions.length + 1;
  const newTransaction = { id: newId, ...req.body, status: req.body.paymentMethod === 'online' ? 'pending' : 'completed' };
  db.financeTransactions.push(newTransaction);
  res.status(201).json(newTransaction);
});
app.put('/api/finance/transactions/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.financeTransactions.findIndex(t => t.id === id);
  if (index !== -1) {
    db.financeTransactions[index] = { ...db.financeTransactions[index], ...req.body };
    res.json(db.financeTransactions[index]);
  } else {
    res.status(404).json({ message: 'Transaction not found' });
  }
});
app.delete('/api/finance/transactions/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.financeTransactions.findIndex(t => t.id === id);
  if (index !== -1) {
    db.financeTransactions.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Transaction not found' });
  }
});
app.get('/api/finance/summary', (req, res) => {
  const { year, month } = req.query;
  let transactions = db.financeTransactions;
  if (year) transactions = transactions.filter(t => t.date.startsWith(year));
  if (month) transactions = transactions.filter(t => t.date.split('-')[1] === month.padStart(2,'0'));
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0);
  res.json({ totalIncome, totalExpense, netBalance: totalIncome - totalExpense, count: transactions.length });
});
app.get('/api/finance/monthly-stats', (req, res) => {
  const year = req.query.year || new Date().getFullYear();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const stats = months.map((month, idx) => {
    const monthNum = (idx+1).toString().padStart(2,'0');
    const transactions = db.financeTransactions.filter(t => t.date.startsWith(`${year}-${monthNum}`));
    const income = transactions.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + Math.abs(t.amount), 0);
    return { month, income, expense, net: income - expense };
  });
  res.json(stats);
});
app.get('/api/finance/export', (req, res) => {
  const content = `Finance Report\nGenerated: ${new Date().toISOString()}\n${JSON.stringify(db.financeTransactions)}`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=finance_report.pdf');
  res.send(Buffer.from(content));
});

// ============ STAFF ============
app.get('/api/staff', (req, res) => { res.json({ staff: db.staff, total: db.staff.length }); });
app.get('/api/staff/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const staff = db.staff.find(s => s.id === id);
  staff ? res.json(staff) : res.status(404).json({ message: 'Staff not found' });
});
app.post('/api/staff/create', (req, res) => {
  const newStaff = { id: db.staff.length + 1, ...req.body };
  db.staff.push(newStaff);
  res.json(newStaff);
});
app.put('/api/staff/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.staff.findIndex(s => s.id === id);
  if (index !== -1) {
    db.staff[index] = { ...db.staff[index], ...req.body };
    res.json(db.staff[index]);
  } else {
    res.status(404).json({ message: 'Staff not found' });
  }
});
app.delete('/api/staff/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.staff.findIndex(s => s.id === id);
  if (index !== -1) {
    db.staff.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Staff not found' });
  }
});
app.get('/api/staff/statistics', (req, res) => {
  res.json({ total: db.staff.length, fullTime: db.staff.filter(s => s.employmentType === 'full_time').length, partTime: db.staff.filter(s => s.employmentType === 'part_time').length });
});

// ============ TEACHERS ============
app.get('/api/teachers', (req, res) => { res.json({ teachers: db.teachers || [], total: db.teachers?.length || 0 }); });
app.get('/api/teachers/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const teacher = db.teachers?.find(t => t.id === id);
  teacher ? res.json(teacher) : res.status(404).json({ message: 'Teacher not found' });
});
app.post('/api/teachers/create', (req, res) => {
  const newTeacher = { id: (db.teachers?.length || 0) + 1, ...req.body };
  if (!db.teachers) db.teachers = [];
  db.teachers.push(newTeacher);
  res.json(newTeacher);
});
app.put('/api/teachers/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.teachers?.findIndex(t => t.id === id);
  if (index !== -1) {
    db.teachers[index] = { ...db.teachers[index], ...req.body };
    res.json(db.teachers[index]);
  } else {
    res.status(404).json({ message: 'Teacher not found' });
  }
});
app.delete('/api/teachers/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.teachers?.findIndex(t => t.id === id);
  if (index !== -1) {
    db.teachers.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Teacher not found' });
  }
});
app.get('/api/teachers/export/pdf', (req, res) => {
  const content = `Teachers List\nGenerated: ${new Date().toISOString()}\n${JSON.stringify(db.teachers)}`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=teachers.pdf');
  res.send(Buffer.from(content));
});

// ============ TEACHER RESOURCES ============
app.get('/api/teacher-resources/:teacherId', (req, res) => {
  const teacherId = parseInt(req.params.teacherId);
  const resources = db.teacherResources.filter(r => r.teacherId === teacherId);
  res.json(resources);
});
app.post('/api/teacher-resources', (req, res) => {
  const { teacherId, type, title, description, fileUrl } = req.body;
  const newResource = {
    id: db.teacherResources.length + 1,
    teacherId: parseInt(teacherId),
    type,
    title,
    description,
    fileUrl,
    uploadedAt: new Date().toISOString().split('T')[0],
  };
  db.teacherResources.push(newResource);
  res.status(201).json(newResource);
});
app.delete('/api/teacher-resources/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.teacherResources.findIndex(r => r.id === id);
  if (index !== -1) {
    db.teacherResources.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Resource not found' });
  }
});

// ============ EXAMS (FIXED ENDPOINTS) ============
app.get('/api/exams', (req, res) => {
  const examsWithCourse = db.exams.map(exam => {
    const course = db.courses.find(c => c.id === exam.courseId);
    return { ...exam, course: course?.name || 'Unknown' };
  });
  res.json(examsWithCourse);
});
app.get('/api/exams/upcoming', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const upcoming = db.exams.filter(exam => exam.examDate >= today);
  const upcomingWithCourse = upcoming.map(exam => {
    const course = db.courses.find(c => c.id === exam.courseId);
    return { ...exam, course: course?.name || 'Unknown' };
  });
  res.json(upcomingWithCourse);
});
app.get('/api/exams/types', (req, res) => { res.json(['written', 'oral', 'practical']); });
app.get('/api/exams/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const exam = db.exams.find(e => e.id === id);
  if (exam) {
    const course = db.courses.find(c => c.id === exam.courseId);
    res.json({ ...exam, course: course?.name || 'Unknown' });
  } else {
    res.status(404).json({ message: 'Exam not found' });
  }
});
app.post('/api/exams', (req, res) => {
  const newExam = { id: db.exams.length + 1, ...req.body };
  db.exams.push(newExam);
  res.status(201).json(newExam);
});
app.put('/api/exams/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.exams.findIndex(e => e.id === id);
  if (index !== -1) {
    db.exams[index] = { ...db.exams[index], ...req.body };
    res.json(db.exams[index]);
  } else {
    res.status(404).json({ message: 'Exam not found' });
  }
});
app.delete('/api/exams/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.exams.findIndex(e => e.id === id);
  if (index !== -1) {
    db.exams.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Exam not found' });
  }
});

// GET exam results (matches frontend API: examsAPI.getExamResults)
app.get('/api/exams/:examId/results', (req, res) => {
  const examId = parseInt(req.params.examId);
  const results = db.examResults.filter(r => r.examId === examId);
  const enriched = results.map(r => {
    const student = db.students.find(s => s.id === r.studentId);
    return { ...r, studentName: student ? student.name : 'Unknown', studentIdNumber: student ? student.studentId : 'N/A' };
  });
  res.json(enriched);
});

// POST enter marks (matches frontend: examsAPI.enterMarks(examId, studentId, { marks }))
app.post('/api/exams/:examId/marks/:studentId', (req, res) => {
  const examId = parseInt(req.params.examId);
  const studentId = parseInt(req.params.studentId);
  const { marks } = req.body;
  const existingIndex = db.examResults.findIndex(r => r.examId === examId && r.studentId === studentId);
  if (existingIndex !== -1) {
    db.examResults[existingIndex].marks = marks;
  } else {
    const newId = db.examResults.length + 1;
    db.examResults.push({ id: newId, examId, studentId, marks });
  }
  res.json({ success: true });
});

// GET exam summary report (used by ExamReportsPage)
app.get('/api/exams/reports/summary', (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();
  // Filter exams by year (examDate format 'YYYY-MM-DD')
  const examsInYear = db.exams.filter(e => e.examDate.startsWith(year.toString()));
  const totalExams = examsInYear.length;
  // Get results for these exams
  const examIds = examsInYear.map(e => e.id);
  const results = db.examResults.filter(r => examIds.includes(r.examId));
  const totalStudents = [...new Set(results.map(r => r.studentId))].length;
  let avgScore = 0;
  if (results.length > 0) {
    avgScore = results.reduce((sum, r) => sum + r.marks, 0) / results.length;
  }
  // Simple pass rate: marks >= 50% of exam's maxMarks
  let passedCount = 0;
  results.forEach(r => {
    const exam = db.exams.find(e => e.id === r.examId);
    if (exam && r.marks >= exam.maxMarks / 2) passedCount++;
  });
  const passRate = results.length > 0 ? (passedCount / results.length) * 100 : 0;
  // Prepare chart data (average marks per exam for the year)
  const chartData = examsInYear.map(exam => {
    const examResults = db.examResults.filter(r => r.examId === exam.id);
    const avgExamMark = examResults.length > 0
      ? examResults.reduce((s, r) => s + r.marks, 0) / examResults.length
      : 0;
    return { name: exam.name, value: avgExamMark };
  });
  res.json({
    totalExams,
    totalStudents,
    averageScore: avgScore,
    passRate,
    chartData,
  });
});

// ============ ATTENDANCE ============
app.get('/api/attendance/batch/:batchId', (req, res) => {
  const batchId = parseInt(req.params.batchId);
  const { date } = req.query;
  const records = db.attendance.filter(a => a.batchId === batchId && a.date === date);
  res.json(records);
});
app.post('/api/attendance/batch/:batchId', (req, res) => {
  const { batchId } = req.params;
  const { date, attendance } = req.body;
  db.attendance = db.attendance.filter(a => !(a.batchId == batchId && a.date === date));
  attendance.forEach(att => {
    db.attendance.push({ id: db.attendance.length + 1, batchId: parseInt(batchId), studentId: att.studentId, date, status: att.status });
  });
  res.json({ success: true });
});

// ============ NOTICES ============
app.get('/api/notices', (req, res) => { res.json({ notices: db.notices, total: db.notices.length }); });
app.get('/api/notices/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const notice = db.notices.find(n => n.id === id);
  notice ? res.json(notice) : res.status(404).json({ message: 'Notice not found' });
});
app.post('/api/notices/create', (req, res) => {
  const newNotice = { id: db.notices.length + 1, ...req.body };
  db.notices.push(newNotice);
  res.json(newNotice);
});
app.put('/api/notices/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.notices.findIndex(n => n.id === id);
  if (index !== -1) {
    db.notices[index] = { ...db.notices[index], ...req.body };
    res.json(db.notices[index]);
  } else {
    res.status(404).json({ message: 'Notice not found' });
  }
});
app.delete('/api/notices/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.notices.findIndex(n => n.id === id);
  if (index !== -1) {
    db.notices.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Notice not found' });
  }
});
app.get('/api/notices/pinned', (req, res) => { res.json(db.notices.filter(n => n.pinned)); });


// ============ ANNOUNCEMENTS (News & Announcements) ============
app.get('/api/announcements', (req, res) => {
  // Return all announcements, newest first
  const sorted = [...db.announcements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(sorted);
});

app.get('/api/announcements/pinned', (req, res) => {
  const pinned = db.announcements.filter(a => a.pinned === true);
  res.json(pinned);
});

app.post('/api/announcements', (req, res) => {
  const { heading, description, pinned } = req.body;
  const newAnnouncement = {
    id: db.announcements.length + 1,
    heading,
    description,
    pinned: pinned || false,
    createdAt: new Date().toISOString(),
  };
  db.announcements.push(newAnnouncement);
  res.status(201).json(newAnnouncement);
});

app.put('/api/announcements/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.announcements.findIndex(a => a.id === id);
  if (index !== -1) {
    db.announcements[index] = { ...db.announcements[index], ...req.body };
    res.json(db.announcements[index]);
  } else {
    res.status(404).json({ message: 'Announcement not found' });
  }
});

app.delete('/api/announcements/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = db.announcements.findIndex(a => a.id === id);
  if (index !== -1) {
    db.announcements.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: 'Announcement not found' });
  }
});

// ============ COMMUNICATION MODULE ============
app.get('/api/communication/students-by-course/:courseId', (req, res) => {
  const courseId = parseInt(req.params.courseId);
  const enrollments = db.enrollments.filter(e => e.courseId === courseId);
  const students = enrollments.map(e => {
    const student = db.students.find(s => s.id === e.studentId);
    return { id: student.id, name: student.name, phone: student.phone, email: student.email };
  });
  res.json(students);
});
app.get('/api/reports/enrollments-by-course', (req, res) => {
  const courseCount = {};
  db.enrollments.forEach(enrollment => {
    const course = db.courses.find(c => c.id === enrollment.courseId);
    if (course) {
      courseCount[course.name] = (courseCount[course.name] || 0) + 1;
    }
  });
  const data = Object.entries(courseCount).map(([name, value]) => ({ name, value }));
  res.json(data);
});
app.get('/api/communication/students-by-teacher/:teacherId', (req, res) => {
  const teacherId = parseInt(req.params.teacherId);
  const coursesTaught = db.courses.filter(c => c.teacherId === teacherId).map(c => c.id);
  const enrollments = db.enrollments.filter(e => coursesTaught.includes(e.courseId));
  const students = enrollments.map(e => {
    const student = db.students.find(s => s.id === e.studentId);
    return { id: student.id, name: student.name, phone: student.phone, email: student.email };
  });
  const unique = Array.from(new Map(students.map(s => [s.id, s])).values());
  res.json(unique);
});
app.post('/api/communication/send', (req, res) => {
  const { channel, recipients, message } = req.body;
  const notification = {
    id: db.communicationHistory.length + 1,
    channel,
    recipients: recipients.map(r => r.id || r),
    message,
    sentAt: new Date().toISOString(),
    status: 'sent',
  };
  db.communicationHistory.push(notification);
  console.log(`📨 ${channel.toUpperCase()} message sent to ${recipients.length} recipient(s)`);
  res.json({ success: true, notification });
});
app.get('/api/communication/history', (req, res) => {
  res.json(db.communicationHistory);
});
app.get('/api/communication/templates', (req, res) => {
  res.json(db.communicationTemplates);
});

// ============ PERMISSIONS MANAGEMENT ============
app.get('/api/users', (req, res) => {
  const users = db.users.map(({ password, ...rest }) => rest);
  res.json(users);
});
app.get('/api/users/:id/permissions', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  let permissions = db.userPermissions.find(p => p.userId === userId);
  if (!permissions) {
    permissions = { permissions: getDefaultPermissions(user.role) };
  }
  res.json(permissions);
});
app.put('/api/users/:id/permissions', (req, res) => {
  const userId = parseInt(req.params.id);
  const { permissions } = req.body;
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const index = db.userPermissions.findIndex(p => p.userId === userId);
  const newPerm = { userId, role: user.role, permissions };
  if (index !== -1) {
    db.userPermissions[index] = newPerm;
  } else {
    db.userPermissions.push(newPerm);
  }
  res.json(newPerm);
});

// ============ STUDENT PROFILE ============
app.get('/api/student/profile', (req, res) => {
  const studentId = 1; // mock
  const student = db.students.find(s => s.id === studentId);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  const enrollments = db.enrollments.filter(e => e.studentId === studentId);
  const courses = enrollments.map(e => {
    const course = db.courses.find(c => c.id === e.courseId);
    return {
      courseId: course.id,
      courseName: course.name,
      enrollmentDate: e.enrollmentDate,
      status: e.status,
      dueDate: e.dueDate,
      fee: course.fee,
      teacherId: course.teacherId,
    };
  });
  const payments = db.payments.filter(p => p.studentId === studentId);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalFees = courses.reduce((sum, c) => sum + c.fee, 0);
  const teacherIds = [...new Set(courses.map(c => c.teacherId))];
  let resources = [];
  for (const tid of teacherIds) {
    const teacher = db.teachers.find(t => t.id === tid);
    const teacherResources = db.teacherResources.filter(r => r.teacherId === tid);
    resources.push(...teacherResources.map(r => ({ ...r, teacherName: teacher?.name })));
  }
  res.json({
    student,
    courses,
    payments,
    totalPaid,
    totalFees,
    outstanding: totalFees - totalPaid,
    resources,
  });
});

// ============ TEACHER PROFILE ============
app.get('/api/teacher/profile', (req, res) => {
  const teacherId = 1; // mock
  const teacher = db.teachers.find(t => t.id === teacherId);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  const resources = db.teacherResources.filter(r => r.teacherId === teacherId);
  res.json({ teacher, resources });
});

// ============ TEACHER'S STUDENTS ============
app.get('/api/teacher/students', (req, res) => {
  const teacherId = 1;
  const coursesTaught = db.courses.filter(c => c.teacherId === teacherId).map(c => c.id);
  const enrollments = db.enrollments.filter(e => coursesTaught.includes(e.courseId));
  const studentIds = [...new Set(enrollments.map(e => e.studentId))];
  const students = studentIds.map(id => db.students.find(s => s.id === id));
  res.json(students);
});

// ============ START SERVER ============
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 MOCK BACKEND SERVER (ASSISI INSTITUTE) IS RUNNING!');
  console.log('='.repeat(60));
  console.log(`📍 Server URL: http://localhost:${PORT}`);
  console.log('\n📋 TEST CREDENTIALS:');
  console.log('   ┌─────────────────────────────────────┐');
  console.log('   │ Email: admin@assisi.com            │');
  console.log('   │ Password: password                  │');
  console.log('   ├─────────────────────────────────────┤');
  console.log('   │ Email: teacher@assisi.com          │');
  console.log('   │ Password: teacher123                │');
  console.log('   ├─────────────────────────────────────┤');
  console.log('   │ Email: student@assisi.com          │');
  console.log('   │ Password: student123                │');
  console.log('   └─────────────────────────────────────┘');
  console.log('\n📊 API ENDPOINTS:');
  console.log('   POST   /api/auth/login');
  console.log('   POST   /api/auth/logout');
  console.log('   GET    /api/institute');
  console.log('   GET    /api/guardians');
  console.log('   POST   /api/guardians/create');
  console.log('   GET    /api/students');
  console.log('   POST   /api/students/create');
  console.log('   GET    /api/courses');
  console.log('   POST   /api/courses/create');
  console.log('   GET    /api/payments');
  console.log('   POST   /api/payments/create');
  console.log('   GET    /api/staff');
  console.log('   POST   /api/staff/create');
  console.log('   GET    /api/teachers');
  console.log('   POST   /api/teachers/create');
  console.log('   GET    /api/teachers/:id');
  console.log('   PUT    /api/teachers/:id');
  console.log('   DELETE /api/teachers/:id');
  console.log('   GET    /api/exams');
  console.log('   GET    /api/attendance');
  console.log('   GET    /api/notices');
  console.log('   GET    /api/registration/leads');
  console.log('   GET    /api/communication/students-by-course/:courseId');
  console.log('   GET    /api/communication/students-by-teacher/:teacherId');
  console.log('   POST   /api/communication/send');
  console.log('   GET    /api/communication/history');
  console.log('   GET    /api/users');
  console.log('   GET    /api/users/:id/permissions');
  console.log('   PUT    /api/users/:id/permissions');
  console.log('   GET    /api/student/profile');
  console.log('   GET    /api/teacher/profile');
  console.log('   GET    /api/teacher/students');
  console.log('   --- Finance Module ---');
  console.log('   --- Events Module ---');
  console.log('\n📊 DATA SUMMARY:');
  console.log(`   👥 Guardians: ${db.guardians.length}`);
  console.log(`   🧑‍🎓 Students: ${db.students.length}`);
  console.log(`   📚 Courses: ${db.courses.length}`);
  console.log(`   💰 Payments: ${db.payments.length}`);
  console.log(`   🧑‍🏫 Staff: ${db.staff.length}`);
  console.log(`   📝 Exams: ${db.exams.length}`);
  console.log(`   📢 Notices: ${db.notices.length}`);
  console.log(`   🧾 Leads: ${db.leads.length}`);
  console.log('\n✨ Server ready! Press Ctrl+C to stop.\n');
  console.log('='.repeat(60));
});