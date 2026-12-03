import catalog from "../data/gallery.json";
import referenceMarkdown from "../../../docs/shared-components.md?raw";
import { sectionLead, tableEntries } from "./markdown.mjs";

export const descriptions = tableEntries(referenceMarkdown);
export const audioNote = sectionLead(referenceMarkdown, "音声");
export const groups = catalog.map(({ entries, ...group }) => ({
  ...group,
  entries: entries.map((entry) => {
    const info = descriptions.get(entry.name);
    if (!info?.details || !info.studio) {
      throw new Error(`Missing component reference for ${entry.name}`);
    }
    return { ...entry, ...info };
  }),
}));
