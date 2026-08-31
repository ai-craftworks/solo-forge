export type RootTabParamList = {
  Dashboard: undefined;
  Library: undefined;
  Compose: undefined;
  Exports: undefined;
};

export type RootStackParamList = {
  Tabs: undefined;
  ModelEditor: { poseId?: string } | undefined;
  TimelineEditor: { animationId?: string } | undefined;
  SceneComposer: { sceneId?: string } | undefined;
  Settings: undefined;
};
