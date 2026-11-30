"""Crea o limpia temporales consistentes de SQLite y media dentro de /data."""

import os
import sqlite3
import tarfile
from pathlib import Path


database_output = Path(os.environ["BACKUP_DB_TMP"])
media_output = Path(os.environ["BACKUP_MEDIA_TMP"])

if os.environ.get("BACKUP_CLEANUP") == "1":
    database_output.unlink(missing_ok=True)
    media_output.unlink(missing_ok=True)
else:
    source = sqlite3.connect("/data/db.sqlite3")
    destination = sqlite3.connect(database_output)
    try:
        source.backup(destination)
    finally:
        destination.close()
        source.close()

    with tarfile.open(media_output, "w:gz") as archive:
        media_root = Path("/data/media")
        if media_root.exists():
            archive.add(media_root, arcname="media")
