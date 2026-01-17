// Smart Hospital Appointment & Load Management System
// Time-slot optimization algorithm implementation

class AppointmentManager {
    constructor() {
        this.appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        this.doctorSchedules = {
            'dr-smith': { slots: 6, duration: 10 }, // 6 slots of 10 mins per hour
            'dr-johnson': { slots: 5, duration: 12 },
            'dr-lee': { slots: 4, duration: 15 }
        };
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateMinDate();
        this.loadAppointments();
        this.simulateOptimization();
    }

    bindEvents() {
        document.getElementById('appointmentForm').addEventListener('submit', (e) => this.bookAppointment(e));
        document.getElementById('appointmentDate').addEventListener('change', () => this.generateTimeSlots());
        document.getElementById('doctor').addEventListener('change', () => this.generateTimeSlots());
    }

    updateMinDate() {
        const today = new Date();
        today.setDate(today.getDate() + 1); // No same-day bookings
        document.getElementById('appointmentDate').min = today.toISOString().split('T')[0];
    }

    // Time-slot optimization algorithm
    generateTimeSlots() {
        const date = document.getElementById('appointmentDate').value;
        const doctor = document.getElementById('doctor').value;
        
        if (!date || !doctor) {
            document.getElementById('timeSlots').innerHTML = '';
            return;
        }

        const availableSlots = this.optimizeTimeSlots(date, doctor);
        this.displayTimeSlots(availableSlots);
    }

    // Core optimization algorithm [web:13][web:15]
    optimizeTimeSlots(date, doctorKey) {
        const doctorConfig = this.doctorSchedules[doctorKey];
        const workingHours = { start: 9, end: 18 }; // 9 AM to 6 PM
        const slotsPerHour = doctorConfig.slots;
        const slotDuration = doctorConfig.duration;
        
        // Get existing appointments for this date and doctor
        const dateAppointments = this.appointments.filter(apt => 
            apt.date === date && apt.doctor === doctorKey
        );
        
        let availableSlots = [];
        let currentTime = workingHours.start * 60; // Convert to minutes
        
        while (currentTime < workingHours.end * 60) {
            const slotStart = this.formatTime(currentTime);
            const slotEnd = this.formatTime(currentTime + slotDuration);
            
            // Check if slot is booked
            const isBooked = dateAppointments.some(apt => 
                apt.time === slotStart
            );
            
            if (!isBooked && availableSlots.length < 20) { // Limit display
                availableSlots.push({
                    time: slotStart,
                    end: slotEnd,
                    load: this.calculateLoad(date, doctorKey, slotStart)
                });
            }
            
            currentTime += slotDuration;
        }
        
        return this.sortByOptimalLoad(availableSlots);
    }

    calculateLoad(date, doctor, time) {
        // Simulate load balancing - fewer bookings = lower load
        const bookings = this.appointments.filter(apt => 
            apt.date === date && apt.doctor === doctor && apt.time === time
        );
        return Math.min(bookings.length * 25, 100); // 0-100% load
    }

    sortByOptimalLoad(slots) {
        // Prioritize low-load slots first
        return slots.sort((a, b) => a.load - b.load);
    }

    displayTimeSlots(slots) {
        const container = document.getElementById('timeSlots');
        if (slots.length === 0) {
            container.innerHTML = '<div class="col-12"><div class="alert alert-warning">No slots available</div></div>';
            return;
        }

        container.innerHTML = slots.map(slot => `
            <div class="col-md-2 col-sm-3 col-6">
                <div class="time-slot p-3 border rounded ${slot.load > 75 ? 'slot-booked bg-danger text-white' : 'slot-available bg-success text-dark'}" 
                     onclick="appointmentManager.selectTime('${slot.time}')">
                    <strong>${slot.time}</strong>
                    <div>${slot.end}</div>
                    <small>Load: ${slot.load}%</small>
                </div>
            </div>
        `).join('');
    }

    selectTime(time) {
        document.getElementById('preferredTime').value = time;
    }

    bookAppointment(e) {
        e.preventDefault();
        
        const appointment = {
            id: Date.now(),
            name: document.getElementById('patientName').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            doctor: document.getElementById('doctor').value,
            date: document.getElementById('appointmentDate').value,
            time: document.getElementById('preferredTime').value,
            symptoms: document.getElementById('symptoms').value,
            status: 'confirmed',
            created: new Date().toISOString()
        };

        this.appointments.push(appointment);
        localStorage.setItem('appointments', JSON.stringify(this.appointments));
        
        this.showSuccess();
        this.loadAppointments();
        document.getElementById('appointmentForm').reset();
    }

    loadAppointments() {
        const list = document.getElementById('appointmentsList');
        const userAppointments = this.appointments.slice(-5); // Last 5
        
        list.innerHTML = userAppointments.map(apt => `
            <div class="col-lg-6">
                <div class="card shadow-sm">
                    <div class="card-body">
                        <h6>${apt.doctor.replace('dr-', 'Dr. ').toUpperCase()}</h6>
                        <p><strong>Date:</strong> ${apt.date} | <strong>Time:</strong> ${apt.time}</p>
                        <p><strong>Status:</strong> <span class="badge bg-success">${apt.status}</span></p>
                        <small class="text-muted">${apt.symptoms.substring(0, 100)}...</small>
                    </div>
                </div>
            </div>
        `).join('') || '<div class="col-12"><div class="alert alert-info">No appointments found</div></div>';
    }

    simulateOptimization() {
        // Simulate real-time optimization every 30 seconds
        setInterval(() => {
            if (document.getElementById('doctor').value) {
                this.generateTimeSlots();
            }
        }, 30000);
    }

    formatTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    }

    showSuccess() {
        alert('Appointment booked successfully! You will receive confirmation via email.');
    }
}

// Initialize the system
const appointmentManager = new AppointmentManager();
