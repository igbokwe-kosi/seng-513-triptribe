from django.db import models

# Create your models here.
class Country(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=3, unique=True)
    safety_info_sources = models.TextField()
    safety_info_locations = models.TextField()
    safety_info_precautions = models.TextField()

    def __str__(self):
        return self.name
    