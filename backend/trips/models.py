from django.db import models

# Create your models here.
class Country(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=3, unique=True, primary_key=True)
    safety_info_sources = models.TextField()
    safety_info_locations = models.TextField()
    safety_info_precautions = models.TextField()

    def __str__(self):
        return self.name
    

class Location(models.Model):
    name = models.CharField(max_length=100, db_index=True)
    country_code = models.ForeignKey(Country, on_delete=models.CASCADE)
    description = models.TextField()
    activities = models.TextField()
    reason_to_visit = models.TextField()
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name