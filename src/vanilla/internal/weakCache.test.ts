import { createDeepCache } from "./weakCache";

describe("Weak cache", () => {
  it("Caches based on orders of dependencies", () => {
    const memoize = createDeepCache<object, { value: number }>();

    const first = {};
    const second = {};
    let i = 0;
    const fn = () => ({
      value: i++,
    });

    // Same order, so same value
    const firstValue = memoize.deepCache(fn, () => {}, [first, second]);
    const secondValue = memoize.deepCache(fn, () => {}, [first, second]);
    expect(secondValue).toBe(firstValue);

    // Different order, so different values
    const thirdValue = memoize.deepCache(fn, () => {}, [second, first]);
    expect(thirdValue).not.toBe(firstValue);
    expect(thirdValue).not.toBe(secondValue);
  });
});
