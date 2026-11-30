export type Community = {
  _id?: string;
  communityId: string;
  founder: string;
  tags: string[];
  bio: string;
  name: string;
  photoProfileCommunity: string;
  photoProfilePublicId: string;
  bannerCommunity: string;
  bannerPublicId: string;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
};