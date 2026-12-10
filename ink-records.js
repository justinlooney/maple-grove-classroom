// One key per stroke keeps two open notebooks from overwriting each other's handwriting.
export const inkPrefix = 'maple-school-v1:ink:';
const strokeKey = /^maple-school-v1:ink:([1-9]\d{0,2}):(opening|math|reading|grammar|composition|history|science|special):[1-9]\d{0,2}:[a-z0-9]+-[a-z0-9]+$/;
export function isInkKey(key) {
  const match = strokeKey.exec(key);
  return !!match && Number(match[1]) <= 180;
}
export function validInk(points) {
  return typeof points === 'string' && points.length > 0 && points.split(' ').every(pair => {
    if (!/^\d{1,3},\d{1,3}$/.test(pair)) return false;
    const [x, y] = pair.split(',').map(Number);
    return x <= 560 && y <= 480;
  });
}
