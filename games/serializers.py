from rest_framework import serializers
from .models import LeaderboardEntry, Game


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    game_name = serializers.CharField(source='game.name', read_only=True)

    class Meta:
        model  = LeaderboardEntry
        fields = ['id', 'game_name', 'player', 'score', 'extra_data', 'played_at']
        read_only_fields = ['id', 'played_at', 'game_name']


class ScoreSubmitSerializer(serializers.ModelSerializer):
    """Yangi natija yuborish uchun"""

    class Meta:
        model  = LeaderboardEntry
        fields = ['player', 'score', 'extra_data']

    def validate_player(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Ism kamida 2 ta harf bo'lishi kerak.")
        if len(value) > 20:
            raise serializers.ValidationError("Ism 20 ta harfdan oshmasin.")
        return value.upper()

    def validate_score(self, value):
        if value < 0:
            raise serializers.ValidationError("Score manfiy bo'lishi mumkin emas.")
        if value > 9_999_999:
            raise serializers.ValidationError("Score juda katta.")
        return value
