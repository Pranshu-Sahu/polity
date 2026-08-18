import rawData from '../../data.json';
import { MicroChunk, Drill } from '../types/polity';

export const POLITY_DATA: MicroChunk[] = rawData as unknown as MicroChunk[];

export interface DrillWithContext extends Drill {
  chunkId: string;
  subtopicTitle: string;
  constitutionalAnchor: {
    articles: string;
    part: string;
    amendments?: string;
  };
}

export const getAllChunks = (): MicroChunk[] => {
  return POLITY_DATA;
};

export const getChunkById = (chunkId: string): MicroChunk | undefined => {
  return POLITY_DATA.find(c => c.chunkId === chunkId);
};

export const getAllDrills = (): DrillWithContext[] => {
  const drills: DrillWithContext[] = [];
  for (const chunk of POLITY_DATA) {
    for (const drill of chunk.drills) {
      drills.push({
        ...drill,
        chunkId: chunk.chunkId,
        subtopicTitle: chunk.subtopicTitle,
        constitutionalAnchor: chunk.constitutionalAnchor
      });
    }
  }
  return drills;
};

export const getDrillById = (drillId: string): DrillWithContext | undefined => {
  for (const chunk of POLITY_DATA) {
    const found = chunk.drills.find(d => d.id === drillId);
    if (found) {
      return {
        ...found,
        chunkId: chunk.chunkId,
        subtopicTitle: chunk.subtopicTitle,
        constitutionalAnchor: chunk.constitutionalAnchor
      };
    }
  }
  return undefined;
};

export const getDistinctTrapCategories = (): string[] => {
  const categories = new Set<string>();
  for (const chunk of POLITY_DATA) {
    for (const drill of chunk.drills) {
      if (drill.weaknessMetadata?.trapCategory) {
        categories.add(drill.weaknessMetadata.trapCategory);
      }
    }
  }
  return Array.from(categories);
};

export const getDistinctConceptKeys = (): string[] => {
  const keys = new Set<string>();
  for (const chunk of POLITY_DATA) {
    for (const drill of chunk.drills) {
      if (drill.weaknessMetadata?.testedConceptKey) {
        keys.add(drill.weaknessMetadata.testedConceptKey);
      }
    }
  }
  return Array.from(keys);
};
