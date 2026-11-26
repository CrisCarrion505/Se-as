export type EvidenceKind =
  | 'evidencia_fosil'
  | 'reconstruccion_ilustrativa'
  | 'artefacto_arqueologico';

export type ReadingLevel = 'infantil' | 'juvenil';

export interface VisualPreferences {
  readingLevel: ReadingLevel;
  fontScale: 1 | 1.15 | 1.3;
  highContrast: boolean;
  viewerBackdrop: 'light' | 'dark';
  show3DLabels: boolean;
}

export interface CameraPreset {
  id: 'frontal' | 'lateral' | 'craneal' | 'detalle';
  label: string;
  orbit: string;
  target?: string;
}

export interface AnatomyHotspot {
  id: string;
  label: string;
  traitCategory: 'craneo' | 'bipedismo' | 'herramientas';
  evidenceKind: EvidenceKind;
  position: string;
  normal: string;
  kidExplanation: string;
  plainExplanation: string;
  glossaryTermId?: string;
}

export interface Specimen {
  id: string;
  scientificName: string;
  commonLabel: string;
  kidName: string;
  approxTimeRange: string;
  evidenceKind: EvidenceKind;
  kidEvidenceNote: string;
  evidenceNote: string;
  modelUrl: string;
  posterUrl: string;
  altText: string;
  primaryGlossaryTermId: string;
  traits: {
    craneo: string;
    bipedismo: string;
    herramientas: string;
  };
  kidTraits: {
    craneo: string;
    bipedismo: string;
    herramientas: string;
  };
  presets: CameraPreset[];
  hotspots: AnatomyHotspot[];
  attribution: {
    sourceName: string;
    repositoryUrl: string;
    license: string;
    scientificValidationStatus: 'borrador_revision_docente' | 'validado_ueec';
  };
}

export type HandshapeIconKind =
  | 'open'
  | 'pinch'
  | 'point'
  | 'fist'
  | 'two-fingers'
  | 'flat'
  | 'cup'
  | 'wave'
  | 'tree'
  | 'ok';

export interface SignGuide {
  handshape: string;
  handshapeIcon: HandshapeIconKind;
  location: string;
  movement: string;
  facialExpression: string;
  fingerspellingWord: string;
  kidTip: string;
}

export type GlossaryCategory = 'aula' | 'anatomia' | 'evolucion';

export interface SignModel3D {
  modelUrl: string;
  posterUrl: string;
  altText: string;
  animationName: string;
  twoHands: boolean;
  defaultOrbit: string;
  handLegend: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: GlossaryCategory;
  kidDefinition: string;
  plainDefinition: string;
  exampleInScene: string;
  relatedSpecimenId?: string;
  pictogramUrl: string;
  pictogramAlt: string;
  pictogramLicense: string;
  signGuide: SignGuide;
  signModel3D: SignModel3D;
  lsecVideo: {
    status: 'pendiente_validacion_ueec' | 'validado_ueec';
    url?: string;
    durationSeconds?: number;
    reviewerNote: string;
  };
}

export interface AacCard {
  id: string;
  label: string;
  category: 'responder' | 'aula' | 'ciencias';
  handCue: string;
  movementCue: string;
  pictogramUrl: string;
  glossaryTermId?: string;
  tone: 'emerald' | 'blue' | 'amber' | 'rose';
}

export interface ActivityChallengeOption {
  id: string;
  label: string;
  kidLabel?: string;
  iconName: string;
  isCorrect: boolean;
  hintIfWrong?: string;
}

export interface ActivityChallenge {
  id: string;
  order: 1 | 2 | 3;
  prompt: string;
  kidPrompt?: string;
  relatedSpecimenIds: string[];
  targetTrait: 'craneo' | 'evidencia' | 'herramientas';
  options: ActivityChallengeOption[];
  successMessage: string;
  scientificTakeaway: string;
}

export interface TimelineMilestone {
  id: string;
  order: number;
  eraLabel: string;
  shortEra: string;
  title: string;
  kidTitle: string;
  kidSummary: string;
  juvenilSummary: string;
  keyEvidence: string;
  coexistenceNote?: string;
  relatedSpecimenId: string;
  glossaryTermId: string;
}

export interface EvoTreeNode {
  id: string;
  label: string;
  kidLabel: string;
  timeRange: string;
  shape: 'circle' | 'square' | 'diamond' | 'triangle';
  x: number;
  y: number;
  parentId?: string;
  dashedBranch?: boolean;
  coexistenceGroup?: boolean;
  kidSummary: string;
  juvenilSummary: string;
  relatedSpecimenId?: string;
  glossaryTermId: string;
}

export interface EvoTreeQuestion {
  id: string;
  prompt: string;
  kidPrompt: string;
  options: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
    hintIfWrong?: string;
  }>;
  successMessage: string;
}

export interface LsecPracticeItem {
  id: string;
  type: 'asociar_sena' | 'deletrear' | 'aula_caa';
  title: string;
  prompt: string;
  kidPrompt: string;
  termId: string;
  targetWord?: string;
  options?: Array<{
    id: string;
    label: string;
    pictogramUrl: string;
    isCorrect: boolean;
    hintIfWrong?: string;
  }>;
  successMessage: string;
}

export type AppRoute = 'senas-lsec' | 'comparador' | 'linea-tiempo' | 'arbol-evolutivo';
