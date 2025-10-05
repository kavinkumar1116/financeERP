from rest_framework import generics
from rest_framework import permissions
from rest_framework.exceptions import NotFound
from .models import Location, Area ,UserProfile,Customer,financialRecord,installmentsDetails
from .serializers import LocationSerializer, AreaSerializer, UserProfileSerializer,CustomerSerializer,financialRecordSerializer,installmentsDetailsSerializer
from django.db.models import Max
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate, login as django_login, logout as django_logout
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password
User = get_user_model()
from rest_framework.views import APIView


class LocationListCreateAPIView(generics.ListCreateAPIView):
    queryset = Location.objects.all().order_by('-created')
    serializer_class = LocationSerializer


class LocationListUpdateAPIView(generics.RetrieveUpdateAPIView):
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    
# class LocationRetrieveDestroyAPIView(generics.RetrieveDestroyAPIView):
#     """Retrieve a single Location or delete it."""
#     queryset = Location.objects.all()
#     serializer_class = LocationSerializer


class LocationRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or delete a single Location (GET, PUT/PATCH, DELETE)."""
    queryset = Location.objects.all()
    serializer_class = LocationSerializer

class AreaListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = AreaSerializer

    def get_queryset(self):
        location_id = self.kwargs.get('location_id')
        return Area.objects.filter(location_id=location_id).order_by('-created')

    def perform_create(self, serializer):
        location_id = self.kwargs.get('location_id')
        # serializer expects the `location` field (FK), so pass the Location instance
        try:
            location = Location.objects.get(id=location_id)
        except Location.DoesNotExist:
            raise NotFound(detail=f"Location with id {location_id} not found")
        serializer.save(location=location)


class AreaRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or delete a single Area."""
    serializer_class = AreaSerializer

    def get_object(self):
        location_id = self.kwargs.get('location_id')
        area_id = self.kwargs.get('area_id')
        try:
            return Area.objects.get(id=area_id, location_id=location_id)
        except Area.DoesNotExist:
            raise NotFound(detail=f"Area with id {area_id} not found in Location {location_id}")
        
class UserProfileListCreateAPIView(generics.ListCreateAPIView):
    queryset = UserProfile.objects.all().order_by('-created')
    serializer_class = UserProfileSerializer
    # During development allow listing/creating users without authentication.
    # Change to IsAuthenticated or a stricter permission in production.
    permission_classes = [permissions.AllowAny]
    # Add pagination if needed 

class UserProfileRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    # Allow retrieval in development; restrict in production as needed.
    permission_classes = [permissions.AllowAny]
    # Add authentication if needed
    # Add pagination if needed


# Simple session-based login endpoint for development
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
@csrf_exempt  # placed after api_view so the final wrapped view is exempted
def login_view(request):
    data = request.data or request.POST
    username = data.get("username")
    password = data.get("password")

    try:
        user = User.objects.get(username=username)
        if not check_password(password, user.password):
            raise Exception("bad password")
    except Exception:
        return Response({"detail": "Invalid User Name and password"}, status=status.HTTP_400_BAD_REQUEST)

    django_login(request, user)
    return Response({"detail": "ok"}, status=status.HTTP_200_OK)



@api_view(['POST'])
@csrf_exempt
def logout_view(request):
    django_logout(request)
    return Response({'detail': 'logged out'}, status=status.HTTP_200_OK)


# Helper endpoint for frontend to obtain/set the CSRF cookie. Call this with
# `fetch('/api/csrf/', { credentials: 'include' })` before making POST requests
# from a separate origin so the browser receives the CSRF cookie.
@api_view(['GET'])
@ensure_csrf_cookie
def get_csrf(request):
    # The decorator will ensure the CSRF cookie is present on the response.
    return Response({'detail': 'CSRF cookie set'})

class CustomersListCreateAPIView(generics.ListCreateAPIView):
    queryset = Customer.objects.all().order_by('-created')
    serializer_class = CustomerSerializer


class CustomersRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer

class financialRecordListCreateAPIView(generics.ListCreateAPIView):
    queryset = financialRecord.objects.all().order_by('-created')
    serializer_class = financialRecordSerializer

class financialRecordRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = financialRecord.objects.all()
    serializer_class = financialRecordSerializer

class installmentsDetailsRecordListCreateAPIView(generics.ListCreateAPIView):
    queryset = installmentsDetails.objects.all().order_by('-created')
    serializer_class = installmentsDetailsSerializer


class installmentsDetailsByFinanceAPIView(APIView):
    """Handle listing installments for a given financialRecord (finance_id)
    and updating a specific installment using the `id` field supplied in the
    request body. The frontend uses the route `/api/View_installment_details/<finance_id>/`
    to both fetch all installments for a finance record (GET) and to submit an
    update (PUT) while passing the installment `id` in the payload.
    """
    def get(self, request, finance_id):
        qs = installmentsDetails.objects.filter(finanace_installment_id=finance_id).order_by('-created')
        serializer = installmentsDetailsSerializer(qs, many=True)
        return Response(serializer.data)

    def put(self, request, finance_id):
        inst_id = request.data.get('id')
        if not inst_id:
            return Response({'detail': 'Missing installment id in request body'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            inst = installmentsDetails.objects.get(id=inst_id, finanace_installment_id=finance_id)
        except installmentsDetails.DoesNotExist:
            return Response({'detail': 'Installment not found for the given finance id'}, status=status.HTTP_404_NOT_FOUND)

        serializer = installmentsDetailsSerializer(inst, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, finance_id):
        inst_id = request.data.get('id')
        if not inst_id:
            return Response({'detail': 'Missing installment id in request body'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            inst = installmentsDetails.objects.get(id=inst_id, finanace_installment_id=finance_id)
            inst.delete()
            return Response({'detail': 'Installment deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
        except installmentsDetails.DoesNotExist:
            return Response({'detail': 'Installment not found for the given finance id'}, status=status.HTTP_404_NOT_FOUND)


class installmentsDetailsRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = installmentsDetails.objects.all()
    serializer_class = installmentsDetailsSerializer
    def get_object(self):
        finanace_installment_id = self.kwargs.get('finanace_installment_id')
        id = self.kwargs.get('id')
        try:
            return installmentsDetails.objects.get(id=id, finanace_installment_id=finanace_installment_id)
        except installmentsDetails.DoesNotExist:
            raise NotFound(detail=f"Installment with id {id} not found in Finance Installment {finanace_installment_id}")