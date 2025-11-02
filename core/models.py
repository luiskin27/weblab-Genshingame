from django.db import models

class Score(models.Model):
    player_name = models.CharField(max_length=50)
    score = models.IntegerField()
    difficulty = models.CharField(max_length=10, default='easy')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-score', 'created_at']

    def __str__(self):
        return f"{self.player_name} — {self.score}"