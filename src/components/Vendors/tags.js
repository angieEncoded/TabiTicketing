// "What they support" is typed freely, with commas between the different things
export const tagsOf = services => (services ?? '').split(',').map(tag => tag.trim()).filter(Boolean);

// every one in use, once each however it was capitalised
export const allTags = vendors => {
  const seen = new Map();
  vendors.flatMap(vendor => tagsOf(vendor.services))
    .forEach(tag => { if (!seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag); });
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
};
