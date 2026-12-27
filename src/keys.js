/** Expands `a.{b,c} d` into `a.b`, `a.c` and `d`. */
export function expand(keys) {
  return keys.split(" ").flatMap((key) => {
    const group = key.match(/^(.*)\{(.*)\}(.*)$/);
    return group ? group[2].split(",").map((part) => group[1] + part + group[3]) : [key];
  });
}
