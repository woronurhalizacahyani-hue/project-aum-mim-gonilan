import json
from pathlib import Path
from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction
from konten import models


class Command(BaseCommand):
    help = "Mengisi konten awal madrasah"

    @transaction.atomic
    def handle(self, *args, **options):
        data = json.loads(Path(models.__file__).with_name("data.json").read_text())
        for name, rows in data.items():
            model = apps.get_model("konten", name)
            for row in rows:
                key = "judul" if name == "Berita" else "nama"
                lookup = {"pk": 1} if name == "Profil" else {key: row[key]}
                model.objects.get_or_create(**lookup, defaults=row)
