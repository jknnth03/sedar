let lastKey = 0;
const nextKey = () => `row-${(lastKey += 1)}`;

// `key` and `isNew` are only for the screen (React key, focus on the added row); they are never saved.
const newRow = (text = "") => ({ key: nextKey(), text });
export const newItem = () => ({ ...newRow(), children: [], isNew: true });
export const newChild = () => ({ ...newRow(), isNew: true });
export const newSection = () => ({
  key: nextKey(),
  title: "",
  items: [{ ...newItem(), isNew: false }],
  isOpen: true,
  isNew: true,
});

export const DEFAULT_RATING_SCALE = [
  { label: "Exceeds Expectations", value: 3, display_order: 1 },
  { label: "Meets Expectations", value: 2, display_order: 2 },
  { label: "Needs Improvement", value: 1, display_order: 3 },
];

export const toForm = (template, defaultRatingScale) => ({
  name: template?.name ?? "",
  description: template?.description ?? "",
  positions: (template?.positions ?? []).map((position) => ({
    id: position.id,
    name: position.title_name ?? "",
    code: position.code ?? "",
    details: position.title_with_unit ?? "",
  })),
  jobBand: template?.job_band ?? null,
  ratingScale: (template?.rating_scale ?? defaultRatingScale).map(
    ({ label, value, display_order }) => ({ label, value, display_order }),
  ),
  sections: (template?.sections ?? []).map((section, index) => ({
    key: nextKey(),
    title: section.title ?? "",
    isOpen: index === 0,
    items: (section.items ?? []).map((item) => ({
      ...newRow(item.text ?? ""),
      children: (item.children ?? []).map((child) => newRow(child.text ?? "")),
    })),
  })),
});

const isBlank = (text) => !text.trim();

// An item without text is left out on save, unless it has sub-items: then its text is needed.
const isFilledItem = (item) =>
  !isBlank(item.text) || item.children.some((child) => !isBlank(child.text));
export const isItemMissingText = (item) =>
  isBlank(item.text) && isFilledItem(item);
export const isTitleMissing = (section) => isBlank(section.title);

export const sectionHasError = (section) =>
  isTitleMissing(section) || section.items.some(isItemMissingText);

export const toSectionsPayload = (sections) =>
  sections.map((section, sectionIndex) => ({
    title: section.title,
    display_order: sectionIndex + 1,
    items: section.items.filter(isFilledItem).map((item, itemIndex) => ({
      text: item.text,
      display_order: itemIndex + 1,
      children: item.children
        .filter((child) => !isBlank(child.text))
        .map((child, childIndex) => ({
          text: child.text,
          display_order: childIndex + 1,
        })),
    })),
  }));

// countBy "rated" (CAT): an item is rated itself only when it has no sub-items.
// countBy "ratedChildren" (Bi-Annual): only the indicators are rated.
export const countRows = (section, countBy) => {
  const items = section.items.filter(isFilledItem);
  return items.reduce((total, item) => {
    const children = item.children.filter((child) => !isBlank(child.text));
    return total + (children.length || (countBy === "ratedChildren" ? 0 : 1));
  }, 0);
};

// The CAT II score finds each section's weight by this text in its title; without it the section scores 0%.
export const hasNoWeight = (section) =>
  !isTitleMissing(section) && !/PART [ABC]/.test(section.title);

export const moveRow = (rows, from, to) => {
  const moved = [...rows];
  const [row] = moved.splice(from, 1);
  moved.splice(to, 0, row);
  return moved;
};

export const getErrorMessage = (error) =>
  Object.values(error?.data?.errors ?? {}).flat()[0] ||
  error?.data?.message ||
  "An error occurred. Please try again.";
