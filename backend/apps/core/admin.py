from django.contrib import admin
from .models import Example
from .models import Example, Location


admin.site.register(Example)
admin.site.register(Location)
