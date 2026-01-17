from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('api/slots/', views.get_available_slots, name='get_slots'),
    path('api/book/', views.book_appointment, name='book_appointment'),
]
