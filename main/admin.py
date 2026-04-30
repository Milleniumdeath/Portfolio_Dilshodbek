from django.contrib import admin
from .models import Project, Resume


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display       = ('order', 'name', 'planet', 'year', 'is_active')
    list_display_links = ('name',)
    list_editable      = ('order', 'is_active')
    list_filter   = ('is_active', 'year', 'planet')
    search_fields = ('name', 'description', 'tags')
    ordering      = ('order',)
    fieldsets = (
        ('Asosiy', {
            'fields': ('order', 'planet', 'name', 'year', 'is_active')
        }),
        ('Kontent', {
            'fields': ('description', 'image', 'tags')
        }),
        ('Linklar', {
            'fields': ('demo_url', 'github_url')
        }),
    )


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ('version', 'is_active', 'updated_at')
    list_editable = ('is_active',)
