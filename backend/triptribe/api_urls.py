from django.urls import path
from .views import health

urlpatterns = [
    path("health/", health),
    path("", include("users.urls")),
]