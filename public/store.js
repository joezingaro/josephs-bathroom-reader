// Things remembered on this device. Works (forgetfully) if storage is blocked.

export function createSetting(storage, name, fallback) {
  const key = `bathroom-reader:${name}`;
  return {
    get() {
      try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(value) {
      try { storage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
    },
  };
}

export function createStore(storage) {
  const ratings = createSetting(storage, 'ratings', {});
  return {
    rating: (slug) => ratings.get()[slug],
    rate(slug, value) {
      if (![1, 2, 3].includes(value)) throw new RangeError(`Rating must be 1, 2 or 3, not ${value}`);
      ratings.set({ ...ratings.get(), [slug]: value });
    },
  };
}
