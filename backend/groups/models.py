from django.db import models
from django.contrib.auth.models import User

# Create your models here.
class Group(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    leader = models.ForeignKey(User, on_delete=models.CASCADE, related_name="led_groups")
    members = models.ManyToManyField(User, related_name="groups_in")
    created_at = models.DateTimeField(auto_now_add=True)
    is_trip_group = models.BooleanField(default=False)

    def __str__(self):
        return self.name