export type UserProfile = {
  userId: string;           // matches Better Auth user id
  faculty: string;          // fakultas
  bio: string;
  avatarUrl: string;
  avatarPublicId: string;
  interests: string[];      
  isNewUser: boolean;       // false once onboarding is done
  createdAt: Date;
  updatedAt: Date;
};