// ============================================
// PEXELS API CONFIGURATION
// ============================================

// 🔑 Your Pexels API Key
const PEXELS_API_KEY = '8brzTGf9z34JKEf0CQ3YjTEoZGCjMrZ1IH8Ym8oqfNVNBC2fQYlO913C';
const PEXELS_API_URL = 'https://api.pexels.com/v1/search';
const USE_PEXELS = true;

// ============================================
// DATA LAYER - Storage Operations
// ============================================

function getEvents() {
    try {
        const data = localStorage.getItem('events');
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading events:', error);
        return [];
    }
}

function saveEvents(events) {
    try {
        localStorage.setItem('events', JSON.stringify(events));
        if (typeof updateStats === 'function') updateStats();
        if (typeof exportToDashboard === 'function') exportToDashboard();
        return true;
    } catch (error) {
        console.error('Error saving events:', error);
        return false;
    }
}

function getEventById(eventId) {
    const events = getEvents();
    return events.find(e => e.event_id === eventId);
}

// ============================================
// CORE FUNCTIONS - CRUD Operations
// ============================================

function createEvent(eventData) {
    const eventId = 'EVT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
    
    const newEvent = {
        event_id: eventId,
        event_name: eventData.name.trim(),
        description: eventData.desc.trim(),
        event_date: eventData.date,
        start_time: eventData.time || '09:00',
        venue: eventData.venue.trim(),
        capacity: parseInt(eventData.capacity),
        category: eventData.category,
        registered_students: [],
        attendance_count: 0,
        event_status: 'upcoming',
        created_at: new Date().toISOString(),
        photo: eventData.photo || ''
    };
    
    const events = getEvents();
    events.push(newEvent);
    saveEvents(events);
    
    console.log('✅ Event Created:', newEvent.event_name);
    return newEvent;
}

// ============================================
// GET UPCOMING EVENTS - Shows all events with date indicator
// ============================================

function getUpcomingEvents() {
    const events = getEvents();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    
    // Get all events that are not cancelled
    const activeEvents = events.filter(e => e.event_status !== 'cancelled');
    
    // Sort by date (soonest first)
    return activeEvents.sort((a, b) => {
        return new Date(a.event_date) - new Date(b.event_date);
    });
}

function updateEventStatus(eventId, newStatus) {
    const events = getEvents();
    const event = events.find(e => e.event_id === eventId);
    if (event) {
        event.event_status = newStatus;
        saveEvents(events);
        renderAll();
        return true;
    }
    return false;
}

function deleteEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) return false;
    
    let events = getEvents();
    events = events.filter(e => e.event_id !== eventId);
    saveEvents(events);
    renderAll();
    updateEventSelect();
    return true;
}

// ============================================
// PEXELS PHOTO SEARCH
// ============================================

async function searchPhotos(query) {
    const resultsDiv = document.getElementById('photoResults');
    resultsDiv.innerHTML = '<div class="photo-loading">Searching Pexels for "' + query + '"...</div>';
    
    try {
        let photos = [];
        
        if (USE_PEXELS && PEXELS_API_KEY && PEXELS_API_KEY.length > 10) {
            const response = await fetch(
                PEXELS_API_URL + '?query=' + encodeURIComponent(query) + '&per_page=12&size=small',
                {
                    headers: {
                        'Authorization': PEXELS_API_KEY
                    }
                }
            );
            
            if (!response.ok) {
                throw new Error('Pexels API error: ' + response.status);
            }
            
            const data = await response.json();
            
            if (data.photos && data.photos.length > 0) {
                photos = data.photos.map(photo => ({
                    id: photo.id,
                    url: photo.src.medium || photo.src.small,
                    alt: photo.alt || query,
                    photographer: photo.photographer || 'Pexels',
                    photographer_url: photo.photographer_url || '#'
                }));
            } else {
                throw new Error('No photos found for "' + query + '"');
            }
        } else {
            console.log('Using fallback photo source (picsum.photos)');
            const fallbackPhotos = generateFallbackPhotos(query);
            photos = fallbackPhotos;
        }
        
        displayPhotoResults(photos);
        
    } catch (error) {
        console.error('Photo search error:', error);
        const fallbackPhotos = generateFallbackPhotos(query);
        displayPhotoResults(fallbackPhotos);
        
        const resultsDiv = document.getElementById('photoResults');
        if (resultsDiv) {
            const note = document.createElement('div');
            note.style.cssText = 'grid-column:span 4;font-size:0.75rem;color:#a0aec0;text-align:center;margin-top:0.5rem;';
            note.textContent = '⚠️ Using fallback photos (picsum.photos)';
            resultsDiv.appendChild(note);
        }
    }
}

function generateFallbackPhotos(query) {
    const photos = [];
    const seeds = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
    for (let i = 0; i < Math.min(seeds.length, 12); i++) {
        photos.push({
            id: 'fallback-' + i,
            url: `https://picsum.photos/seed/${query.replace(/\s/g, '')}${seeds[i]}/400/250`,
            alt: query,
            photographer: 'Picsum',
            photographer_url: '#'
        });
    }
    return photos;
}

function displayPhotoResults(photos) {
    const resultsDiv = document.getElementById('photoResults');
    
    if (!photos || photos.length === 0) {
        resultsDiv.innerHTML = '<div class="photo-no-results">No photos found. Try a different search term.</div>';
        return;
    }
    
    resultsDiv.innerHTML = photos.map(photo => `
        <div class="photo-result-item" data-photo-url="${photo.url}" data-photo-id="${photo.id}">
            <img src="${photo.url}" alt="${photo.alt || 'Event photo'}" loading="lazy">
            <div class="select-overlay">
                <span>✓ Select</span>
            </div>
            <div class="photo-credit">
                📷 ${photo.photographer || 'Free Stock Photo'}
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.photo-result-item').forEach(item => {
        item.addEventListener('click', function() {
            const photoUrl = this.dataset.photoUrl;
            selectPhoto(photoUrl);
            
            document.querySelectorAll('.photo-result-item').forEach(el => {
                el.classList.remove('selected');
            });
            this.classList.add('selected');
        });
    });
}

function selectPhoto(photoUrl) {
    document.getElementById('selectedPhoto').value = photoUrl;
    const preview = document.getElementById('selectedPhotoPreview');
    const img = document.getElementById('selectedPhotoImg');
    img.src = photoUrl;
    preview.style.display = 'block';
}

// ============================================
// ✏️ UPDATE EVENT - Edit Event Details
// ============================================

/**
 * Opens the edit modal with event data pre-filled
 */
function openEditModal(eventId) {
    const event = getEventById(eventId);
    if (!event) {
        alert('Event not found!');
        return;
    }
    
    // Create modal if it doesn't exist
    let modal = document.getElementById('editModal');
    if (!modal) {
        modal = createEditModal();
    }
    
    // Pre-fill form with event data
    document.getElementById('editEventId').value = event.event_id;
    document.getElementById('editEventName').value = event.event_name;
    document.getElementById('editEventDesc').value = event.description;
    document.getElementById('editEventDate').value = event.event_date;
    document.getElementById('editEventTime').value = event.start_time;
    document.getElementById('editEventVenue').value = event.venue;
    document.getElementById('editEventCapacity').value = event.capacity;
    document.getElementById('editEventCategory').value = event.category;
    
    // Show current photo if exists
    const photoPreview = document.getElementById('editPhotoPreview');
    const photoInput = document.getElementById('editEventPhoto');
    if (event.photo) {
        photoPreview.innerHTML = `<img src="${event.photo}" alt="Event photo" style="max-width:150px;max-height:100px;border-radius:4px;">`;
        photoInput.value = event.photo;
    } else {
        photoPreview.innerHTML = '<span style="color:#a0aec0;">No photo selected</span>';
        photoInput.value = '';
    }
    
    // Clear previous photo results
    document.getElementById('editPhotoResults').innerHTML = '';
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

/**
 * Creates the edit modal HTML
 */
function createEditModal() {
    const modal = document.createElement('div');
    modal.id = 'editModal';
    modal.className = 'modal';
    modal.style.cssText = `
        display: none;
        position: fixed;
        z-index: 1000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0,0,0,0.5);
        overflow: auto;
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="
            background: white;
            margin: 5% auto;
            padding: 2rem;
            border-radius: 12px;
            max-width: 700px;
            width: 90%;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            position: relative;
            max-height: 90vh;
            overflow-y: auto;
        ">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
                <h2 style="margin:0;color:#2d3748;">Edit Event</h2>
                <button onclick="closeEditModal()" style="
                    background:none;
                    border:none;
                    font-size:1.5rem;
                    cursor:pointer;
                    color:#a0aec0;
                    padding:0 0.5rem;
                ">&times;</button>
            </div>
            
            <form id="editEventForm">
                <input type="hidden" id="editEventId">
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="editEventName">Event Name <span class="required">*</span></label>
                        <input type="text" id="editEventName" required>
                    </div>
                    <div class="form-group">
                        <label for="editEventCategory">Category <span class="required">*</span></label>
                        <select id="editEventCategory" required>
                            <option value="Academic">Academic</option>
                            <option value="Social">Social</option>
                            <option value="Sports">Sports</option>
                            <option value="Cultural">Cultural</option>
                            <option value="Workshop">Workshop</option>
                            <option value="Seminar">Seminar</option>
                            <option value="Conference">Conference</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="editEventDesc">Description <span class="required">*</span></label>
                    <textarea id="editEventDesc" rows="3" required></textarea>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="editEventDate">Event Date <span class="required">*</span></label>
                        <input type="date" id="editEventDate" required>
                    </div>
                    <div class="form-group">
                        <label for="editEventTime">Event Time <span class="required">*</span></label>
                        <input type="time" id="editEventTime" required>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="editEventVenue">Venue <span class="required">*</span></label>
                        <input type="text" id="editEventVenue" required>
                    </div>
                    <div class="form-group">
                        <label for="editEventCapacity">Capacity <span class="required">*</span></label>
                        <input type="number" id="editEventCapacity" required min="1">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="editEventPhoto">Photo URL</label>
                    <input type="text" id="editEventPhoto" placeholder="Enter photo URL or use search below">
                    <div id="editPhotoPreview" style="margin-top:0.5rem;"></div>
                </div>
                
                <div style="display:flex;gap:0.75rem;margin-top:0.5rem;">
                    <input type="text" id="editPhotoSearch" placeholder="Search for a photo..." style="flex:1;padding:0.5rem;border:1px solid #e2e8f0;border-radius:6px;">
                    <button type="button" onclick="searchEditPhotos()" class="btn btn-secondary">Search</button>
                </div>
                <div id="editPhotoResults" class="photo-results" style="margin-top:0.5rem;grid-template-columns:repeat(4,1fr);"></div>
                
                <div class="form-actions" style="margin-top:1.5rem;">
                    <button type="submit" class="btn btn-primary">Update Event</button>
                    <button type="button" onclick="closeEditModal()" class="btn btn-secondary">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add form submit handler
    document.getElementById('editEventForm').addEventListener('submit', function(e) {
        e.preventDefault();
        updateEvent();
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeEditModal();
        }
    });
    
    return modal;
}

/**
 * Closes the edit modal
 */
function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

/**
 * Updates the event with form data
 */
function updateEvent() {
    const eventId = document.getElementById('editEventId').value;
    const eventData = {
        name: document.getElementById('editEventName').value.trim(),
        desc: document.getElementById('editEventDesc').value.trim(),
        date: document.getElementById('editEventDate').value,
        time: document.getElementById('editEventTime').value,
        venue: document.getElementById('editEventVenue').value.trim(),
        capacity: parseInt(document.getElementById('editEventCapacity').value),
        category: document.getElementById('editEventCategory').value,
        photo: document.getElementById('editEventPhoto').value.trim()
    };
    
    // Validation
    if (!eventData.name || !eventData.date || !eventData.venue || !eventData.capacity) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Update event
    const events = getEvents();
    const index = events.findIndex(e => e.event_id === eventId);
    
    if (index === -1) {
        alert('Event not found!');
        return;
    }
    
    // Preserve existing data that shouldn't change
    events[index].event_name = eventData.name;
    events[index].description = eventData.desc;
    events[index].event_date = eventData.date;
    events[index].start_time = eventData.time;
    events[index].venue = eventData.venue;
    events[index].capacity = eventData.capacity;
    events[index].category = eventData.category;
    events[index].photo = eventData.photo;
    
    saveEvents(events);
    renderAll();
    updateEventSelect();
    
    closeEditModal();
    showFormMessage('✅ Event updated successfully!', 'success');
}

/**
 * Searches photos for the edit modal
 */
async function searchEditPhotos() {
    const query = document.getElementById('editPhotoSearch').value.trim();
    if (!query) {
        alert('Please enter a search term');
        return;
    }
    
    const resultsDiv = document.getElementById('editPhotoResults');
    resultsDiv.innerHTML = '<div class="photo-loading">Searching...</div>';
    
    try {
        const photos = await searchPhotosAPI(query);
        displayEditPhotoResults(photos);
    } catch (error) {
        resultsDiv.innerHTML = '<div class="photo-no-results">No photos found. Try a different term.</div>';
    }
}

/**
 * Displays photo results in the edit modal
 */
function displayEditPhotoResults(photos) {
    const resultsDiv = document.getElementById('editPhotoResults');
    
    if (!photos || photos.length === 0) {
        resultsDiv.innerHTML = '<div class="photo-no-results">No photos found. Try a different term.</div>';
        return;
    }
    
    resultsDiv.innerHTML = photos.map(photo => `
        <div class="photo-result-item" data-photo-url="${photo.url}" style="cursor:pointer;border-radius:6px;overflow:hidden;aspect-ratio:16/10;border:2px solid transparent;position:relative;">
            <img src="${photo.url}" alt="${photo.alt || 'Photo'}" style="width:100%;height:100%;object-fit:cover;">
            <div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,0.6);color:white;font-size:0.6rem;padding:0.2rem 0.4rem;text-align:center;">📷 Click to select</div>
        </div>
    `).join('');
    
    document.querySelectorAll('#editPhotoResults .photo-result-item').forEach(item => {
        item.addEventListener('click', function() {
            const photoUrl = this.dataset.photoUrl;
            document.getElementById('editEventPhoto').value = photoUrl;
            document.getElementById('editPhotoPreview').innerHTML = 
                `<img src="${photoUrl}" alt="Selected photo" style="max-width:150px;max-height:100px;border-radius:4px;">`;
            
            // Highlight selected
            document.querySelectorAll('#editPhotoResults .photo-result-item').forEach(el => {
                el.style.borderColor = 'transparent';
            });
            this.style.borderColor = '#48bb78';
        });
    });
}

/**
 * Reusable photo search function
 */
async function searchPhotosAPI(query) {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8&size=small`;
    
    try {
        const response = await fetch(url, {
            headers: { 'Authorization': PEXELS_API_KEY }
        });
        
        if (!response.ok) throw new Error('API error');
        
        const data = await response.json();
        
        return data.photos.map(photo => ({
            id: photo.id,
            url: photo.src.medium || photo.src.small,
            alt: photo.alt || query
        }));
    } catch (error) {
        console.log('Photo search error:', error);
        // Fallback to picsum
        const fallbackPhotos = [];
        const seeds = ['1', '2', '3', '4', '5', '6', '7', '8'];
        for (let i = 0; i < seeds.length; i++) {
            fallbackPhotos.push({
                id: 'fallback-' + i,
                url: `https://picsum.photos/seed/${query.replace(/\s/g, '')}${seeds[i]}/400/250`,
                alt: query
            });
        }
        return fallbackPhotos;
    }
}

// ============================================
// 🔗 INTEGRATION: READ FROM JSON FILES
// ============================================

// STUDENT DATA - reads from students.json, falls back to mock
async function getStudents() {
    try {
        const response = await fetch('data/students.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('📚 Loaded students:', data.students?.length || 0, 'records');
        return data.students || [];
    } catch (error) {
        console.log('⚠️ students.json not available, using mock data');
        return getMockStudents();
    }
}

// ROOM DATA - reads from rooms.json, falls back to mock
async function getRooms() {
    try {
        const response = await fetch('data/rooms.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('🏫 Loaded rooms:', data.rooms?.length || 0, 'records');
        return data.rooms || [];
    } catch (error) {
        console.log('⚠️ rooms.json not available, using mock data');
        return getMockRooms();
    }
}

// ATTENDANCE DATA - reads from attendance.json, falls back to mock
async function getAttendance() {
    try {
        const response = await fetch('data/attendance.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('✅ Loaded attendance data');
        return data;
    } catch (error) {
        console.log('⚠️ attendance.json not available, using mock data');
        return getMockAttendance();
    }
}

// GRADE DATA - reads from grades.json, falls back to mock
async function getGrades() {
    try {
        const response = await fetch('data/grades.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('📊 Loaded grade data');
        return data;
    } catch (error) {
        console.log('⚠️ grades.json not available, using mock data');
        return getMockGrades();
    }
}

// LIBRARY DATA - reads from library.json, falls back to mock
async function getLibrary() {
    try {
        const response = await fetch('data/library.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('📚 Loaded library data');
        return data;
    } catch (error) {
        console.log('⚠️ library.json not available, using mock data');
        return getMockLibrary();
    }
}

// ENROLLMENT DATA - reads from enrollment.json, falls back to mock
async function getEnrollment() {
    try {
        const response = await fetch('data/enrollment.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('📝 Loaded enrollment data');
        return data;
    } catch (error) {
        console.log('⚠️ enrollment.json not available, using mock data');
        return getMockEnrollment();
    }
}

// PAYMENT DATA - reads from payments.json, falls back to mock
async function getPayments() {
    try {
        const response = await fetch('data/payments.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('💰 Loaded payment data');
        return data;
    } catch (error) {
        console.log('⚠️ payments.json not available, using mock data');
        return getMockPayments();
    }
}

// FACULTY DATA - reads from faculty.json, falls back to mock
async function getFaculty() {
    try {
        const response = await fetch('data/faculty.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('👨‍🏫 Loaded faculty data');
        return data;
    } catch (error) {
        console.log('⚠️ faculty.json not available, using mock data');
        return getMockFaculty();
    }
}

// MATERIALS DATA - reads from materials.json, falls back to mock
async function getMaterials() {
    try {
        const response = await fetch('data/materials.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('📖 Loaded materials data');
        return data;
    } catch (error) {
        console.log('⚠️ materials.json not available, using mock data');
        return getMockMaterials();
    }
}

// HELPDESK DATA - reads from helpdesk.json, falls back to mock
async function getHelpdesk() {
    try {
        const response = await fetch('data/helpdesk.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('🎫 Loaded helpdesk data');
        return data;
    } catch (error) {
        console.log('⚠️ helpdesk.json not available, using mock data');
        return getMockHelpdesk();
    }
}

// ANALYTICS DATA - reads from analytics.json, falls back to mock
async function getAnalytics() {
    try {
        const response = await fetch('data/analytics.json');
        if (!response.ok) throw new Error('File not found');
        const data = await response.json();
        console.log('📈 Loaded analytics data');
        return data;
    } catch (error) {
        console.log('⚠️ analytics.json not available, using mock data');
        return getMockAnalytics();
    }
}

// ============================================
// 📦 MOCK DATA (Fallback until JSON files are provided)
// ============================================

function getMockStudents() {
    return [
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
    ];
}

function getMockRooms() {
    return [
        { room_id: 'RM-001', room_name: 'Engineering Auditorium', capacity: 200, status: 'available' },
        { room_id: 'RM-002', room_name: 'Hall A', capacity: 150, status: 'available' },
        { room_id: 'RM-003', room_name: 'Gymnasium', capacity: 500, status: 'available' },
        { room_id: 'RM-004', room_name: 'University Theater', capacity: 300, status: 'available' },
        { room_id: 'RM-005', room_name: 'Room 101', capacity: 40, status: 'occupied' },
        { room_id: 'RM-006', room_name: 'Room 102', capacity: 40, status: 'available' }
    ];
}

function getMockAttendance() {
    return {
        summary: {
            total_present: 4321,
            total_absent: 1111,
            attendance_rate: '79.5%',
            today: { present: 189, absent: 45, total: 234 }
        }
    };
}

function getMockGrades() {
    return {
        summary: {
            total_students: 1247,
            passing_rate: '92.3%',
            average_grade: '2.15',
            honor_students: 189
        }
    };
}

function getMockLibrary() {
    return {
        total_books: 3456,
        library_data: {
            summary: {
                total_borrowed: 567,
                available_books: 2889,
                most_borrowed: 'Data Structures and Algorithms'
            }
        }
    };
}

function getMockEnrollment() {
    return {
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
    };
}

function getMockPayments() {
    return {
        payment_data: {
            total_revenue: 5423450.50,
            summary: {
                collection_rate: '78.5%'
            }
        }
    };
}

function getMockFaculty() {
    return {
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
    };
}

function getMockMaterials() {
    return {
        total_materials: 234,
        summary: {
            most_viewed: 'Data Structures Lecture Notes',
            by_type: { PDF: 98, Video: 67, Document: 45, Presentation: 24 }
        }
    };
}

function getMockHelpdesk() {
    return {
        total_tickets: 89,
        summary: {
            resolved: 56,
            in_progress: 18,
            open: 15,
            resolution_rate: '62.9%'
        }
    };
}

function getMockAnalytics() {
    return {
        analytics_data: {
            academic_metrics: {
                retention_rate: '89.7%',
                graduation_rate: '78.5%'
            }
        }
    };
}

// ============================================
// 🔗 STUDENT VALIDATION - Uses JSON or Mock
// ============================================

async function checkStudentExists(studentId) {
    try {
        const students = await getStudents();
        const exists = students.some(s => s.student_id === studentId);
        console.log(`🔍 Student ${studentId}: ${exists ? '✅ Found' : '❌ Not found'}`);
        return exists;
    } catch (error) {
        console.log('⚠️ Error checking student, using mock fallback');
        const mockStudents = getMockStudents();
        return mockStudents.some(s => s.student_id === studentId);
    }
}

async function getStudentDetails(studentId) {
    try {
        // Try to get from students.json first
        const students = await getStudents();
        const student = students.find(s => s.student_id === studentId);
        if (student) {
            return {
                name: student.name || 'Unknown Student',
                course: student.course || 'N/A',
                year: student.year || 0
            };
        }
        return null;
    } catch (error) {
        console.log('⚠️ Error getting student details, using mock fallback');
        // Fallback to mock data
        const mockStudents = getMockStudents();
        const student = mockStudents.find(s => s.student_id === studentId);
        if (student) {
            return {
                name: student.name || 'Unknown Student',
                course: student.course || 'N/A',
                year: student.year || 0
            };
        }
        return null;
    }
}

// ============================================
// 📝 REGISTRATION
// ============================================

async function registerStudent(eventId, studentId) {
    const studentExists = await checkStudentExists(studentId);
    
    if (!studentExists) {
        showMessage('Student ID not found in the Student Management System.', 'error');
        return false;
    }
    
    const student = await getStudentDetails(studentId);
    const events = getEvents();
    const event = events.find(e => e.event_id === eventId);
    
    if (!event) {
        showMessage('Event not found.', 'error');
        return false;
    }
    
    if (event.registered_students.length >= event.capacity) {
        showMessage('Event has reached maximum capacity.', 'error');
        return false;
    }
    
    if (event.registered_students.includes(studentId)) {
        showMessage('Student is already registered for this event.', 'error');
        return false;
    }
    
    event.registered_students.push(studentId);
    event.attendance_count = event.registered_students.length;
    saveEvents(events);
    
    const studentName = student ? student.name : studentId;
    showMessage('Student ' + studentName + ' (' + studentId + ') successfully registered.', 'success');
    
    renderAll();
    updateEventSelect();
    return true;
}

// ============================================
// 📤 EXPORT TO DASHBOARD
// ============================================

function exportToDashboard() {
    const events = getEvents();
    
    const dashboardData = {
        module: 'event_management',
        timestamp: new Date().toISOString(),
        summary: {
            total_events: events.length,
            upcoming_events: events.filter(e => e.event_status === 'upcoming').length,
            total_registrations: events.reduce((sum, e) => sum + e.registered_students.length, 0),
            categories: events.reduce((acc, e) => {
                acc[e.category] = (acc[e.category] || 0) + 1;
                return acc;
            }, {})
        },
        events: events
    };
    
    localStorage.setItem('dashboardEventData', JSON.stringify(dashboardData));
    return dashboardData;
}

// ============================================
// 📊 STATISTICS UPDATE
// ============================================

function updateStats() {
    const events = getEvents();
    const upcoming = events.filter(e => {
        const eventDate = new Date(e.event_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return eventDate >= today && e.event_status !== 'cancelled';
    });
    
    const totalRegistrations = events.reduce((sum, e) => sum + e.registered_students.length, 0);
    const categories = new Set(events.map(e => e.category));
    
    const statTotal = document.getElementById('statTotalEvents');
    const statUpcoming = document.getElementById('statUpcomingEvents');
    const statReg = document.getElementById('statTotalRegistrations');
    const statCat = document.getElementById('statCategories');
    
    if (statTotal) statTotal.textContent = events.length;
    if (statUpcoming) statUpcoming.textContent = upcoming.length;
    if (statReg) statReg.textContent = totalRegistrations;
    if (statCat) statCat.textContent = categories.size;
}

// ============================================
// CREATE EVENT CARD HTML - With optional badge
// ============================================

function createEventCardHTML(event, extraBadge = '') {
    const date = new Date(event.event_date);
    const formattedDate = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
    
    const hasPhoto = event.photo && event.photo.length > 0;
    const photoHtml = hasPhoto 
        ? `<img src="${event.photo}" alt="${event.event_name}" loading="lazy">`
        : `<div class="no-photo">📷<br>No photo</div>`;
    
    return `
        <div class="event-card-with-photo">
            <div class="event-card-photo">
                ${photoHtml}
            </div>
            <div class="event-card-content">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.5rem;">
                    <span class="event-card-title">${event.event_name}</span>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                        ${extraBadge}
                        <span class="badge badge-${event.event_status}">${event.event_status}</span>
                    </div>
                </div>
                <div class="event-card-meta">
                    <span>📅 ${formattedDate} at ${event.start_time}</span>
                    <span>📍 ${event.venue}</span>
                    <span>🏷️ ${event.category}</span>
                    <span>👥 ${event.registered_students.length} / ${event.capacity}</span>
                </div>
                <div class="event-card-description">${event.description}</div>
                <div class="event-card-footer">
                    <div>
                        <button class="btn btn-primary btn-small" onclick="openEditModal('${event.event_id}')" style="background:#4299e1;color:white;border:none;border-radius:6px;padding:0.375rem 0.875rem;cursor:pointer;font-size:0.8125rem;">Edit</button>
                        <button class="btn btn-danger btn-small" onclick="deleteEvent('${event.event_id}')">Delete</button>
                        <button class="btn btn-small" style="background:#f6ad55;color:white;border:none;border-radius:6px;padding:0.375rem 0.875rem;cursor:pointer;font-size:0.8125rem;margin-left:0.5rem;" onclick="updateEventStatus('${event.event_id}','ongoing')">Mark Ongoing</button>
                        <button class="btn btn-small" style="background:#a0aec0;color:white;border:none;border-radius:6px;padding:0.375rem 0.875rem;cursor:pointer;font-size:0.8125rem;margin-left:0.5rem;" onclick="updateEventStatus('${event.event_id}','completed')">Complete</button>
                    </div>
                    <span style="font-size:0.8125rem;color:#718096;">Created: ${new Date(event.created_at).toLocaleDateString()}</span>
                </div>
            </div>
        </div>
    `;
}

// ============================================
// RENDER UPCOMING EVENTS - Shows all with "Soon" badge
// ============================================

function renderUpcomingEvents() {
    const container = document.getElementById('upcomingEventsList');
    if (!container) return;
    
    const events = getUpcomingEvents();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    
    if (events.length === 0) {
        container.innerHTML = '<p class="empty-state">No events have been created yet</p>';
        return;
    }
    
    container.innerHTML = events.map(event => {
        // Check if event is within 7 days
        const eventDate = new Date(event.event_date);
        const isWithin7Days = eventDate >= today && eventDate <= sevenDaysLater;
        const isPast = eventDate < today;
        
        // Add a badge for upcoming events
        let badge = '';
        if (isWithin7Days) {
            badge = '<span class="badge badge-upcoming" style="background:#48bb78;color:white;margin-left:0.5rem;">Soon</span>';
        } else if (isPast && event.event_status !== 'completed') {
            badge = '<span class="badge badge-past" style="background:#fc8181;color:white;margin-left:0.5rem;">Past</span>';
        } else if (event.event_status === 'completed') {
            badge = '<span class="badge badge-completed" style="background:#a0aec0;color:white;margin-left:0.5rem;">Completed</span>';
        }
        
        return createEventCardHTML(event, badge);
    }).join('');
}

function renderAllEvents() {
    const container = document.getElementById('allEventsList');
    if (!container) return;
    
    const events = getEvents();
    
    if (events.length === 0) {
        container.innerHTML = '<p class="empty-state">No events have been created yet</p>';
        return;
    }
    
    const sorted = [...events].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    container.innerHTML = sorted.map(event => createEventCardHTML(event)).join('');
}

function renderRecentEvents() {
    const container = document.getElementById('recentEventsList');
    if (!container) return;
    
    const events = getEvents();
    
    if (events.length === 0) {
        container.innerHTML = '<p class="empty-state">No events have been created yet</p>';
        return;
    }
    
    const sorted = [...events].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
    container.innerHTML = sorted.map(event => createEventCardHTML(event)).join('');
}

async function renderRegistrations() {
    const container = document.getElementById('registrationsList');
    if (!container) return;
    
    const events = getEvents();
    const registeredEvents = events.filter(e => e.registered_students && e.registered_students.length > 0);
    
    if (registeredEvents.length === 0) {
        container.innerHTML = '<p class="empty-state">No students registered yet</p>';
        return;
    }
    
    // Build registration list with proper student data
    let html = '';
    
    for (const event of registeredEvents) {
        // Build student list for this event
        const studentItems = [];
        for (const id of event.registered_students) {
            // ✅ AWAIT the student details
            const student = await getStudentDetails(id);
            
            if (student && student.name) {
                studentItems.push(`${id} - ${student.name} (${student.course || 'N/A'})`);
            } else {
                studentItems.push(`${id} - Student record not found`);
            }
        }
        
        const spotsLeft = event.capacity - event.registered_students.length;
        
        html += `
            <div class="registration-item" style="padding:0.75rem 0;border-bottom:1px solid #e2e8f0;font-size:0.9375rem;">
                <strong>${event.event_name}</strong> (${event.registered_students.length}/${event.capacity} registered, ${spotsLeft} spots left)
                <br>
                <span style="font-size:0.875rem; color:#4a5568;">${studentItems.join('<br>')}</span>
            </div>
        `;
    }
    
    container.innerHTML = html;
}


async function renderAll() {
    updateStats();
    renderUpcomingEvents();
    renderAllEvents();
    renderRecentEvents();
    await renderRegistrations();  
}

// ============================================
// 🛠️ UI HELPERS
// ============================================

function updateEventSelect() {
    const select = document.getElementById('eventSelect');
    if (!select) return;
    
    const events = getEvents();
    
    select.innerHTML = '<option value="">Select an event</option>';
    events.forEach(event => {
        const option = document.createElement('option');
        option.value = event.event_id;
        const spots = event.capacity - event.registered_students.length;
        option.textContent = event.event_name + ' (' + spots + ' spots available)';
        select.appendChild(option);
    });
}

function showMessage(text, type) {
    const messageDiv = document.getElementById('registrationMessage');
    if (!messageDiv) return;
    
    messageDiv.textContent = text;
    messageDiv.className = 'form-message show ' + type;
    
    clearTimeout(window.messageTimeout);
    window.messageTimeout = setTimeout(() => {
        messageDiv.className = 'form-message';
        messageDiv.textContent = '';
    }, 5000);
}

function showFormMessage(text, type) {
    const messageDiv = document.getElementById('formMessage');
    if (!messageDiv) return;
    
    messageDiv.textContent = text;
    messageDiv.className = 'form-message show ' + type;
    
    clearTimeout(window.formMessageTimeout);
    window.formMessageTimeout = setTimeout(() => {
        messageDiv.className = 'form-message';
        messageDiv.textContent = '';
    }, 5000);
}

// ============================================
// 📝 FORM HANDLERS
// ============================================

const eventForm = document.getElementById('eventForm');
if (eventForm) {
    eventForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const photoUrl = document.getElementById('selectedPhoto').value;
        
        const eventData = {
            name: document.getElementById('eventName').value,
            desc: document.getElementById('eventDesc').value,
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            venue: document.getElementById('eventVenue').value,
            capacity: document.getElementById('eventCapacity').value,
            category: document.getElementById('eventCategory').value,
            photo: photoUrl
        };
        
        if (!eventData.name || !eventData.date || !eventData.venue || !eventData.capacity) {
            alert('Please fill in all required fields.');
            return;
        }
        
        createEvent(eventData);
        this.reset();
        
        document.getElementById('selectedPhoto').value = '';
        document.getElementById('selectedPhotoPreview').style.display = 'none';
        document.getElementById('photoResults').innerHTML = '<div class="photo-no-results">Search for photos using the button above</div>';
        document.querySelectorAll('.photo-result-item').forEach(el => el.classList.remove('selected'));
        
        renderAll();
        updateEventSelect();
        showFormMessage('Event created successfully with photo!', 'success');
    });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const eventId = document.getElementById('eventSelect').value;
        const studentId = document.getElementById('studentId').value.trim();
        
        if (!eventId || !studentId) {
            showMessage('Please select an event and enter a student ID.', 'error');
            return;
        }
        
        await registerStudent(eventId, studentId);
        document.getElementById('studentId').value = '';
    });
}

// ============================================
// 🔍 PHOTO SEARCH HANDLERS
// ============================================

const searchBtn = document.getElementById('searchPhotosBtn');
if (searchBtn) {
    searchBtn.addEventListener('click', function() {
        const query = document.getElementById('photoSearch').value.trim();
        if (!query) {
            alert('Please enter a search term (e.g., conference, party, sports)');
            return;
        }
        searchPhotos(query);
    });
}

const photoSearch = document.getElementById('photoSearch');
if (photoSearch) {
    photoSearch.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchBtn.click();
        }
    });
}

const removePhotoBtn = document.getElementById('removePhotoBtn');
if (removePhotoBtn) {
    removePhotoBtn.addEventListener('click', function() {
        document.getElementById('selectedPhoto').value = '';
        document.getElementById('selectedPhotoPreview').style.display = 'none';
        document.querySelectorAll('.photo-result-item').forEach(el => el.classList.remove('selected'));
    });
}

// ============================================
// 🌱 SEED DATA
// ============================================

function seedSampleData() {
    const events = getEvents();
    if (events.length === 0) {
        const sampleEvents = [
            {
                event_id: 'EVT-001',
                event_name: 'Campus Music Fest 2026',
                description: 'A night of live performances featuring the university\'s top bands, solo artists, and a special guest performer.',
                event_date: '2026-07-25',
                start_time: '20:30',
                venue: 'Gymnasium',
                capacity: 200,
                category: 'Social',
                registered_students: ['2026-001', '2026-002', '2026-003'],
                attendance_count: 3,
                event_status: 'upcoming',
                created_at: new Date().toISOString(),
                photo: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg'
            },
            {
                event_id: 'EVT-002',
                event_name: 'Tech Symposium 2026',
                description: 'Annual technology conference featuring industry experts and student presentations.',
                event_date: '2026-08-15',
                start_time: '09:00',
                venue: 'Engineering Auditorium',
                capacity: 200,
                category: 'Academic',
                registered_students: ['2026-004', '2026-005'],
                attendance_count: 2,
                event_status: 'upcoming',
                created_at: new Date().toISOString(),
                photo: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg'
            }
        ];
        
        localStorage.setItem('events', JSON.stringify(sampleEvents));
        exportToDashboard();
        console.log('📊 Sample data seeded!');
    }
}

// ============================================
// 🔍 CHECK API KEY STATUS
// ============================================

function checkApiKeyStatus() {
    if (PEXELS_API_KEY && PEXELS_API_KEY.length > 20 && PEXELS_API_KEY !== 'YOUR_PEXELS_API_KEY_HERE') {
        console.log('✅ Pexels API is configured and ready!');
        console.log('🔑 Using API Key: ' + PEXELS_API_KEY.substring(0, 8) + '...');
    } else {
        console.log('⚠️ Pexels API key not configured.');
        console.log('📸 Using fallback photos (picsum.photos)');
        console.log('🔑 Get a free API key at: https://www.pexels.com/api/new/');
    }
}

// ============================================
// 🚀 INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    seedSampleData();
    renderAll();
    updateEventSelect();
    updateStats();
    exportToDashboard();
    checkApiKeyStatus();
    console.log('🎓 Campus Event Management System initialized');
    console.log('📸 Pexels photo search is ready!');
    console.log('📁 Reading from JSON files...');
});

// ============================================
// 🌐 EXPOSE FOR CONSOLE TESTING
// ============================================

window.getEvents = getEvents;
window.getEventById = getEventById;
window.createEvent = createEvent;
window.registerStudent = registerStudent;
window.deleteEvent = deleteEvent;
window.exportToDashboard = exportToDashboard;
window.getStudentDetails = getStudentDetails;
window.updateEventStatus = updateEventStatus;
window.searchPhotos = searchPhotos;
window.getStudents = getStudents;
window.getRooms = getRooms;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.updateEvent = updateEvent;
window.searchEditPhotos = searchEditPhotos;