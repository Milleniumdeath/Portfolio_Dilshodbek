from django.db import models


class Project(models.Model):
    """Portfolio loyihasi"""

    PLANET_CHOICES = [
        ('mercury', 'Mercury'),
        ('venus',   'Venus'),
        ('earth',   'Earth'),
        ('mars',    'Mars'),
        ('jupiter', 'Jupiter'),
        ('saturn',  'Saturn'),
        ('uranus',  'Uranus'),
        ('neptune', 'Neptune'),
    ]

    order       = models.PositiveSmallIntegerField(default=0, help_text='Sayyora tartibi (1-8)')
    planet      = models.CharField(max_length=10, choices=PLANET_CHOICES, unique=True)
    name        = models.CharField(max_length=120)
    description = models.TextField()
    image       = models.ImageField(upload_to='projects/', blank=True, null=True)
    demo_url    = models.URLField(blank=True)
    github_url  = models.URLField(blank=True)
    tags        = models.CharField(max_length=255, help_text='Vergul bilan ajrating: Django,DRF,Redis')
    year        = models.PositiveSmallIntegerField(default=2024)
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']
        verbose_name = 'Loyiha'
        verbose_name_plural = 'Loyihalar'

    def __str__(self):
        return f'{self.order}. {self.name} ({self.planet})'

    def tags_list(self):
        """Teglarni ro'yxat ko'rinishida qaytaradi"""
        return [t.strip() for t in self.tags.split(',') if t.strip()]


class Resume(models.Model):
    """Resume PDF fayli"""
    file       = models.FileField(upload_to='resume/')
    version    = models.CharField(max_length=20, default='v1.0')
    is_active  = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Resume'
        verbose_name_plural = 'Resumelar'

    def __str__(self):
        return f'Resume {self.version}'
