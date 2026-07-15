export interface Profile {
  id: string;
  label: string;
  name: string;
  email: string;
  sshKey?: string;
  gpgKey?: string;
  color?: string;
  createdAt: number;
}

export interface ProjectBinding {
  projectDir: string;
  profileId: string;
  label?: string;
}

export interface AppState {
  profiles: Profile[];
  bindings: ProjectBinding[];
  activeProfileId: string | null;
}
