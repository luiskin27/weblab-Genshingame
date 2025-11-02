from django.urls import path, include
from django.views.generic import TemplateView
from rest_framework.routers import DefaultRouter
from .api.views import ScoreViewSet

router = DefaultRouter()
router.register(r'scores', ScoreViewSet)

urlpatterns = [
    path('', TemplateView.as_view(template_name='core/index.html'), name='home'),
    path('leaderboard/', TemplateView.as_view(template_name='core/leaderboard.html'), name='leaderboard'),
    path('api/', include(router.urls)),  # ← API ДОЛЖЕН БЫТЬ ЗДЕСЬ
]