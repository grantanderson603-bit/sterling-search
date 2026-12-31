// Fields the list views (Library, Search) need. Leaves out the embedding vector
// (large) and full content text.
export const ITEM_LIST_FIELDS = {
  id: true, title: true, description: true, type: true, source: true, url: true,
  topics: true, tags: true, isStarred: true, savedAt: true, mimeType: true, fileSize: true,
} as const;
