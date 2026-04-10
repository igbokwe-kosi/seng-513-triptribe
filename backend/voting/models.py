from django.db import models
from trips.models import Trip, Activity
from django.contrib.auth.models import User

class Poll(models.Model):
    STATUS_CHOICES = [
        ("open", "Open"),
        ("approved", "Approved"),
        ("vetoed", "Vetoed"),
    ]
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="polls")
    name = models.CharField(max_length=100)
    desc = models.TextField()
    date = models.DateField()
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, related_name="created_polls")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="open")
    tied_to_activity = models.BooleanField(default=False)
    activity = models.OneToOneField(
        Activity, null=True, blank=True,
        on_delete=models.SET_NULL, related_name="poll"
    )

    def __str__(self):
        return self.name

    @property
    def yes_count(self):
        return self.votes.filter(choice=True).count()

    @property
    def no_count(self):
        return self.votes.filter(choice=False).count()

    @property
    def unvoted(self):
        return self.trip.group.members.exclude(id__in=self.votes.values_list('user_id', flat=True))


class Vote(models.Model):
    poll = models.ForeignKey(Poll, on_delete=models.CASCADE, related_name="votes")
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    choice = models.BooleanField()
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('poll', 'user')

    def __str__(self):
        return f"{self.user.username}: {'Yes' if self.choice else 'No'}"