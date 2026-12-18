# Calligraphy Nib Angle Grid

Calculate the stroke widths of an ideal broad-edge nib for common writing directions and compare a second nib angle.

![Sample run from Calligraphy Nib Angle Grid](docs/demo.webp)

## Run

Install Node.js 22 or newer. Run these commands from the repository root.

```sh
node app.mjs sample.json
```

Replace `sample.json` with a JSON file following the same structure. The app prints a JSON report to standard output.

Enter the rectangular contact patch's edge width and thickness in millimeters. Use zero thickness for an ideal straight edge. Angles use a consistent zero axis and increase counterclockwise. The width is the perpendicular projection of that patch onto the direction across the stroke, so reversing a stroke leaves the width unchanged. A second nib angle is optional. Differences are comparison width minus the first width. Widths are rounded to four decimal places and describe geometry with no ink spread.

## Verify

Run `python check.py` with Python 3.11 or newer after the build step when applicable. The check verifies the bundled scenario and confirms that an invalid input returns an error.

## Report field `widest_directions_deg`

Find distinct stroke directions tied for the widest primary stroke at displayed precision. JSON input supports UTF-8 with or without a byte order mark.
