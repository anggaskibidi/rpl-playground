export type CppDataType = 'int' | 'float' | 'string' | 'bool';

export type LearningZoneId = 'main-hub' | 'variable-lab';

export type LearningStage = 'learn' | 'experiment' | 'challenge';

export type ViewMode = '3d' | '2d';

export type VariableSlotId = 'score' | 'speed' | 'playerName' | 'isPortalReady';

export interface VariableSlot {
  id: VariableSlotId;
  name: string;
  allowedNames: string[];
  type: CppDataType;
  value: number | string | boolean;
  previousValue: number | string | boolean | null;
  initialValue: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  unitLabel: string;
  description: string;
  memoryAddress: string;
  historyCount: number;
  lastExplanation: string;
  accentHex: string;
}

export interface VariableMutationEvent {
  slotId: VariableSlotId;
  field: 'value' | 'name';
  oldValue: number | string | boolean;
  newValue: number | string | boolean;
  cppStatement: string;
  explanationId: string;
  timestamp: number;
}

export interface ChallengeMission {
  id: string;
  order: number;
  title: string;
  targetSlotId: VariableSlotId;
  targetType: CppDataType;
  prompt: string;
  scenario: string;
  hint: string;
  targetDescription: string;
  successExplanation: string;
}

export interface ChallengeValidationResult {
  missionId: string;
  passed: boolean;
  headline: string;
  explanation: string;
  expectedCpp: string;
  actualCpp: string;
}

export interface ProgressRecordV1 {
  version: 1;
  lastZone: LearningZoneId;
  lastStage: LearningStage;
  learnCompleted: boolean;
  experimentCompleted: boolean;
  experimentMutationsCount: number;
  completedChallengeIds: string[];
  updatedAt: string;
}

export interface PersistedSlotSnapshot {
  name: string;
  value: number | string | boolean;
  previousValue: number | string | boolean | null;
  historyCount: number;
  lastExplanation?: string;
}

export interface SessionStateV1 {
  version: 1;
  activeZone: LearningZoneId;
  activeStage: LearningStage;
  viewMode: ViewMode;
  selectedSlotId: VariableSlotId;
  activeLessonCardIndex: number;
  activeMissionIndex: number;
  soundEnabled: boolean;
  slotSnapshots: Partial<Record<VariableSlotId, PersistedSlotSnapshot>>;
  updatedAt: string;
}

