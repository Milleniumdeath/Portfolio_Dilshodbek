from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import Game, LeaderboardEntry
from .serializers import LeaderboardEntrySerializer, ScoreSubmitSerializer


class LeaderboardView(APIView):
    """
    GET  /api/leaderboard/<game_slug>/   → Top 10 natija
    POST /api/leaderboard/<game_slug>/   → Yangi natija qo'shish
    """

    def get(self, request, game_slug):
        game    = get_object_or_404(Game, slug=game_slug, is_active=True)
        top10   = LeaderboardEntry.objects.filter(game=game).order_by('-score')[:10]
        serializer = LeaderboardEntrySerializer(top10, many=True)
        return Response({
            'game':    game.name,
            'results': serializer.data,
        })

    def post(self, request, game_slug):
        game = get_object_or_404(Game, slug=game_slug, is_active=True)
        serializer = ScoreSubmitSerializer(data=request.data)

        if serializer.is_valid():
            entry = serializer.save(
                game=game,
                ip_address=self._get_ip(request),
            )
            # Bu o'yinchi top 10 da bormi?
            rank = LeaderboardEntry.objects.filter(
                game=game, score__gt=entry.score
            ).count() + 1

            return Response({
                'message': 'Natija saqlandi!',
                'player':  entry.player,
                'score':   entry.score,
                'rank':    rank,
                'top10':   rank <= 10,
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def _get_ip(self, request):
        x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded:
            return x_forwarded.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')


class GamesListView(APIView):
    """GET /api/games/ → Barcha aktiv o'yinlar"""

    def get(self, request):
        games = Game.objects.filter(is_active=True).values('slug', 'name', 'description')
        return Response(list(games))
