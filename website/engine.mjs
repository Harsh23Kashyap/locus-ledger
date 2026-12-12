export function jointMass(record, mask, model = "release") {
  const probabilities = record[model + "_posterior"];
  return record.masks.reduce(
    (total, config, i) =>
      total + ((config & ~mask) === 0 ? probabilities[i] : 0),
    0,
  );
}
export function marginal(record, variant, model = "release") {
  return record.masks.reduce(
    (total, config, i) =>
      total + (config & (1 << variant) ? record[model + "_posterior"][i] : 0),
    0,
  );
}
export function omitted(record, mask, model = "release") {
  return record.masks
    .map((config, i) => ({
      mask: config,
      mass: record[model + "_posterior"][i],
    }))
    .filter((v) => (v.mask & ~mask) !== 0)
    .sort((a, b) => b.mass - a.mass || a.mask - b.mask);
}
export const members = (mask) =>
  Array.from({ length: 8 }, (_, i) => i).filter((i) => mask & (1 << i));
