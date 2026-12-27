export type ObjectType = "star" | "planet" | "moon";

export interface ProfileRow {
  id: string;
  username: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedObjectRow {
  id: string;
  user_id: string;
  object_type: ObjectType;
  object_slug: string;
  created_at: string;
}

export interface SavedMissionRow {
  id: string;
  user_id: string;
  mission_slug: string;
  created_at: string;
}

export interface ExplorationHistoryRow {
  id: string;
  user_id: string;
  object_type: ObjectType;
  object_slug: string;
  first_explored_at: string;
  last_explored_at: string;
  visit_count: number;
}

export interface ObservationNoteRow {
  id: string;
  user_id: string;
  object_type: ObjectType;
  object_slug: string;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface UserAchievementRow {
  id: string;
  user_id: string;
  achievement_slug: string;
  earned_at: string;
}
