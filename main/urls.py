from django.urls import path
from .views import IndexView, ResumeDownloadView, CvView, ArcadeView

app_name = 'main'

urlpatterns = [
    path('',                 IndexView.as_view(),          name='index'),
    path('arcade/',          ArcadeView.as_view(),          name='arcade'),
    path('cv/',              CvView.as_view(),              name='cv'),
    path('resume/download/', ResumeDownloadView.as_view(), name='resume-download'),
]