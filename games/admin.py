from django.contrib import admin
from .models import Game, LeaderboardEntry


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display  = ('slug', 'name', 'is_active')
    list_editable = ('is_active',)


@admin.register(LeaderboardEntry)
class LeaderboardAdmin(admin.ModelAdmin):
    list_display  = ('game', 'player', 'score', 'played_at', 'ip_address')
    list_filter   = ('game',)
    search_fields = ('player',)
    ordering      = ('-score',)
    readonly_fields = ('played_at', 'ip_address')
