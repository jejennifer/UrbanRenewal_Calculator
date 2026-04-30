from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView


urlpatterns = [
    path("admin/", admin.site.urls),
    path("volume-calc/", include("volume_calc.urls")),
    path("", RedirectView.as_view(url="/volume-calc/", permanent=False)),
]
