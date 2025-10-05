from django.test import TestCase
from .models import Example


class ExampleModelTest(TestCase):
    def test_create_example(self):
        ex = Example.objects.create(name='Test')
        self.assertEqual(str(ex), 'Test')
