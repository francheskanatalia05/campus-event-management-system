// ============================================
// SYSTEM DASHBOARD - Complete Integration Display
// ============================================

/**
 * Loads all data and updates the dashboard UI
 */
async function loadFullDashboard() {
    console.log('📊 Loading dashboard data...');
    
    // 1. Load Event Data from localStorage
    const eventData = loadEventData();
    
    // 2. Load ALL Mock Data (auto-generated if files don't exist)
    const mockData = await loadAllMockData();
    
    // 3. Update UI with all data
    updateDashboardUI(eventData, mockData);
    
    // 4. Update module cards with ALL data
    updateModuleCards(eventData, mockData);
    
    // 5. Update integration log
    updateIntegrationLog(eventData, mockData);
    
    console.log('✅ Dashboard updated successfully!');
}

/**
 * Loads event data from localStorage
 */
function loadEventData() {
    const dataString = localStorage.getItem('dashboardEventData');
    if (!dataString) {
        return {
            summary: {
                total_events: 0,
                upcoming_events: 0,
                total_registrations: 0,
                categories: {}
            },
            events: []
        };
    }
    return JSON.parse(dataString);
}

// ============================================
// GENERATE ALL MOCK DATA (No files needed!)
// ============================================

function generateAllMockData() {
    console.log('📦 Generating all mock data...');
    
    return {
        // MODULE 1: Student Management
        students: [
            { student_id: '2026-001', name: 'Juan Dela Cruz', course: 'BSCS', year: 3 },
            { student_id: '2026-002', name: 'Maria Santos', course: 'BSIT', year: 2 },
            { student_id: '2026-003', name: 'Jose Rizal', course: 'BSCE', year: 4 },
            { student_id: '2026-004', name: 'Andres Bonifacio', course: 'BSME', year: 1 },
            { student_id: '2026-005', name: 'Gabriela Silang', course: 'BSEE', year: 2 },
            { student_id: '2026-006', name: 'Josefa Llanes', course: 'BSCS', year: 3 },
            { student_id: '2026-007', name: 'Gregorio Del Pilar', course: 'BSIT', year: 4 },
            { student_id: '2026-008', name: 'Marcelo Del Pilar', course: 'BSCE', year: 2 },
            { student_id: '2026-009', name: 'Graciano Lopez', course: 'BSME', year: 3 },
            { student_id: '2026-010', name: 'Jose Abad Santos', course: 'BSEE', year: 4 }
        ],
        studentSummary: {
            total_students: 10,
            by_course: { BSCS: 2, BSIT: 2, BSCE: 2, BSME: 2, BSEE: 2 },
            by_year: { 1: 1, 2: 3, 3: 3, 4: 3 }
        },
        
        // MODULE 2: Attendance
        attendance: {
            summary: {
                total_present: 4321,
                total_absent: 1111,
                attendance_rate: '79.5%',
                today: { present: 189, absent: 45, total: 234 }
            }
        },
        
        // MODULE 3: Grading
        grades: {
            summary: {
                total_students: 1247,
                passing_rate: '92.3%',
                average_grade: '2.15',
                honor_students: 189
            }
        },
        
        // MODULE 4: Library
        library: {
            total_books: 3456,
            library_data: {
                summary: {
                    total_borrowed: 567,
                    available_books: 2889,
                    most_borrowed: 'Data Structures and Algorithms'
                }
            }
        },
        
        // MODULE 5: Enrollment
        enrollment: {
            enrollment_data: {
                total_enrolled: 1247,
                new_students: 234,
                by_department: {
                    'College of Computer Studies': 312,
                    'College of Engineering': 289,
                    'College of Business': 215,
                    'College of Education': 198,
                    'College of Arts and Sciences': 233
                }
            }
        },
        
        // MODULE 6: Payments
        payments: {
            payment_data: {
                total_revenue: 5423450.50,
                summary: {
                    collection_rate: '78.5%'
                }
            }
        },
        
        // MODULE 8: Faculty
        faculty: {
            total_faculty: 145,
            summary: {
                full_time: 112,
                part_time: 33,
                by_department: {
                    'Computer Science': 32,
                    'Engineering': 28,
                    'Business': 25,
                    'Education': 30,
                    'Arts and Sciences': 30
                }
            }
        },
        
        // MODULE 9: Rooms
        rooms: [
            { room_id: 'RM-001', room_name: 'Engineering Auditorium', capacity: 200, status: 'available' },
            { room_id: 'RM-002', room_name: 'Hall A', capacity: 150, status: 'available' },
            { room_id: 'RM-003', room_name: 'Gymnasium', capacity: 500, status: 'available' },
            { room_id: 'RM-004', room_name: 'University Theater', capacity: 300, status: 'available' },
            { room_id: 'RM-005', room_name: 'Room 101', capacity: 40, status: 'occupied' },
            { room_id: 'RM-006', room_name: 'Room 102', capacity: 40, status: 'available' }
        ],
        
        // MODULE 10: Learning Materials
        materials: {
            total_materials: 234,
            summary: {
                most_viewed: 'Data Structures Lecture Notes',
                by_type: { PDF: 98, Video: 67, Document: 45, Presentation: 24 }
            }
        },
        
        // MODULE 11: Helpdesk
        helpdesk: {
            total_tickets: 89,
            summary: {
                resolved: 56,
                in_progress: 18,
                open: 15,
                resolution_rate: '62.9%'
            }
        },
        
        // MODULE 12: Analytics
        analytics: {
            analytics_data: {
                academic_metrics: {
                    retention_rate: '89.7%',
                    graduation_rate: '78.5%'
                }
            }
        }
    };
}

async function loadAllMockData() {
    // Generate all mock data directly - no file reading needed!
    return generateAllMockData();
}

// ============================================
// UPDATE DASHBOARD UI
// ============================================

function updateDashboardUI(eventData, mockData) {
    // Student stats
    const totalStudents = mockData.students.length || 0;
    const studentEl = document.getElementById('sysTotalStudents');
    const studentChangeEl = document.getElementById('sysStudentChange');
    if (studentEl) studentEl.textContent = totalStudents;
    if (studentChangeEl) studentChangeEl.textContent = totalStudents > 0 ? totalStudents + ' students loaded' : 'No student data';
    
    // Event stats
    const eventEl = document.getElementById('sysTotalEvents');
    const eventChangeEl = document.getElementById('sysEventChange');
    if (eventEl) eventEl.textContent = eventData.summary.total_events || 0;
    if (eventChangeEl) eventChangeEl.textContent = (eventData.summary.upcoming_events || 0) + ' upcoming events';
    
    // Registration stats
    const regEl = document.getElementById('sysTotalRegistrations');
    const regChangeEl = document.getElementById('sysRegChange');
    if (regEl) regEl.textContent = eventData.summary.total_registrations || 0;
    if (regChangeEl) regChangeEl.textContent = 'Across ' + (eventData.summary.total_events || 0) + ' events';
    
    // Room stats
    const availableRooms = mockData.rooms.filter(r => r.status === 'available').length || 0;
    const roomEl = document.getElementById('sysAvailableRooms');
    const roomChangeEl = document.getElementById('sysRoomChange');
    if (roomEl) roomEl.textContent = availableRooms;
    if (roomChangeEl) roomChangeEl.textContent = availableRooms > 0 ? availableRooms + ' rooms available' : 'No room data';
    
    // Update last update time
    const updateEl = document.getElementById('sysLastUpdate');
    if (updateEl) updateEl.textContent = 'Last updated: ' + new Date().toLocaleString();
}

// ============================================
// UPDATE MODULE CARDS WITH ALL DATA
// ============================================

function updateModuleCards(eventData, mockData) {
    const grid = document.getElementById('moduleGrid');
    if (!grid) return;
    
    const hasData = (data) => data && (Array.isArray(data) ? data.length > 0 : true);
    
    grid.innerHTML = `
        <!-- MODULE 1: Student Management -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">👨‍🎓</span>
                <span class="module-name">Student Management</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.students.length} Students</span>
                <span>${Object.keys(mockData.studentSummary?.by_course || {}).length || 0} Departments</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 2: Attendance -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">✅</span>
                <span class="module-name">Attendance Monitoring</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.attendance?.summary?.total_present || 0} Present</span>
                <span>Rate: ${mockData.attendance?.summary?.attendance_rate || 'N/A'}</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 3: Grading -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">📊</span>
                <span class="module-name">Grading & Assessment</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>Avg Grade: ${mockData.grades?.summary?.average_grade || 'N/A'}</span>
                <span>Pass Rate: ${mockData.grades?.summary?.passing_rate || 'N/A'}</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 4: Library -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">📚</span>
                <span class="module-name">Library Management</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.library?.total_books || 0} Books</span>
                <span>${mockData.library?.library_data?.summary?.total_borrowed || 0} Borrowed</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 5: Enrollment -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">📝</span>
                <span class="module-name">Enrollment & Registration</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.enrollment?.enrollment_data?.total_enrolled || 0} Enrolled</span>
                <span>${mockData.enrollment?.enrollment_data?.new_students || 0} New</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 6: Payments -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">💰</span>
                <span class="module-name">Payment & Billing</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>₱${((mockData.payments?.payment_data?.total_revenue || 0) / 1000).toFixed(1)}K Revenue</span>
                <span>Rate: ${mockData.payments?.payment_data?.summary?.collection_rate || 'N/A'}</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 7: Event Management (YOUR MODULE) -->
        <div class="module-card active" style="border-color:#4299e1;border-width:2px;">
            <div class="module-header">
                <span class="module-icon">📋</span>
                <span class="module-name">Event Management</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${eventData.summary.total_events || 0} Events</span>
                <span>${eventData.summary.total_registrations || 0} Registrations</span>
                <span>${Object.keys(eventData.summary.categories || {}).length || 0} Categories</span>
            </div>
            <a href="index.html" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 8: Faculty -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">👨‍🏫</span>
                <span class="module-name">Faculty Management</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.faculty?.total_faculty || 0} Faculty</span>
                <span>${mockData.faculty?.summary?.full_time || 0} Full-time</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 9: Rooms -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">🏫</span>
                <span class="module-name">Room & Facility Scheduling</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.rooms.length} Rooms</span>
                <span>${mockData.rooms.filter(r => r.status === 'available').length} Available</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 10: Learning Materials -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">📖</span>
                <span class="module-name">Learning Materials</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.materials?.total_materials || 0} Materials</span>
                <span>${mockData.materials?.summary?.most_viewed || 'N/A'}</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 11: Helpdesk -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">🎫</span>
                <span class="module-name">Helpdesk / Ticketing</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>${mockData.helpdesk?.total_tickets || 0} Tickets</span>
                <span>Rate: ${mockData.helpdesk?.summary?.resolution_rate || 'N/A'}</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>

        <!-- MODULE 12: Analytics -->
        <div class="module-card active">
            <div class="module-header">
                <span class="module-icon">📈</span>
                <span class="module-name">Analytics & Reporting</span>
                <span class="module-status online">Active</span>
            </div>
            <div class="module-stats">
                <span>Retention: ${mockData.analytics?.analytics_data?.academic_metrics?.retention_rate || 'N/A'}</span>
                <span>Grad Rate: ${mockData.analytics?.analytics_data?.academic_metrics?.graduation_rate || 'N/A'}</span>
            </div>
            <a href="#" class="module-link">View Details →</a>
        </div>
    `;
}

// ============================================
// UPDATE INTEGRATION LOG
// ============================================

function updateIntegrationLog(eventData, mockData) {
    const log = document.getElementById('integrationLog');
    if (!log) return;
    
    const timestamp = new Date().toLocaleTimeString();
    
    const modules = [
        { name: 'Student Management', data: mockData.students, detail: mockData.students.length + ' students' },
        { name: 'Attendance Monitoring', data: mockData.attendance, detail: 'Rate: ' + (mockData.attendance?.summary?.attendance_rate || 'N/A') },
        { name: 'Grading & Assessment', data: mockData.grades, detail: 'Avg: ' + (mockData.grades?.summary?.average_grade || 'N/A') },
        { name: 'Library Management', data: mockData.library, detail: (mockData.library?.total_books || 0) + ' books' },
        { name: 'Enrollment & Registration', data: mockData.enrollment, detail: (mockData.enrollment?.enrollment_data?.total_enrolled || 0) + ' enrolled' },
        { name: 'Payment & Billing', data: mockData.payments, detail: 'Rate: ' + (mockData.payments?.payment_data?.summary?.collection_rate || 'N/A') },
        { name: 'Event Management', data: eventData, detail: (eventData.summary.total_events || 0) + ' events' },
        { name: 'Faculty Management', data: mockData.faculty, detail: (mockData.faculty?.total_faculty || 0) + ' faculty' },
        { name: 'Room Scheduling', data: mockData.rooms, detail: mockData.rooms.length + ' rooms' },
        { name: 'Learning Materials', data: mockData.materials, detail: (mockData.materials?.total_materials || 0) + ' materials' },
        { name: 'Helpdesk / Ticketing', data: mockData.helpdesk, detail: (mockData.helpdesk?.total_tickets || 0) + ' tickets' },
        { name: 'Analytics & Reporting', data: mockData.analytics, detail: 'Retention: ' + (mockData.analytics?.analytics_data?.academic_metrics?.retention_rate || 'N/A') }
    ];
    
    let logs = [];
    let activeCount = 0;
    
    modules.forEach(mod => {
        const isActive = mod.data && (Array.isArray(mod.data) ? mod.data.length > 0 : true);
        if (isActive) activeCount++;
        
        logs.push(`
            <div class="log-entry">
                <span class="log-time">${timestamp}</span>
                <span class="log-module event">${mod.name}</span>
                <span class="log-action">${isActive ? 'Data loaded: ' + mod.detail : 'Awaiting integration'}</span>
                <span class="log-status ${isActive ? 'success' : 'pending'}">${isActive ? 'Success' : 'Pending'}</span>
            </div>
        `);
    });
    
    const summary = `
        <div class="log-entry" style="background:#f7fafc;border-radius:6px;padding:0.75rem;margin-bottom:0.5rem;font-weight:600;">
            <span class="log-time">📊 Summary</span>
            <span class="log-action">${activeCount} of 12 modules active</span>
            <span class="log-status" style="background:#ebf8ff;color:#2b6cb0;">All Systems Ready</span>
        </div>
    `;
    
    log.innerHTML = summary + logs.join('');
}

// ============================================
// AUTO-REFRESH & INITIALIZATION
// ============================================

// Load dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    loadFullDashboard();
    console.log('📊 System Dashboard initialized with ALL mock data');
});

// Auto-refresh every 10 seconds
setInterval(loadFullDashboard, 10000);

// Listen for changes from Event System
window.addEventListener('storage', function(e) {
    if (e.key === 'dashboardEventData') {
        console.log('🔄 Dashboard received new event data');
        loadFullDashboard();
    }
});

// Expose for console testing
window.loadFullDashboard = loadFullDashboard;