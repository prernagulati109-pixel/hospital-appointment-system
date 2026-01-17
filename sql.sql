CREATE DATABASE hospital_appointment;
USE hospital_appointment;

CREATE TABLE doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    slots_per_hour INT DEFAULT 6,
    slot_duration INT DEFAULT 10,
    max_daily_appointments INT DEFAULT 30
);

CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_name VARCHAR(100) NOT NULL,
    patient_phone VARCHAR(15) NOT NULL,
    patient_email VARCHAR(255) NOT NULL,
    doctor_id INT,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    symptoms TEXT,
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    optimized_score FLOAT DEFAULT 0.0,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id),
    UNIQUE KEY unique_slot (doctor_id, appointment_date, appointment_time)
);

-- Sample data
INSERT INTO doctors (name, specialization) VALUES 
('Dr. John Smith', 'General Physician'),
('Dr. Sarah Johnson', 'Cardiologist'),
('Dr. Michael Lee', 'Neurologist');
CREATE DATABASE sms_db;
USE sms_db;
CREATE TABLE admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50),
    password VARCHAR(255)
);
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    course VARCHAR(50),
    marks INT
);
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(50),
    duration VARCHAR(20)
);
