import {
  buildFeatureCatalogue,
  type FeatureCatalogueStatus,
  type FeatureSpecification,
} from './featureCatalogueData.ts';

export type { FeatureCatalogueStatus, FeatureSpecification };

export const FEATURE_CATALOGUE_2000: FeatureSpecification[] = buildFeatureCatalogue();

export function getFeatureCatalogueSummary() {
  const total = FEATURE_CATALOGUE_2000.length;
  const byStatus: Record<FeatureCatalogueStatus, number> = {
    VERIFIED: 0,
    IMPLEMENTED: 0,
    'NOT STARTED': 0,
    BLOCKED: 0,
  };
  const byCategory: Record<string, { total: number; verified: number; implemented: number; blocked: number; notStarted: number }> = {};

  for (const f of FEATURE_CATALOGUE_2000) {
    byStatus[f.status] += 1;
    byCategory[f.category] ??= { total: 0, verified: 0, implemented: 0, blocked: 0, notStarted: 0 };
    byCategory[f.category].total += 1;
    if (f.status === 'VERIFIED') byCategory[f.category].verified += 1;
    else if (f.status === 'IMPLEMENTED') byCategory[f.category].implemented += 1;
    else if (f.status === 'BLOCKED') byCategory[f.category].blocked += 1;
    else byCategory[f.category].notStarted += 1;
  }

  return { total, byStatus, byCategory };
}
