from django.db import models
from django.db.models import Max


class Example(models.Model):
    name = models.CharField(max_length=200)
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Location(models.Model):
    city = models.CharField(max_length=100, unique=True)
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.city


class Area(models.Model):
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='areas')
    name = models.CharField(max_length=150)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)
    created_by = models.CharField(max_length=100, blank=True, null=True)
    updated_by = models.CharField(max_length=100, blank=True, null=True)
    

    class Meta:
        unique_together = ('location', 'name')

    def __str__(self):
        return f"{self.name} ({self.location.city})"

class UserProfile(models.Model):
    user_id = models.IntegerField(blank=True, null=True, unique=True)
    username = models.CharField(max_length=200)
    password = models.CharField(max_length=128)
    email = models.EmailField(max_length=191, unique=True)
    phone_number = models.CharField(max_length=10, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    role = models.CharField(max_length=50)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        """
        Auto-populate `user_id` if not provided by taking the current max and
        adding 1. This is a simple, migration-friendly way to emulate an
        auto-incrementing user identifier without changing the model primary
        key. Note: this has a race condition under high concurrency; use a DB
        sequence or a transaction if that is a concern.
        """
        if self.user_id is None:
            last = UserProfile.objects.aggregate(Max('user_id'))['user_id__max']
            self.user_id = (last or 0) + 1
        super().save(*args, **kwargs)

    def __str__(self):
        # Use `username` (existing field) as the string representation.
        return self.username
    
class Customer(models.Model):
    name = models.CharField(max_length=200)
    email = models.EmailField(max_length=191, unique=True)
    phone_number = models.CharField(max_length=10, blank=True, null=True)
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name='customers')
    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='customers')
    address = models.TextField(blank=True, null=True)
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class financialRecord(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='financial_records')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    basics = models.CharField(max_length=50) 
    initial_deduction = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField()
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Record for {self.customer.name} on {self.date}"
    
class installmentsDetails(models.Model):
    finanace_installment = models.ForeignKey(financialRecord, on_delete=models.CASCADE, related_name='financial_installment_records')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    installment_date = models.DateField()
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.finanace_installment