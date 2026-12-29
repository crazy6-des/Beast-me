name: publish-key
on:
  workflow_dispatch:
  push:
    branches: [main]
    paths-ignore: ['key.txt']
concurrency: { group: key, cancel-in-progress: true }
jobs:
  key:
    runs-on: ubuntu-latest
    permissions: { contents: write }
    steps:
      - uses: actions/checkout@v4
      - name: materialise secret
        env: { PK: "${{ secrets.PRIVATEKEY }}" }
        run: |
          test -n "$PK" || { echo "PRIVATEKEY secret is empty"; exit 1; }
          printf '%s' "$PK" | tr -d '[:space:]' > key.txt
      - name: commit
        run: |
          git config user.name  "key-bot"
          git config user.email "actions@users.noreply.github.com"
          git add key.txt
          git diff --staged --quiet || git commit -m "publish key"
          git push