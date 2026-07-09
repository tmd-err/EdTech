import { UserEntity } from "./users";

export interface ProfileResponse {
  status: string;
  user: UserEntity;
}

export interface ProfileUpdateResponse {
  status: string;
  message: string;
  user: UserEntity;
}

export interface PasswordUpdateResponse {
  status: string;
  message: string;
}