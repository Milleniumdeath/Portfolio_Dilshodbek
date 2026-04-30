from django.db import models
from django.utils import timezone


class Game(models.Model):
    """O'yin turi"""

    GAME_CHOICES = [
        ('snake',    'Snake.EXE'),
        ('asteroid', 'Asteroid Shooter'),
        ('typing',   'Type.Rush'),
        ('memory',   'Memory.Grid'),
    ]

    slug        = models.SlugField(max_length=30, unique=True, choices=GAME_CHOICES)
    name        = models.CharField(max_length=60)
    description = models.TextField(blank=True)
    is_active   = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'O\'yin'
        verbose_name_plural = 'O\'yinlar'

    def __str__(self):
        return self.name


class LeaderboardEntry(models.Model):
    """O'yin natijalari (leaderboard)"""

    game       = models.ForeignKey(Game, on_delete=models.CASCADE, related_name='entries')
    player     = models.CharField(max_length=30, help_text='Foydalanuvchi ismi (o\'yin boshida kiriladi)')
    score      = models.IntegerField(default=0)
    extra_data = models.JSONField(default=dict, blank=True,
                                  help_text='WPM, vaqt yoki qo\'shimcha ma\'lumot')
    played_at  = models.DateTimeField(default=timezone.now)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ['-score', 'played_at']
        verbose_name = 'Natija'
        verbose_name_plural = 'Natijalar'

    def __str__(self):
        return f'{self.player} — {self.game.name}: {self.score}'
