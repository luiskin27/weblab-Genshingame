from rest_framework import viewsets, permissions
from ..models import Score
from .serializers import ScoreSerializer

class ScoreViewSet(viewsets.ModelViewSet):
    queryset = Score.objects.all()
    serializer_class = ScoreSerializer
    permission_classes = [permissions.AllowAny]  # Разрешаем POST без авторизации