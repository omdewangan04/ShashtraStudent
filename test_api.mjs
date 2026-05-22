const BASE = 'http://localhost:5000/api';

async function test() {
  try {
    // Login as admin first to get student info
    const adminLogin = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@shashtra.com', password: 'Admin@123456' })
    }).then(r => r.json());
    const adminToken = adminLogin.data?.token;
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // List all users and find a student
    const users = await fetch(`${BASE}/auth/users`, { headers: adminHeaders }).then(r => r.json());
    const allUsers = users.data?.users || [];
    console.log('All users:');
    allUsers.forEach(u => console.log(' -', u.name, '|', u.role, '| assignedCourses:', (u.assignedCourses || []).length));

    const student = allUsers.find(u => u.role === 'student');
    if (!student) { console.log('No student found'); return; }
    console.log('\nFound student:', student.name, '| email:', student.email);
    console.log('Assigned courses:', student.assignedCourses?.length || 0);

    // Try to login as the student (we don't know password — show what we have)
    console.log('\n--- Admin progress/my (should be 0 - admin has no assignedCourses) ---');
    const adminProg = await fetch(`${BASE}/progress/my`, { headers: adminHeaders }).then(r => r.json());
    console.log('Admin progress count:', (adminProg.data?.progress || []).length);

    // Show student's assigned courses
    console.log('\nStudent assignedCourses IDs:', student.assignedCourses?.map(c => c._id || c));

  } catch (e) {
    console.error('ERROR:', e.message);
  }
}

test();
