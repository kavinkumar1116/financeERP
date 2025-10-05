from django.urls import path
from .views import (LocationListCreateAPIView,
    LocationRetrieveUpdateDestroyAPIView, AreaListCreateAPIView, AreaRetrieveUpdateDestroyAPIView,
    UserProfileListCreateAPIView, UserProfileRetrieveUpdateDestroyAPIView, login_view, logout_view,
    get_csrf, CustomersListCreateAPIView, CustomersRetrieveUpdateDestroyAPIView, financialRecordListCreateAPIView,
    financialRecordRetrieveUpdateDestroyAPIView,installmentsDetailsRecordListCreateAPIView,installmentsDetailsRetrieveUpdateDestroyAPIView,installmentsDetailsByFinanceAPIView,
)

urlpatterns = [
    # ------------------- Location URLs -------------------
    path('locations/', LocationListCreateAPIView.as_view(), name='locations-list-create'),
    # Use a combined RetrieveUpdateDestroy view so GET/PUT/PATCH/DELETE are all supported at the same URL
    path('locations/<int:pk>/', LocationRetrieveUpdateDestroyAPIView.as_view(), name='locations-detail-update-destroy'),

    # ------------------- Area URLs -------------------
    path('locations/<int:location_id>/areas/', AreaListCreateAPIView.as_view(), name='location-areas'),
    path('locations/<int:location_id>/areas/<int:area_id>/', AreaRetrieveUpdateDestroyAPIView.as_view(), name='area-detail-update-destroy'),

    # ------------------- Users URLs -------------------
    # Add user-related endpoints here as needed
    path('users/', UserProfileListCreateAPIView.as_view(), name='users-list-create'),
    path('users/<int:pk>/', UserProfileRetrieveUpdateDestroyAPIView.as_view(), name='users-detail-update-destroy'),
    # Simple session login/logout used in development by the frontend
        # Accept both with and without trailing slash to be permissive for API clients
    # Session auth endpoints (development): accept both trailing-slash and no-slash variants
    path('login', login_view, name='login-noslash'),
    path('login/', login_view, name='login'),
    path('logout', logout_view, name='logout-noslash'),
    path('logout/', logout_view, name='logout'),
    # CSRF helper used by frontend to ensure the CSRF cookie is set
    path('csrf', get_csrf, name='csrf-noslash'),
    path('csrf/', get_csrf, name='csrf'),

     # ------------------- Customers URLs -------------------
    path('customers', CustomersListCreateAPIView.as_view(), name='customers-noslash'),
    path('customers/', CustomersListCreateAPIView.as_view(), name='customers'),
    # Detail (supports GET/PUT/PATCH/DELETE). Provide both variants so clients
    # that omit the trailing slash (e.g. PUT /api/customers/3) are handled.
    path('customers/<int:pk>', CustomersRetrieveUpdateDestroyAPIView.as_view(), name='customers-detail-noslash'),
    path('customers/<int:pk>/', CustomersRetrieveUpdateDestroyAPIView.as_view(), name='customers-detail-update-destroy'),


    # ------------------- financialRecord URLs -------------------  
    path('financial_records', financialRecordListCreateAPIView.as_view(), name='financial-records-noslash'),
    path('financial_records/', financialRecordListCreateAPIView.as_view(), name='financial-records'),
    # Detail (supports GET/PUT/PATCH/DELETE). Provide both variants so clients
    # that omit the trailing slash (e.g. PUT /api/financial-records/3) are handled.
    path('financial_records/<int:pk>', financialRecordRetrieveUpdateDestroyAPIView.as_view(), name='financial-records-detail-noslash'),
    path('financial_records/<int:pk>/', financialRecordRetrieveUpdateDestroyAPIView.as_view(), name='financial-records-detail-update-destroy'),

# ------------------- installmentsDetails URLs -------------------
    # Add user-related endpoints here as needed
     path('View_installment_details', installmentsDetailsRecordListCreateAPIView.as_view(), name='installments-list-create-noslash'),
    path('View_installment_details/', installmentsDetailsRecordListCreateAPIView.as_view(), name='installments-list-create'),
    # Detail (supports GET/PUT/PATCH/DELETE): handled by RetrieveUpdateDestroyAPIView.
    # Provide both trailing-slash and no-slash variants so clients are permissive.
    # Route used by the frontend to list installments for a finance record
    # and to submit PUTs that reference an installment id in the payload.
    path('View_installment_details/<int:finance_id>/', installmentsDetailsByFinanceAPIView.as_view(), name='installments-by-finance'),
    path('View_installment_details/<int:pk>', installmentsDetailsRetrieveUpdateDestroyAPIView.as_view(), name='installments-detail-noslash'),
    path('View_installment_details/<int:pk>/', installmentsDetailsRetrieveUpdateDestroyAPIView.as_view(), name='installments-detail')

       

       
]
