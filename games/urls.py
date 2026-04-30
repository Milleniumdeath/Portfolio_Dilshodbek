from django.urls import path
from .views import LeaderboardView, GamesListView

app_name = 'games'

urlpatterns = [
    path('games/',                          GamesListView.as_view(),   name='games-list'),
    path('leaderboard/<slug:game_slug>/',   LeaderboardView.as_view(), name='leaderboard'),
]
