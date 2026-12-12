"""Check the delivered HTML without rewriting the working tree."""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as folder:
    tmp = Path(folder)
    shutil.copytree(root / "catalog", tmp / "catalog")
    shutil.copy(root / "index.html", tmp)
    subprocess.run([sys.executable, tmp / "catalog/build.py"], check=True)
    assert (tmp / "index.html").read_bytes() == (root / "index.html").read_bytes(), "Rebuild catalog"
    subprocess.run([sys.executable, tmp / "catalog/workbook.py", tmp / "prices.xlsx"], check=True)
    print("HTML and workbook OK")
