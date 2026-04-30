import os, json
from pathlib import Path
from django.shortcuts import render
from django.http import FileResponse, Http404, HttpResponse
from django.views import View
from django.conf import settings
from .models import Project, Resume


class IndexView(View):
    def get(self, request):
        projects = Project.objects.filter(is_active=True).order_by('order')
        projects_json = json.dumps([
            {'id': p.id, 'order': p.order, 'planet': p.planet,
             'name': p.name, 'description': p.description,
             'image': p.image.url if p.image else '',
             'demo_url': p.demo_url, 'github_url': p.github_url,
             'tags': p.tags_list(), 'year': p.year}
            for p in projects
        ])
        return render(request, 'index.html', {
            'projects': projects,
            'projects_json': projects_json,
        })


class ResumeDownloadView(View):
    """PDF yuklab olish — bir nechta joy dan qidiradi"""

    def get(self, request):
        # 1. DB dan qidiramiz
        resume = Resume.objects.filter(is_active=True).first()
        if resume and resume.file:
            try:
                return FileResponse(
                    resume.file.open('rb'),
                    content_type='application/pdf',
                    as_attachment=True,
                    filename='Dilshodbek_Vaxobov_CV.pdf',
                )
            except Exception:
                pass

        # 2. media/resume/ papkasidan qidiramiz
        pdf_paths = [
            Path(settings.BASE_DIR) / 'media' / 'resume' / 'Dilshodbek_Vaxobov_CV.pdf',
            Path(settings.BASE_DIR) / 'media' / 'Dilshodbek_Vaxobov_CV.pdf',
            Path(settings.BASE_DIR) / 'Dilshodbek_Vaxobov_CV.pdf',
        ]

        for path in pdf_paths:
            if path.exists():
                return FileResponse(
                    open(path, 'rb'),
                    content_type='application/pdf',
                    as_attachment=True,
                    filename='Dilshodbek_Vaxobov_CV.pdf',
                )

        # 3. Hech narsa topilmasa — yo'l ko'rsatuvchi xabar
        return HttpResponse(
            """
            <html><body style="background:#00010a;color:#00f5ff;font-family:monospace;
            display:flex;flex-direction:column;align-items:center;justify-content:center;
            height:100vh;text-align:center;gap:16px;">
            <div style="font-size:18px;letter-spacing:4px;">PDF TOPILMADI</div>
            <div style="font-size:12px;color:rgba(0,245,255,0.5);">
                PDF faylni quyidagi papkaga joylashtiring:<br><br>
                <code style="background:rgba(0,245,255,0.1);padding:8px 16px;">
                    media/resume/Dilshodbek_Vaxobov_CV.pdf
                </code>
            </div>
            <a href="/" style="color:#00f5ff;margin-top:16px;">← ORQAGA</a>
            </body></html>
            """,
            content_type='text/html',
            status=404,
        )


class CvView(View):
    """Interaktiv CV sahifasi"""
    def get(self, request):
        return render(request, 'cv.html')


class ArcadeView(View):
    def get(self, request):
        return render(request, 'arcade.html')
