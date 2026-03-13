from django.db import models
from trips.models import Trip
from django.contrib.auth.models import User

# Your models go here:
class Poll(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="polls")
    name = models.CharField(max_length=100)
    desc = models.TextField()
    date = models.DateField()
    
    creator = models.ForeignKey(User, on_delete=models.CASCADE, related_name="created_polls")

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
    choice = models.BooleanField()  # True = Yes, False = No
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('poll', 'user')  # one vote per user per poll

    def __str__(self):
        return f"{self.user.username}: {'Yes' if self.choice else 'No'}"
    