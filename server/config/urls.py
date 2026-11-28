"""Root routes of the Django backend."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health(_request):
    return JsonResponse({"status": "ok", "servicio": "tienda-api"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health),
    path("api/", include("productos.urls")),
    path("api/", include("catalog.urls")),
    path("api/", include("accounts.urls")),
    path("api/", include("orders.urls")),
]

# Product images in development (in production the web server serves MEDIA_ROOT).
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
