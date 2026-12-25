set -e

echo "=== Build visible JSON ==="
node build-visible-json.js w

echo "=== Git add ==="
git add .

echo "=== Git commit ==="
git commit -m "auto commit"

echo "=== Git push ==="
git push

echo "=== Terminé ! ==="
