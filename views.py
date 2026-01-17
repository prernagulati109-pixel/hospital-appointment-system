from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from datetime import datetime, timedelta
from .models import Doctor, Appointment

def index(request):
    doctors = Doctor.objects.all()
    return render(request, 'index.html', {'doctors': doctors})

@csrf_exempt
def get_available_slots(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        doctor_id = data['doctor_id']
        date_str = data['date']
        
        doctor = get_object_or_404(Doctor, id=doctor_id)
        available_slots = optimize_time_slots(doctor, date_str)
        
        return JsonResponse({'slots': available_slots})
    
    return JsonResponse({'error': 'Invalid request'}, status=400)

@csrf_exempt
def book_appointment(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        
        appointment = Appointment(
            patient_name=data['name'],
            patient_phone=data['phone'],
            patient_email=data['email'],
            doctor_id=data['doctor_id'],
            appointment_date=data['date'],
            appointment_time=data['time'],
            symptoms=data['symptoms']
        )
        appointment.save()
        
        return JsonResponse({'success': True, 'id': appointment.id})
    
    return JsonResponse({'error': 'Invalid request'}, status=400)

def optimize_time_slots(doctor, date_str):
    """Time-slot optimization algorithm [web:13]"""
    start_hour, end_hour = 9, 18
    slot_duration = doctor.slot_duration
    
    date = datetime.strptime(date_str, '%Y-%m-%d').date()
    
    # Get booked slots
    booked_slots = Appointment.objects.filter(
        doctor=doctor,
        appointment_date=date
    ).values_list('appointment_time', flat=True)
    
    available_slots = []
    current_minute = start_hour * 60
    
    while current_minute < end_hour * 60:
        slot_time = f"{current_minute//60:02d}:{current_minute%60:02d}"
        slot_end = f"{(current_minute+slot_duration)//60:02d}:{(current_minute+slot_duration)%60:02d}"
        
        if slot_time not in booked_slots:
            load = calculate_slot_load(doctor, date, slot_time)
            available_slots.append({
                'time': slot_time,
                'end': slot_end,
                'load': load
            })
        
        current_minute += slot_duration
    
    # Sort by optimal load (lowest first)
    return sorted(available_slots, key=lambda x: x['load'])

def calculate_slot_load(doctor, date, time_slot):
    """Calculate load percentage for optimization"""
    appointments = Appointment.objects.filter(
        doctor=doctor, appointment_date=date
    ).count()
    max_capacity = doctor.max_daily_appointments
    return min((appointments / max_capacity) * 100, 100)
