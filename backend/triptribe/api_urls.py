from django.urls import path, include
from .views import health

urlpatterns = [
    path("health/", health),
    path("trips/", include("trips.urls")),
    path("", include("voting.urls")),
    path("", include("groups.urls")),
    path("", include("users.urls")),
]