from rest_framework import serializers
from .models import Location,Area ,UserProfile,Customer,financialRecord, installmentsDetails


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ['id', 'city', 'created']


class AreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Area
        fields = ['id', 'location', 'name', 'created', 'updated','created_by','updated_by']
        extra_kwargs = {
            'location': {'read_only': True},
        }

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['id', 'username', 'password', 'email', 'phone_number', 'address', 'created', 'updated']
        extra_kwargs = {
            'password': {'write_only': True},  # Ensure password is write-only
        }   

class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id', 'name', 'email', 'phone_number','location','area', 'address', 'created', 'updated']

class financialRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = financialRecord
        fields = ['id', 'customer', 'amount', 'initial_deduction', 'date', 'created', 'updated']

class installmentsDetailsSerializer(serializers.ModelSerializer):

    finanace_installment_id = serializers.PrimaryKeyRelatedField(
        queryset=financialRecord.objects.all(),
        source='finanace_installment',
        write_only=True,
    )
    finanace_installment = serializers.PrimaryKeyRelatedField(
        read_only=True,
    )

    class Meta:
        model = installmentsDetails
        fields = ['id', 'finanace_installment', 'finanace_installment_id', 'amount', 'installment_date']