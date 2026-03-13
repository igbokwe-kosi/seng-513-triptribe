from django.db import models
from django.contrib.auth.models import User
from trips.models import Trip

# Create your models here.
class Group(models.Model):
    name = models.CharField(max_length=100)

    leader = models.ForeignKey(User, on_delete=models.CASCADE, related_name="led_groups")
    members = models.ManyToManyField(User, related_name="groups")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
