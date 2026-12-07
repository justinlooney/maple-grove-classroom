# Maple Grove Classroom

A fictional fifth-grade classroom set in 1988–89. Walk to a desk, follow a 180-day school year, and save your work between visits. The public edition uses fictional characters and original illustrations.

## GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, select **main** and **/docs**, then save. Everything the browser needs is in `docs/`.

## Saved work

Answers are stored in the current browser. To move to a new address or another device, select **Saved work → Download backup** in the old classroom, then open **Saved work → Restore a backup** in the new classroom. The backup stays on your device.

## Run locally

From the repository root run `python -m http.server 8000 --directory docs` and visit `http://localhost:8000`. The optional curriculum builder uses Python and ReportLab.
