import { readFileSync } from 'node:fs'

function angle(value, label) {
  if (!Number.isFinite(value) || Math.abs(value) > 1000000) {
    throw new RangeError(label + ' must be finite with an absolute value at most 1000000.');
  }
  return value;
}

function analyze(payload) {
  const width = payload?.edge_width_mm;
  const thickness = payload?.edge_thickness_mm ?? 0;
  const base = angle(payload?.nib_angle_deg, 'Nib angle');
  const extra = payload?.compare_nib_angle_deg;
  const comparison = extra === undefined ? null : angle(extra, 'Comparison nib angle');
  const directions = payload?.directions_deg;
  if (!Number.isFinite(width) || width <= 0 || width > 1000
      || !Number.isFinite(thickness) || thickness < 0 || thickness > width
      || !Array.isArray(directions) || directions.length < 1 || directions.length > 720) {
    throw new RangeError('Supply edge width in (0,1000], thickness from zero through width, and 1 to 720 directions.');
  }
  const roundWidth = value => Number(value.toFixed(4));
  function transverseWidth(stroke, nib) {
    const radians = ((stroke - nib) % 180) * Math.PI / 180;
    return width * Math.abs(Math.sin(radians)) + thickness * Math.abs(Math.cos(radians));
  }
  const widths = directions.map(value => {
    const direction = angle(value, 'Stroke direction');
    const main = transverseWidth(direction, base);
    const row = { direction_deg: direction, width_mm: roundWidth(main) };
    if (comparison !== null) {
      const second = transverseWidth(direction, comparison);
      row.compare_width_mm = roundWidth(second);
      row.difference_mm = roundWidth(second - main);
    }
    return row;
  });
  const measurements = widths.map(row => row.width_mm);
  const maximum = Math.max(...measurements);
  const widest_directions_deg = [...new Set(widths.filter(row => row.width_mm === maximum).map(row => row.direction_deg))];
  return { widest_directions_deg, min_width_mm: Math.min(...measurements), max_width_mm: Math.max(...measurements), widths };
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node app.mjs input.json')
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')))))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
