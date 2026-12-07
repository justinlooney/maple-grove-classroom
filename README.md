# Maple Grove Classroom

A fictional fifth-grade classroom set in 1988–89. Walk to a desk, follow a 180-day school year, and save your work between visits. The public edition uses fictional characters and original illustrations.

## GitHub Pages

[Open the classroom](https://justinlooney.github.io/maple-grove-classroom/). GitHub Pages serves the root of the `gh-pages` branch. The source site lives in `docs/` on `main`.

To publish future changes directly from `main`, open **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/docs**, then save.

## Saved work

Answers are stored in the current browser. To move to a new address or another device, select **Saved work → Download backup** in the old classroom, then open **Saved work → Restore a backup** in the new classroom. The backup stays on your device.

## Run locally

From the repository root run `python -m http.server 8000 --directory docs` and visit `http://localhost:8000`. The optional curriculum builder uses Python and ReportLab.
