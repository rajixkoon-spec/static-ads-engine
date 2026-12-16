export type AspectRatioId = '1:1' | '4:5' | '9:16';

export interface SafeZone {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface RatioSpec {
  id: AspectRatioId;
  label: string;
  width: number;
  height: number;
  placements: string[];
  safeZone: SafeZone;
}

export interface BrandColors {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  primary: string;
  accent: string;
  ctaBackground: string;
  ctaText: string;
}

export interface BrandConfig {
  name: string;
  tagline?: string;
  colors: BrandColors;
}

export interface ProductConfig {
  name: string;
  category: string;
  oneLiner: string;
  price?: string;
  image?: string;
}

export interface AudienceConfig {
  icp: string;
  primaryPain: string;
  desiredOutcome: string;
}

export interface OfferConfig {
  headline: string;
  badge?: string;
  cta: string;
  guarantee?: string;
}

export interface ProofMetric {
  value: string;
  label: string;
}

export interface ProofRating {
  score: number;
  count: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role?: string;
}

export interface ProofConfig {
  headlineMetric: ProofMetric;
  rating?: ProofRating;
  testimonial: Testimonial;
  trustBadges: string[];
}

export interface ComparisonRow {
  feature: string;
  us: string;
  them: string;
}

export interface ComparisonConfig {
  competitorLabel: string;
  rows: ComparisonRow[];
}

export interface BenefitItem {
  title: string;
  detail: string;
}

export interface FounderNoteConfig {
  dateLabel?: string;
  title: string;
  paragraphs: string[];
  signature: string;
}

export interface CreativeBrief {
  id: string;
  brand: BrandConfig;
  product: ProductConfig;
  audience: AudienceConfig;
  offer: OfferConfig;
  proof: ProofConfig;
  comparison: ComparisonConfig;
  benefits: BenefitItem[];
  founderNote?: FounderNoteConfig;
  /**
   * Optional canonical source facts (e.g. from a product spec or pricing sheet).
   * When provided, the QA linter verifies every number in ad copy is grounded here.
   */
  sourceFacts?: string[];
}

export type AngleFramework =
  | 'us-vs-them'
  | 'social-proof'
  | 'pas-hook'
  | 'stat-shock'
  | 'feature-callout'
  | 'founder-note';

export interface CreativeVariant {
  id: string;
  templateId: AngleFramework;
  frameworkName: string;
  funnelStage: 'TOF' | 'MOF' | 'BOF';
  hook: string;
  subheadline: string;
  cta: string;
  badge?: string;
  hypothesis: string;
}

export type QaSeverity = 'pass' | 'warn' | 'fail';

export interface QaCheckResult {
  ruleId: string;
  category: 'contrast' | 'copy' | 'offer' | 'proof' | 'layout';
  severity: QaSeverity;
  message: string;
  recommendation?: string;
  metric?: string;
}

export interface QaReport {
  briefId: string;
  score: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  passed: boolean;
  summary: {
    pass: number;
    warn: number;
    fail: number;
  };
  checks: QaCheckResult[];
}
